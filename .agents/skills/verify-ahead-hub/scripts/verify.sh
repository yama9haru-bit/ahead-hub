#!/usr/bin/env bash
# AHEAD hub を検証用に隔離して起動し、ヘッドレスChromeで利用者と同じページを開いて証拠を残す。
# 使い方は ../SKILL.md を参照。リポジトリの dist/ と public/ は書き換えない。
set -euo pipefail

REPO="$(cd "$(dirname "$0")/../../../.." && pwd)"
EVROOT="$REPO/.verify-evidence"
POINTER="$EVROOT/.current"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

load() {
  [ -f "$POINTER" ] || { echo "NG: 起動中の検証インスタンスなし(launchを先に実行)"; exit 1; }
  # shellcheck disable=SC1090
  . "$POINTER"
}

cmd_launch() {
  if [ -f "$POINTER" ]; then echo "NG: 前回のインスタンスが残っている。cleanupを先に実行"; exit 1; fi
  mkdir -p "$EVROOT"
  local run_dir port rev dirty evid
  run_dir="$(mktemp -d "${TMPDIR:-/tmp}/ahead-hub-verify.XXXXXX")"
  rev="$(git -C "$REPO" rev-parse --short HEAD)"
  dirty="$(git -C "$REPO" status --porcelain | wc -l | tr -d ' ')"
  evid="$EVROOT/$(date +%Y%m%d-%H%M%S)-$rev"
  mkdir -p "$evid" "$run_dir/root"
  # prebuild(アイキャッチ生成)はpublic/へ書き込むので通さない。astro buildだけを一時ディレクトリへ出す。
  (cd "$REPO" && npx astro build --outDir "$run_dir/root/ahead-hub" >"$evid/build.log" 2>&1) \
    || { echo "NG: build失敗 ($evid/build.log)"; exit 1; }
  port="$(python3 -I -c 'import socket;s=socket.socket();s.bind(("127.0.0.1",0));print(s.getsockname()[1])')"
  python3 -I -m http.server "$port" --bind 127.0.0.1 --directory "$run_dir/root" >"$run_dir/server.log" 2>&1 &
  local pid=$!
  printf 'RUN_DIR=%q\nPID=%q\nPORT=%q\nREV=%q\nDIRTY=%q\nEVID=%q\n' "$run_dir" "$pid" "$port" "$rev" "$dirty" "$evid" >"$POINTER"
  for _ in $(seq 1 50); do
    if curl -fsS "http://127.0.0.1:$port/ahead-hub/" 2>/dev/null | grep -q 'aria-label="AHEAD ホーム"'; then
      echo "READY http://127.0.0.1:$port/ahead-hub/ rev=$rev uncommitted=$dirty evidence=$evid"; return 0
    fi
    sleep 0.2
  done
  echo "NG: 10秒以内にトップページが応答しない ($run_dir/server.log)"; exit 1
}

cmd_doctor() {
  load
  local ok=1 owner
  kill -0 "$PID" 2>/dev/null || { echo "NG: サーバープロセス $PID が無い"; ok=0; }
  owner="$(lsof -nP -iTCP:"$PORT" -sTCP:LISTEN -t 2>/dev/null | head -1 || true)"
  [ "$owner" = "$PID" ] || { echo "NG: ポート $PORT の持ち主が $owner (期待 $PID)"; ok=0; }
  [ "$(git -C "$REPO" rev-parse --short HEAD)" = "$REV" ] || { echo "NG: HEADが起動時の $REV から変わった(起動し直す)"; ok=0; }
  curl -fsS "http://127.0.0.1:$PORT/ahead-hub/" 2>/dev/null | grep -q 'aria-label="AHEAD ホーム"' \
    || { echo "NG: トップページにAHEADのブランドリンクが無い"; ok=0; }
  [ -x "$CHROME" ] || { echo "NG: Chromeが見つからない: $CHROME"; ok=0; }
  [ "$ok" = 1 ] && echo "OK url=http://127.0.0.1:$PORT/ahead-hub/ rev=$REV uncommitted_at_launch=$DIRTY evidence=$EVID"
  [ "$ok" = 1 ]
}

# page <サイト内パス> <ラベル> : ヘッドレスChromeで開き、描画後のDOMとスクリーンショットを証拠に残す
cmd_page() {
  load
  local path="$1" label="$2" url
  url="http://127.0.0.1:$PORT${path}"
  "$CHROME" --headless=new --disable-gpu --no-first-run --user-data-dir="$RUN_DIR/chrome" \
    --dump-dom "$url" >"$EVID/$label.html" 2>/dev/null
  "$CHROME" --headless=new --disable-gpu --no-first-run --user-data-dir="$RUN_DIR/chrome" \
    --window-size=1280,1600 --screenshot="$EVID/$label.png" "$url" >/dev/null 2>&1
  printf '%s\t%s\n' "$label" "$url" >>"$EVID/pages.tsv"
  echo "$EVID/$label.html"
}

# link <開いたページのラベル> <リンクの表示文字列> <新しいラベル> : 利用者がそのリンクを押したのと同じ移動先を開く
cmd_link() {
  load
  local href
  href="$(python3 -I - "$EVID/$1.html" "$2" <<'PY'
import sys, html.parser
path, want = sys.argv[1], sys.argv[2]
class P(html.parser.HTMLParser):
    def __init__(s): super().__init__(); s.stack=[]; s.hits=[]
    def handle_starttag(s, t, a):
        if t == "a": s.stack.append([dict(a).get("href"), ""])
    def handle_data(s, d):
        for x in s.stack: x[1] += d
    def handle_endtag(s, t):
        if t == "a" and s.stack:
            h, txt = s.stack.pop()
            if " ".join(txt.split()) == want: s.hits.append(h)
p = P(); p.feed(open(path, encoding="utf-8").read())
if not p.hits: sys.exit("NG: リンク「%s」が見つからない" % want)
print(p.hits[0])
PY
)"
  case "$href" in /*) ;; *) echo "NG: サイト外リンク $href"; exit 1;; esac
  cmd_page "$href" "$3"
}

cmd_cleanup() {
  [ -f "$POINTER" ] || { echo "片付け対象なし"; return 0; }
  load
  if kill -0 "$PID" 2>/dev/null && ps -p "$PID" -o command= | grep -q "http.server $PORT"; then kill "$PID"; fi
  case "$RUN_DIR" in "${TMPDIR:-/tmp}"*/ahead-hub-verify.*|/tmp/ahead-hub-verify.*)
      if command -v agent-trash >/dev/null; then agent-trash "$RUN_DIR" >/dev/null; else rm -rf -- "$RUN_DIR"; fi;; *) echo "WARN: 想定外のRUN_DIRなので残す: $RUN_DIR";; esac
  rm -f -- "$POINTER"
  echo "CLEANED (証拠は残す: $EVID)"
  ls "$EVID" >/dev/null
}

case "${1:-}" in
  launch) cmd_launch ;;
  doctor) cmd_doctor ;;
  page) shift; cmd_page "$@" ;;
  link) shift; cmd_link "$@" ;;
  cleanup) cmd_cleanup ;;
  *) echo "usage: verify.sh launch|doctor|page <path> <label>|link <from-label> <link-text> <to-label>|cleanup"; exit 2 ;;
esac

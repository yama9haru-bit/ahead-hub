---
name: verify-ahead-hub
description: AHEAD hub（Astroの静的サイト）を検証用に隔離ビルド・起動し、ヘッドレスChromeで利用者と同じページ遷移をたどって、記事一覧・タグ絞り込み・記事ページ・参加/問い合わせの表示を証拠付きで確かめる。このリポジトリの変更が画面上で正しく動くかを証明したいときに使う。公開前ゲート（scripts/check.sh）の代わりではない。
---

# verify-ahead-hub

AHEAD hub の利用者向けの面はWebページだけで、操作はリンクをたどることに限られる。いいね機能は `likesEnabled: false` のため画面に出ない。検証は `scripts/verify.sh` 1本で行う。このスクリプトは `npx astro build` を一時ディレクトリへ出力し、`python3 -m http.server` で `/ahead-hub/` 配下に配信する。そのうえでヘッドレスChrome（`--dump-dom` と `--screenshot`）でページを開く。

リポジトリの `dist/` と `public/` には書き込まない。`npm run build` は prebuild で `public/images/covers/` にPNGを生成することがあるので、検証では使わない。

## 起動

```bash
cd ~/projects/ahead-hub
.agents/skills/verify-ahead-hub/scripts/verify.sh launch
```

`READY http://127.0.0.1:<port>/ahead-hub/ rev=<HEAD> uncommitted=<件数> evidence=<証拠の場所>` と出たら使える状態。判定条件は、トップページが `aria-label="AHEAD ホーム"` のブランドリンクを含んで返ること。ポートは空いているものを毎回選ぶので、ほかの開発サーバーとは衝突しない。前回のインスタンスが残っていると起動を拒否するので、先に cleanup を実行する。

`uncommitted` が0でないとき、検証しているのはコミット前の作業ツリーである。報告にはその旨を書く。

## Doctor

```bash
.agents/skills/verify-ahead-hub/scripts/verify.sh doctor
```

読み取りだけで、次の5点を確かめる。起動したサーバーのプロセスが生きていること、ポートの持ち主がそのプロセスであること、HEADが起動時から変わっていないこと、トップページが応答すること、Chromeがあること。`OK` 以外なら操作しない。HEADが変わったときは cleanup してから launch し直す。

## 操作

- `verify.sh page <サイト内パス> <ラベル>`：ページを開き、描画後のDOMを `<ラベル>.html`、画面を `<ラベル>.png` に保存する。パスは `/ahead-hub/` から始める。
- `verify.sh link <開いたページのラベル> <リンクの表示文字列> <新しいラベル>`：開いたページの中から、表示文字列が完全に一致するリンクを探し、その移動先を開く。利用者がそのリンクを押したのと同じ移動になる。同じ文字列のリンクが複数あれば最初のもの（ヘッダーなど上にある方）が使われる。サイト外へのリンクは拒否する。

判定は保存したDOMに対して行う。手がかりにするのは、`aria-label`（`メインナビゲーション`、`タグで絞り込み`、`この記事のタグ`、`次に読む`）、クラス名（`note-card-stretched-link`、`tag-filter-chip is-active`、`share-x-link`、`join-pending`、`contact-email-link`）、見出しの文字列。座標や要素の順番には頼らない。手順は機能ごとに [features/README.md](features/README.md) にある。

## 証拠

`~/projects/ahead-hub/.verify-evidence/<日時>-<rev>/` に残す。中身はページごとのDOMとスクリーンショット、`pages.tsv`（ラベルとURL）、`build.log`。このディレクトリは `.gitignore` で除外しているのでコミットされない。cleanup の後も残る。

## 片付け

```bash
.agents/skills/verify-ahead-hub/scripts/verify.sh cleanup
```

止めるのは自分が起動したサーバー（記録したPIDで、コマンドが `http.server <port>` のものだけ）に限る。消すのは一時ディレクトリだけで、`agent-trash` があればゴミ箱へ移す。証拠は消さない。失敗した回のあとも必ず実行する。

## 注意

- 配信は GitHub Pages と同じく静的ファイルのまま。`/ahead-hub/articles` のような末尾スラッシュなしのURLは、301でスラッシュ付きへ転送される。
- 外部リンク（Xのシェア、Discord）は開かない。href の値だけを確かめる。
- 公開・push はこの検証に含まない。公開の手順は `ahead-hub-maintain` スキルにある。

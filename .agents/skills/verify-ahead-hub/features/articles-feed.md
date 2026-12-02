# 記事一覧

活動報告・お知らせ・AIノートの3種類の記事が、1つのページに新しい順で並ぶ。最新の1件だけ絵を大きく出し（`feature`）、残りはカードで並ぶ。各カードには種類、日付、タイトル、説明、タグが表示され、タイトルを押すと記事ページへ移動する。種類ごとの一覧ページ（`/reports` など）は2026-12-02に廃止し、この一覧へ転送している。

## Sub-features

- `feed-all`：`src/content/{reports,news,notes}/` の全記事がカードとして出る。
- `feed-order`：日付の新しい順に並ぶ。
- `feed-open`：カードのタイトルから記事ページへ移動する。

## How to get to it (user POV)

- ヘッダーのナビゲーションで「記事」を押す。
- トップの「いま、動いている。」の「記事をすべて見る」を押す。
- 古いURL（`/ahead-hub/reports/` など）を開く。
- `/ahead-hub/articles/` を直接開く。

## Driving it with verify.sh

Preconditions:

- `verify.sh doctor` が `OK`。
- 期待する件数は `ls src/content/{reports,news,notes}/*.md | wc -l` で数えておく。

- **ナビから開く。** トップを開いてから「記事」を押す。`verify.sh page /ahead-hub/ home` の後に `verify.sh link home "記事" articles` を実行する。`articles.html` に `note-card-stretched-link` が期待した件数だけある（大きく出る最新の1件も同じクラスを持つ）。
- **並び順。** `articles.html` の `datetime` 属性を上から読む。降順に並んでいる。
- **記事を開く。** 先頭カードのタイトルを押す。`verify.sh link articles "<先頭のタイトル>" article-top` を実行する。`article-top.html` の `h1` がそのタイトルと一致する。
- **証拠。** `home`、`articles`、`article-top` のDOMとPNG。

## Gotchas

- ヘッダーの「記事」とフッターの「記事」は同じ文字列。`link` は最初に見つかったもの（ヘッダー）を使う。
- 一覧のカードにもタグのリンク（`#総会` など）がある。タグを押す検証は [タグで絞り込み](./tag-filter.md) で行う。
- トップページの導線の文言は変わりやすい。トップからの入口を検証するときは、その時点のボタン名を `home.html` で確かめてから `link` に渡す。

# タグで絞り込み

記事一覧や記事ページのタグを押すと、そのタグが付いた記事だけのページへ移動する。ページには選んだタグが見出しと強調表示のチップで示され、件数と、該当する記事のカードが並ぶ。タグは `src/site.config.mjs` の `ALLOWED_TAGS` の固定8語彙で、記事が0件のタグにもページがある。

## Sub-features

- `tag-open`：記事一覧の「タグで絞り込み」のチップから移動する。
- `tag-match`：そのタグを持つ記事だけが出る。
- `tag-active`：選んだタグのチップが `is-active` になる。
- `tag-empty`：記事のないタグでは「このタグの記事はまだありません。」が出る。
- `tag-back`：「記事一覧に戻る」で一覧へ戻る。

## How to get to it (user POV)

- 記事一覧の「タグで絞り込み」のチップを押す。
- 記事カードや記事ページの末尾にあるタグを押す。
- `/ahead-hub/articles/tags/<slug>/` を直接開く（slugは `TAG_SLUGS`）。

## Driving it with verify.sh

Preconditions:

- `verify.sh doctor` が `OK`。
- 期待する記事は `rg -l 'tags:.*"総会"' src/content` で数えておく（2026-10-20時点で2件）。

- **一覧から開く。** 記事一覧で `#総会` を押す。`verify.sh link articles "#総会" tag-meeting` を実行する。`tag-meeting.html` のリードが「「総会」が付いた記事、<件数>件。」で、件数が期待値と一致する。
- **絞り込みの中身。** `tag-meeting.html` の `note-card-stretched-link` のタイトルが、期待した記事と一致する。ほかのタグだけを持つ記事が入っていない。
- **選択中の表示。** `tag-meeting.html` の `tag-filter-chip is-active` が `#総会` の1つだけ。
- **0件のタグ。** 記事のないタグを開く。`verify.sh link articles "#<0件のタグ>" tag-empty` を実行する。`join-pending` に「このタグの記事はまだありません。」が出る。
- **戻る。** 「記事一覧に戻る」を押す。`verify.sh link tag-meeting "← 記事一覧に戻る" back` を実行する。`back.html` が記事一覧（`ARTICLES` のeyebrow）である。
- **証拠。** `articles`、`tag-meeting`、`tag-empty`、`back` のDOMとPNG。

## Gotchas

- 一覧のチップ（`tag-filter-chip`）と、カード内のタグ（`tag-chip`）は、どちらも `#総会` という同じ文字列。`link` は先に出てくる絞り込みバーのチップを使う。カードからの入口を検証するなら、記事ページの末尾のタグ（[記事ページ](./article-page.md)）を使う。
- 「記事一覧に戻る」の前の矢印は `aria-hidden` の別要素だが、文字としてはリンクに含まれる。`link` には `← 記事一覧に戻る` を渡す。
- 0件のタグがあるかどうかは記事の追加で変わる。先に `ALLOWED_TAGS` と記事のtagsを照合して選ぶ。0件のタグがなければ、この手順は「前提なし」と報告する。

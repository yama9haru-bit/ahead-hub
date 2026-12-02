# タグで絞り込み

記事のカードや記事ページの末尾のタグを押すと、そのタグが付いた記事だけのページへ移動する。ページには選んだタグが見出しで示され、件数と、該当する記事のカードが並ぶ。一覧の上にあったタグの絞り込みバーは、2026-12-02に外した（タグは弱く出す。brief.md の「情報の強弱」）。タグは `src/site.config.mjs` の `ALLOWED_TAGS` の固定8語彙で、記事が0件のタグにもページがある。

## Sub-features

- `tag-open`：記事のカードのタグ（`tag-chip`）から移動する。
- `tag-match`：そのタグを持つ記事だけが出る。
- `tag-empty`：記事のないタグでは「このタグの記事はまだありません。」が出る。
- `tag-back`：「記事の一覧へ」で一覧へ戻る。

## How to get to it (user POV)

- 記事カードや記事ページの末尾にあるタグを押す。
- `/ahead-hub/articles/tags/<slug>/` を直接開く（slugは `TAG_SLUGS`）。

## Driving it with verify.sh

Preconditions:

- `verify.sh doctor` が `OK`。
- 期待する記事は `rg -l 'tags:.*"総会"' src/content` で数えておく（2026-10-20時点で2件）。

- **一覧から開く。** 記事一覧のカードの `#総会` を押す。`verify.sh link articles "#総会" tag-meeting` を実行する。`tag-meeting.html` のリードが「「総会」が付いた記事、<件数>件。」で、件数が期待値と一致する。
- **絞り込みの中身。** `tag-meeting.html` の `note-card-stretched-link` のタイトルが、期待した記事と一致する。ほかのタグだけを持つ記事が入っていない。
- **0件のタグ。** 記事のないタグを開く。`verify.sh link articles "#<0件のタグ>" tag-empty` を実行する。`lead` に「このタグの記事はまだありません。」が出る。0件のタグはカードから入れないので、`verify.sh page /ahead-hub/articles/tags/<slug>/ tag-empty` で直接開く。
- **戻る。** 「記事の一覧へ」を押す。`verify.sh link tag-meeting "記事の一覧へ" back` を実行する。`back.html` の `h1` が「記事」である。
- **証拠。** `articles`、`tag-meeting`、`tag-empty`、`back` のDOMとPNG。

## Gotchas

- カードのタグ（`tag-chip`）は同じ文字列が複数のカードにある。`link` は最初のものを使うが、行き先はどれも同じタグページ。
- 0件のタグがあるかどうかは記事の追加で変わる。先に `ALLOWED_TAGS` と記事のtagsを照合して選ぶ。0件のタグがなければ、この手順は「前提なし」と報告する。

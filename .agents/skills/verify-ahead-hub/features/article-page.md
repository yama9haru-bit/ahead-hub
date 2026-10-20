# 記事ページ

記事を開くと本文が表示され、末尾にその記事のタグ、Xでシェアするリンク、「次に読む」として関連記事3本が並ぶ。関連記事の並びは、同じタグの数、同じカテゴリ、日付の新しさの順で決まる（`src/lib/articles.ts` の `relatedArticles`）。

## Sub-features

- `article-body`：見出し（h1）が記事のタイトルになっている。
- `article-tags`：末尾のタグがfrontmatterの `tags` と一致し、それぞれタグページへのリンクになっている。
- `article-share`：Xのシェアリンクに、記事タイトルと公開URLが入っている。
- `article-related`：「次に読む」に自分以外の記事が3本出る。

## How to get to it (user POV)

- 記事一覧・タグページ・トップページのカードのタイトルを押す。
- 共有されたURL（`/ahead-hub/<collection>/<slug>`）を直接開く。

## Driving it with verify.sh

Preconditions:

- `verify.sh doctor` が `OK`。
- 対象の記事のfrontmatter（title、tags）を `src/content/` で確かめておく。

- **カードから開く。** タグページで記事のタイトルを押す。`verify.sh link tag-meeting "第2回総会レポート" article-r2` を実行する。`article-r2.html` の `h1` が「第2回総会レポート」。
- **タグ。** `aria-label="この記事のタグ"` のリストにある `tag-chip` が、frontmatterのtagsと同じ数・同じ語。
- **シェア。** `share-x-link` のhrefが `https://twitter.com/intent/tweet?text=` で始まる。`text` に「<タイトル> | AHEAD」、`url` に `https://yama9haru-bit.github.io/ahead-hub/<collection>/<slug>/` がURLエンコードされて入っている。リンクは開かない。
- **次に読む。** `aria-label="次に読む"` の中の `note-card-stretched-link` が3本で、自分自身を含まない。
- **証拠。** `tag-meeting`、`article-r2` のDOMとPNG。

## Gotchas

- 保存したDOMのhrefでは、`&` が `&amp;` になっている。比べる前にHTMLのエスケープを戻す。
- シェアURLは本番のドメイン（`astro.config.mjs` の `site`）で作られる。ローカルのポートが入っていないことも確かめる。
- 記事が4本未満なら「次に読む」は3本にならない。期待値は記事の総数から決める。

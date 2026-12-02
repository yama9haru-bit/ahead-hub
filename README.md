# AHEAD hub

AHEAD（学生AIコミュニティ）の活動、AI活用の学び、参加方法をまとめる静的ハブサイトです。Astro と content collections だけで構成し、外部CDN・Webフォント・外部画像を使わずに動作します。

## 記事を追加する

活動報告は `src/content/reports/`、お知らせは `src/content/news/`、AI情報発信は `src/content/notes/` に Markdown ファイルを1個追加します。frontmatterは以下の形式(`tags`は改行せず1行の配列で書くこと。`scripts/gen-covers.mjs`と`scripts/check-content.mjs`が単純な正規表現でfrontmatterを読むため):

```markdown
---
title: "記事タイトル"
date: 2026-08-01
description: "一覧カードに出る1行要約"
tags: ["生成AI", "コミュニティ"]
---
```

`tags`は8個の固定語彙(`生成AI`/`AI活用`/`勉強会`/`イベント`/`総会`/`告知`/`ロードマップ`/`コミュニティ`。定義元は`src/site.config.mjs`の`ALLOWED_TAGS`)から選ぶ。リスト外のタグを付けるとビルドが失敗する(`src/content.config.ts`のzod schema)。

commit・push すると、GitHub Pages のワークフローが自動で公開します。

## アイキャッチ画像

優先順位: frontmatterの`image`(手動指定、例 `image: "/images/foo.jpg"`) > `public/images/covers/<slug>.png`(存在すればそれ) > 自動生成フォールバック。

`npm run build`は`prebuild`フックで`scripts/gen-covers.mjs`を実行し、`image`未指定かつ`public/images/covers/<slug>.png`が無い記事だけ、タイトル・タグ・カテゴリ色を焼き込んだ1200x630のカードを自動生成する(冪等: 既にファイルがあれば何もしない)。

GitHub Actionsのビルド環境(`.github/workflows/deploy.yml`、`ubuntu-latest`)には日本語フォントが無いため、生成したPNGは**必ずリポジトリにコミットする**(CI側での再生成はしない設計)。新しい記事を追加したら、pushする前にローカルで一度 `npm run build`(または `npm run gen-covers`)を実行し、`public/images/covers/`配下に生成されたPNGもcommitに含めること。

## ローカル確認

```bash
npm install
npm run dev
npm run build      # prebuildでアイキャッチ生成→astro build
bash scripts/check.sh   # 公開前ゲート(禁止語・外部リソース・base prefix・tags/アイキャッチ解決)
```

## SNS・連絡先を追加する

SNS・連絡先の追加は `src/site.config.mjs` の1ファイル編集だけで行えます。`socials` に `{ label, url }` を追加するとヘッダーとフッターにリンクが表示されます。参加の連絡先は `contactUrl`（代表窓口）で、トップの「まずは、Lv1から。」の「代表に連絡する」とフッターの「代表窓口」に出ます。Discordの招待リンクはサイトに載せません（2026-12-02 本人判断）。

## 統合記事フィード・タグ絞り込み

`/articles/` で3コレクション横断の新着順フィードを見られる(`src/pages/articles/index.astro`)。`/articles/tags/<tag>/`(`src/pages/articles/tags/[tag]/index.astro`)でタグ絞り込みページが固定語彙の数だけ静的生成される。ヘッダーの「記事」とトップの「記事をすべて見る」はここに向いている。種類ごとの一覧 `/notes` `/news` `/reports` は2026-12-02に廃止し、この一覧へ転送している（各記事のURL `/<種類>/<slug>` はそのまま）。

## ページの構成（2026-12-02〜）

トップ（`src/pages/index.astro`）が本体で、ナビはトップ内の節（`#lv` レベル、`#act` 活動、`#join` 参加）と記事だけ。AHEADとは・活動・メンバー・参加する・お問い合わせのページは廃止し、古いURLは `src/layouts/Redirect.astro` でトップの節へ転送している。

各記事末尾には、同タグ一致数→同カテゴリ→日付降順で決定的に選ぶ「次に読む」3本(`src/lib/articles.ts`の`relatedArticles`)と、Xシェアリンクが出る。

## いいね機能(フロント仕込み・現在は非表示)

`src/site.config.mjs`の`likesEnabled`が`false`の間、いいねUIはDOM出力されない。有効化する手順とWorker一式は`workers/likes/`(`wrangler.toml`・`src/index.mjs`)を参照。デプロイ後に`likesEnabled: true`と`likesWorkerUrl`を設定すると、`src/layouts/Layout.astro`末尾のスクリプトが有効化される。

## 変更箇所

- 色・レイアウト・レスポンシブ調整: `src/styles/global.css`
- 共通ヘッダー・フッター・SEO/OGP: `src/layouts/Layout.astro`
- ページ本文: `src/pages/`（トップの見た目と動きは `index.astro` のページ内CSS）
- 記事ページの本体: `src/components/ArticleView.astro`（3種類の `[slug].astro` から呼ぶ）
- 廃止したページの転送: `src/layouts/Redirect.astro`
- 記事本文: `src/content/reports/` `src/content/notes/` `src/content/news/`
- 記事カード・関連記事・タグ語彙などの共通ロジック: `src/lib/`
- 記事カードUI: `src/components/ArticleCard.astro` / `src/components/ArticleFooter.astro`

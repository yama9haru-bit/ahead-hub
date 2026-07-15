# AHEAD hub

AHEAD（学生AIコミュニティ）の活動、AI活用の学び、参加方法をまとめる静的ハブサイトです。Astro と content collections だけで構成し、外部CDN・Webフォント・外部画像を使わずに動作します。

## 記事を追加する

活動報告は `src/content/reports/`、AI情報発信は `src/content/notes/` に Markdown ファイルを1個追加します。frontmatter の `title`・`date`・`description` を設定して commit・push すると、GitHub Pages のワークフローが自動で公開します。

## ローカル確認

```bash
npm install
npm run dev
npm run build
```

## 変更箇所

- 色・レイアウト・レスポンシブ調整: `src/styles/global.css`
- 共通ヘッダー・フッター・SEO: `src/layouts/Layout.astro`
- ページ本文: `src/pages/`
- 記事本文: `src/content/reports/` と `src/content/notes/`

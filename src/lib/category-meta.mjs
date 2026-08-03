// カテゴリ色・ラベルの単一ソース(生値)。src/styles/global.css の :root 変数と値を合わせること。
// SVGカバー生成(scripts/gen-covers.mjs)はCSS変数を解決できないため、ここに生の16進値を持つ。
// Astro側の表示(バッジ等)は src/lib/covers.ts の CATEGORY_META (var(--cyan)等) を使う。
export const CATEGORY_COLORS = {
  reports: { label: 'REPORTS', hex: '#a78bfa' }, // var(--purple)
  notes: { label: 'NOTES', hex: '#6ee7ff' }, // var(--cyan)
  news: { label: 'NEWS', hex: '#8ef1c9' }, // var(--green)
};

export const PALETTE = {
  bg: '#0d1730',
  bgDeep: '#0a1228',
  heroStart: '#131f3f',
  text: '#e9eef9',
  muted: '#a3b2d0',
};

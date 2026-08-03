// アイキャッチ画像の解決ロジック(ビルド時決定的)。
// 優先順位: frontmatterのimage > public/images/covers/<slug>.png
// (public/images/covers/<slug>.png は scripts/gen-covers.mjs が事前に
//  「無ければ生成」で必ず作るため、この2段で全記事に画像が確定する)
export type ArticleCollection = 'reports' | 'notes' | 'news';

export const CATEGORY_META: Record<ArticleCollection, { label: string; color: string; path: string }> = {
  reports: { label: 'REPORTS', color: 'var(--purple)', path: 'reports' },
  notes: { label: 'NOTES', color: 'var(--cyan)', path: 'notes' },
  news: { label: 'NEWS', color: 'var(--green)', path: 'news' },
};

type ArticleLike = { id: string; data: { image?: string } };

/** base は Layout.astro と同じ `import.meta.env.BASE_URL.replace(/\/?$/, '/')` を渡す */
export function resolveCoverPath(base: string, entry: ArticleLike): string {
  if (entry.data.image) {
    return `${base}${entry.data.image.replace(/^\//, '')}`;
  }
  return `${base}images/covers/${entry.id}.png`;
}

export function categoryOf(collection: ArticleCollection) {
  return CATEGORY_META[collection];
}

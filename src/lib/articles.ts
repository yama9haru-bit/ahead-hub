// 3コレクション横断のfeed組み立て・タグ絞り込み・関連記事算出。
// すべて入力から出力が一意に決まる純粋関数(LLM不使用、ビルド時に決定的に実行)。
import { getCollection } from 'astro:content';
import type { ArticleCollection } from './covers';

export interface FeedItem {
  collection: ArticleCollection;
  id: string;
  title: string;
  description: string;
  date: Date;
  tags: string[];
  image?: string;
}

const COLLECTIONS: ArticleCollection[] = ['reports', 'notes', 'news'];

export async function getAllArticles(): Promise<FeedItem[]> {
  const lists = await Promise.all(
    COLLECTIONS.map(async (collection) => {
      const entries = await getCollection(collection);
      return entries.map((entry) => ({
        collection,
        id: entry.id,
        title: entry.data.title,
        description: entry.data.description,
        date: entry.data.date,
        tags: entry.data.tags ?? [],
        image: entry.data.image,
      }));
    }),
  );
  return lists.flat().sort((a, b) => b.date.valueOf() - a.date.valueOf());
}

/** 同タグ一致数降順 → 同カテゴリ → 日付降順。決定的アルゴリズムでビルド時算出。 */
export function relatedArticles(all: FeedItem[], current: { collection: ArticleCollection; id: string; tags: string[] }, limit = 3): FeedItem[] {
  return all
    .filter((item) => !(item.collection === current.collection && item.id === current.id))
    .map((item) => ({
      item,
      tagMatch: item.tags.filter((tag) => current.tags.includes(tag)).length,
      sameCategory: item.collection === current.collection ? 1 : 0,
    }))
    .sort((a, b) => {
      if (b.tagMatch !== a.tagMatch) return b.tagMatch - a.tagMatch;
      if (b.sameCategory !== a.sameCategory) return b.sameCategory - a.sameCategory;
      return b.item.date.valueOf() - a.item.date.valueOf();
    })
    .slice(0, limit)
    .map((entry) => entry.item);
}

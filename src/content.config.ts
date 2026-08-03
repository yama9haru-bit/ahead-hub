import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { ALLOWED_TAGS } from './site.config.mjs';

const articleSchema = z.object({
  title: z.string(),
  date: z.coerce.date(),
  description: z.string(),
  // 固定語彙のみ許可。リスト外のタグはビルド時にzodエラーで失敗する。
  tags: z.array(z.enum(ALLOWED_TAGS)).default([]),
  // 手動差し替え用アイキャッチ(publicからの絶対パス、例: "/images/llc-2026-flyer.jpg")。
  // 未指定なら public/images/covers/<slug>.png (自動生成フォールバック含む)が使われる。
  image: z.string().optional(),
});

const reports = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/reports' }),
  schema: articleSchema,
});

const notes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/notes' }),
  schema: articleSchema,
});

const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: articleSchema,
});

export const collections = { reports, notes, news };

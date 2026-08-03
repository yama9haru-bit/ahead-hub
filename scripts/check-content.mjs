#!/usr/bin/env node
// check.sh追加ゲート(決定的・LLM不使用):
//   (a) 全記事のtagsが固定語彙(ALLOWED_TAGS)内か
//   (b) 全記事にアイキャッチPNG/画像が解決されるか(gen-covers実行後を前提)
// zodのz.enum(ALLOWED_TAGS)でもビルド時に(a)は落ちるが、
// 「タグ運用ミスをbuild失敗の詳細を読まずに一目で分かる」ための専用ゲートとして分離する。
import { existsSync } from 'node:fs';
import { loadAllArticles } from './lib/frontmatter.mjs';
import { ALLOWED_TAGS } from '../src/site.config.mjs';

const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
const PUBLIC_DIR = `${ROOT}/public`;

const articles = loadAllArticles(ROOT);
let fail = false;

for (const article of articles) {
  const label = `${article.collection}/${article.slug}`;
  const tags = article.data.tags ?? [];

  const invalidTags = tags.filter((tag) => !ALLOWED_TAGS.includes(tag));
  if (invalidTags.length > 0) {
    console.error(`NG: ${label} に固定語彙外のtags: ${invalidTags.join(', ')}`);
    fail = true;
  }

  const imagePath = article.data.image
    ? `${PUBLIC_DIR}${article.data.image}`
    : `${PUBLIC_DIR}/images/covers/${article.slug}.png`;
  if (!existsSync(imagePath)) {
    console.error(`NG: ${label} のアイキャッチが解決できない: ${imagePath}`);
    fail = true;
  }
}

if (!fail) {
  console.log(`OK: 記事${articles.length}件、tags語彙・アイキャッチともに解決済み`);
}
process.exit(fail ? 1 : 0);

// Astro実行環境の外(プレーンNode)からcontent/*.mdのfrontmatterを読むための共通ユーティリティ。
// gen-covers.mjs と check系スクリプトの両方から使う(決定的・LLM不使用)。
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { globSync } from 'tinyglobby';
import yaml from 'js-yaml';

const COLLECTIONS = ['reports', 'notes', 'news'];

function parseOne(filePath) {
  const raw = readFileSync(filePath, 'utf-8');
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) {
    throw new Error(`frontmatterが見つかりません: ${filePath}`);
  }
  const data = yaml.load(match[1]) ?? {};
  const slug = basename(filePath).replace(/\.md$/, '');
  return { slug, data, filePath };
}

/** src/content/{reports,notes,news}/*.md を全部読み、{collection, slug, data} の配列で返す */
export function loadAllArticles(cwd = process.cwd()) {
  const out = [];
  for (const collection of COLLECTIONS) {
    const files = globSync(`src/content/${collection}/*.md`, { cwd });
    for (const relPath of files) {
      const parsed = parseOne(`${cwd}/${relPath}`);
      out.push({ collection, ...parsed });
    }
  }
  return out;
}

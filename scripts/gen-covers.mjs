#!/usr/bin/env node
// フォールバックアイキャッチ生成(決定的・ビルド前フック)。
//
// 優先順位(src/lib/covers.ts resolveCoverPath と対応):
//   1. frontmatterの image が指定されている記事 → このスクリプトは何もしない
//   2. public/images/covers/<slug>.png が既に存在する → 何もしない(手動配置 or 前回生成分を尊重)
//   3. どちらもない → タイトル+タグ+カテゴリ色を焼き込んだ1200x630のSVGを組み立て、
//      sharpでPNG化してpublic/images/covers/<slug>.pngに書き出す
//
// 冪等(既存ファイルは上書きしない)なので、生成物PNGをリポジトリにコミットしておけば
// GitHub Actions(ubuntu-latest、日本語フォント非搭載)上でこのスクリプトが再度走っても
// 何も再生成されない = CIでの見た目崩れを避けられる。
// デプロイ方式はREADME/.github/workflows/deploy.ymlで確認済み: withastro/action@v3 (ubuntu-latest)。
import { mkdirSync, existsSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { loadAllArticles } from './lib/frontmatter.mjs';
import { PALETTE } from '../src/lib/category-meta.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const COVERS_DIR = `${ROOT}public/images/covers`;

const WIDTH = 1200;
const HEIGHT = 630;

function escapeXml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

/** タイトルを日本語想定の文字数ベースで折り返す(決定的・LLM不使用) */
function wrapTitle(title, maxCharsPerLine = 15, maxLines = 3) {
  const chars = Array.from(title);
  const lines = [];
  let current = '';
  for (const ch of chars) {
    if (Array.from(current).length >= maxCharsPerLine) {
      lines.push(current);
      current = ch;
      if (lines.length === maxLines) break;
    } else {
      current += ch;
    }
  }
  if (lines.length < maxLines && current) lines.push(current);
  if (lines.length >= maxLines) {
    const last = Array.from(lines[maxLines - 1] ?? '');
    lines[maxLines - 1] = last.slice(0, maxCharsPerLine - 1).join('') + '…';
    return lines.slice(0, maxLines);
  }
  return lines;
}

function buildSvg({ title, tags }) {
  const titleLines = wrapTitle(title);
  const titleFontSize = 60;
  const titleLineHeight = 76;
  const titleStartY = 200;

  const titleTspans = titleLines
    .map((line, i) => `<tspan x="88" y="${titleStartY + i * titleLineHeight}">${escapeXml(line)}</tspan>`)
    .join('');

  // タグ（最大4個、タイトル行数に応じてY位置を下げる）。トップの吹き出しと同じ、白地に濃紺の線
  const chipY = titleStartY + titleLines.length * titleLineHeight + 40;
  let chipX = 88;
  const chips = tags
    .slice(0, 4)
    .map((tag) => {
      const label = `#${tag}`;
      const w = Array.from(label).length * 17 + 36;
      const svg = `
        <rect x="${chipX}" y="${chipY}" width="${w}" height="42" rx="21" fill="${PALETTE.surface}" stroke="${PALETTE.text}" stroke-width="3"/>
        <text x="${chipX + w / 2}" y="${chipY + 28}" text-anchor="middle" font-family="Hiragino Sans, -apple-system, sans-serif" font-size="18" font-weight="700" fill="${PALETTE.text}">${escapeXml(label)}</text>`;
      chipX += w + 12;
      return svg;
    })
    .join('');

  // 種類名はカード側のバッジが出すので、絵には入れない。右下に相棒（サイトの #bot と同じ形）を置く
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
    <rect width="${WIDTH}" height="${HEIGHT}" fill="${PALETTE.lv2Tint}"/>
    <text font-family="Hiragino Sans, -apple-system, sans-serif" font-size="${titleFontSize}" font-weight="800" fill="${PALETTE.text}">${titleTspans}</text>
    ${chips}
    <g transform="translate(930 340) scale(2.1)"><circle cx="50" cy="50" r="48" fill="${PALETTE.lv2}"/><ellipse cx="35" cy="42" rx="6.5" ry="11" fill="#fff"/><ellipse cx="63" cy="42" rx="6.5" ry="11" fill="#fff"/></g>
    <text x="88" y="${HEIGHT - 56}" font-family="Hiragino Sans, -apple-system, sans-serif" font-size="22" font-weight="800" letter-spacing="2" fill="${PALETTE.text}">AHEAD</text>
  </svg>`;
}

async function main() {
  mkdirSync(COVERS_DIR, { recursive: true });
  const articles = loadAllArticles(ROOT.replace(/\/$/, ''));

  let generated = 0;
  let skippedManual = 0;
  let skippedFrontmatter = 0;

  for (const article of articles) {
    if (article.data.image) {
      skippedFrontmatter += 1;
      continue;
    }
    const outPath = `${COVERS_DIR}/${article.slug}.png`;
    if (existsSync(outPath)) {
      skippedManual += 1;
      continue;
    }
    const svg = buildSvg({
      title: article.data.title ?? article.slug,
      tags: article.data.tags ?? [],
    });
    const png = await sharp(Buffer.from(svg))
      .png({ compressionLevel: 9, palette: true })
      .toBuffer();
    writeFileSync(outPath, png);
    generated += 1;
    console.log(`[gen-covers] generated: ${article.collection}/${article.slug} (${(png.length / 1024).toFixed(1)}KB)`);
  }

  console.log(`[gen-covers] done. generated=${generated} skipped(existing)=${skippedManual} skipped(frontmatter image)=${skippedFrontmatter}`);
}

main().catch((err) => {
  console.error('[gen-covers] failed:', err);
  process.exit(1);
});

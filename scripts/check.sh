#!/usr/bin/env bash
# AHEAD hub 公開前ゲート(決定的・LLM不使用)。1つでもNGなら exit 1 = 公開中止。
set -u
cd "$(dirname "$0")/.."
fail=0

npm run build || { echo "NG: build失敗"; exit 1; }

if grep -rE "fonts\.googleapis|cdn\.|unpkg|jsdelivr" dist/; then
  echo "NG: 外部リソース参照あり"; fail=1
fi

# 個人名(山尾陽飛のみ掲載可)・法人表記のガード
if grep -rniE "早野|choco|浅野|田口|後藤|木下|本堂|久保田|相顕|田窪|岩見|神田|合同会社" src/ dist/; then
  echo "NG: 禁止語(メンバー名/合同会社)あり"; fail=1
fi

if grep -rnoE 'href="/[^"]*"' dist | grep -v 'href="/ahead-hub'; then
  echo "NG: /ahead-hub/ プレフィックス漏れリンクあり"; fail=1
fi

# 記事tagsが固定語彙(src/site.config.mjs の ALLOWED_TAGS)内か・
# 全記事にアイキャッチPNGが解決されるか(gen-coversはbuildのprebuildで実行済み)
node scripts/check-content.mjs || fail=1

[ "$fail" -eq 0 ] && echo "ALL GREEN"
exit "$fail"

// AHEAD hub いいね機能用 Cloudflare Worker。
// GET  /likes/<slug>  -> { count }
// POST /likes/<slug>  -> { count } (1インクリメント)
//
// <slug> は "reports/first-general-meeting" のような "<collection>/<id>" 形式を想定
// (src/site.config.mjs の data-like-slug と合わせる)。
//
// 連打抑止はクライアント側(localStorage、Layout.astroの<script>)が担うので、
// このWorker自体は単純にカウントを読み書きするだけの薄い実装にしてある。
// デプロイはしていない(wrangler.toml参照)。

const ALLOWED_ORIGINS = [
  'https://yama9haru-bit.github.io',
  'http://localhost:4321', // ローカルプレビュー確認用
];

function corsHeaders(origin) {
  const allowOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
}

function jsonResponse(data, init, origin) {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders(origin),
      ...(init && init.headers),
    },
  });
}

/** "<collection>/<id>" のみ許可(パス区切り以外の妥当なslug文字に限定) */
function isValidSlug(slug) {
  return /^[a-z0-9]+\/[a-z0-9-]+$/.test(slug);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders(origin) });
    }

    const match = url.pathname.match(/^\/likes\/(.+)$/);
    if (!match) {
      return jsonResponse({ error: 'not found' }, { status: 404 }, origin);
    }

    const slug = decodeURIComponent(match[1]);
    if (!isValidSlug(slug)) {
      return jsonResponse({ error: 'invalid slug' }, { status: 400 }, origin);
    }

    const key = `likes:${slug}`;

    if (request.method === 'GET') {
      const raw = await env.LIKES_KV.get(key);
      const count = raw ? Number.parseInt(raw, 10) : 0;
      return jsonResponse({ slug, count }, { status: 200 }, origin);
    }

    if (request.method === 'POST') {
      const raw = await env.LIKES_KV.get(key);
      const count = (raw ? Number.parseInt(raw, 10) : 0) + 1;
      await env.LIKES_KV.put(key, String(count));
      return jsonResponse({ slug, count }, { status: 200 }, origin);
    }

    return jsonResponse({ error: 'method not allowed' }, { status: 405 }, origin);
  },
};

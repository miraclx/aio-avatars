// The list changes when a pack is added, so readers may keep it an hour.
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, HEAD, OPTIONS',
  'cache-control': 'public, max-age=3600',
};
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const manifest = url.pathname === '/packs.json' || url.pathname.endsWith('/packs.json');
    if (manifest) {
      if (request.method === 'OPTIONS') return new Response(null, {status: 204, headers: CORS});
      if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', {status: 405, headers: CORS});
      const asset = url.pathname === '/packs.json' ? '/data.json' : url.pathname;
      const res = await env.ASSETS.fetch(new Request(new URL(asset, url), {method: 'GET'}));
      if (!res.ok) return new Response('Not found', {status: 404, headers: CORS});
      return new Response(request.method === 'HEAD' ? null : res.body, {
        status: 200,
        headers: {...CORS, 'content-type': 'application/json; charset=utf-8'},
      });
    }
    const res = await env.ASSETS.fetch(request);
    if (['/', '/index.html', '/app.js', '/style.css'].includes(url.pathname)) {
      const headers = new Headers(res.headers);
      headers.set('cache-control', 'no-store');
      return new Response(res.body, {status: res.status, headers});
    }
    return res;
  },
};

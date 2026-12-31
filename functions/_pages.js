// /{lang}/tools/x and /{lang}/games/x: the live page with that language's head tags.
import META from './_meta.json';
const B = 'https://1004fix.pages.dev';
const esc = (v) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const urlOf = (lang, key) => B + '/' + lang + (key === '/games' ? '/games/' : key);

export function localizePage(html, lang, key) {
  const [htmlLang, title, desc] = META[key][lang];
  const url = urlOf(lang, key);
  const alt = Object.keys(META[key])
    .map((l) => '<link rel="alternate" hreflang="' + META[key][l][0] + '" href="' + urlOf(l, key) + '">')
    .concat('<link rel="alternate" hreflang="x-default" href="' + B + (key === '/games' ? '/games/' : key) + '">')
    .join('\n');
  const set = (re, value) => { html = html.replace(re, (m, a, b) => a + esc(value) + b); };
  html = html.replace(/<html lang="[^"]*"/, () => '<html lang="' + htmlLang + '"' + (lang === 'ar' ? ' dir="rtl"' : ''));
  html = html.replace('<head>', () => '<head>\n<script>window.FIX_PAGE_LANG="' + lang + '"</script>');
  set(/(<title>)[^<]*(<\/title>)/, title);
  set(/(<meta name="description"[^>]*?content=")[^"]*(")/, desc);
  for (const k of ['og:title', 'twitter:title']) set(new RegExp('("' + k + '"[^>]*?content=")[^"]*(")'), title);
  for (const k of ['og:description', 'twitter:description']) set(new RegExp('("' + k + '"[^>]*?content=")[^"]*(")'), desc);
  set(/("og:url"[^>]*?content=")[^"]*(")/, url);
  html = html.replace(/<link rel="(canonical|alternate)"[^>]*>\n?/g, '');
  html = html.replace(/href="\.\.\/index\.html"/g, 'href="' + (lang === 'ko' ? '/' : '/' + lang) + '"');
  return html.replace('</head>', () => '<link rel="canonical" href="' + url + '">\n' + alt + '\n</head>');
}

export function serve(section) {
  return async ({ request, env, params }) => {
    const id = [].concat(params.id || []).join('/').replace(/\.html$/, '').replace(/^index$/, '');
    const key = '/' + section + (id ? '/' + id : '');
    const lang = String(params.lang);
    if (!META[key]) return env.ASSETS.fetch(request);
    const plain = key === '/games' ? '/games/' : key;
    if (!META[key][lang]) return Response.redirect(new URL(plain, request.url), 302);
    const res = await env.ASSETS.fetch(new Request(new URL(plain, request.url), { method: 'GET' }));
    if (!res.ok) return res;
    const headers = new Headers(res.headers);
    headers.delete('etag');
    headers.delete('content-length');
    return new Response(localizePage(await res.text(), lang, key), { status: 200, headers });
  };
}

// Language home pages (/en, /zh ...): the live home page with that language's head tags.
const B = "https://1004fix.pages.dev";
const PAGES = {
 "en": [
  "en",
  "1004FIX — Free Online Tools, No Signup",
  "Free calculators, converters, image tools and games in your browser. No signup."
 ],
 "zh-tw": [
  "zh-TW",
  "1004FIX — 免費線上工具，免註冊",
  "免費的計算機、轉換器、圖片工具和小遊戲，在瀏覽器裡直接使用，免註冊。"
 ],
 "zh": [
  "zh-CN",
  "1004FIX — 免费在线工具，无需注册",
  "免费的计算器、转换器、图片工具和小游戏，在浏览器里直接使用，无需注册。"
 ],
 "ja": [
  "ja",
  "1004FIX — 登録不要の無料オンラインツール",
  "計算・変換・画像ツールとミニゲーム。登録不要、ブラウザですぐ使えます。"
 ],
 "hi": [
  "hi",
  "1004FIX — बिना साइनअप मुफ़्त ऑनलाइन टूल्स",
  "कैलकुलेटर, कन्वर्टर, इमेज टूल और गेम। बिना साइनअप, सीधे ब्राउज़र में।"
 ],
 "es": [
  "es",
  "1004FIX — Herramientas gratis sin registro",
  "Calculadoras, conversores, imágenes y juegos en tu navegador, sin registro."
 ],
 "ar": [
  "ar",
  "1004FIX — أدوات مجانية دون تسجيل",
  "حاسبات ومحولات وأدوات صور وألعاب مجانية داخل المتصفح دون تسجيل."
 ]
};
const ALT = "<link rel=\"alternate\" hreflang=\"en\" href=\"https://1004fix.pages.dev/en\">\n<link rel=\"alternate\" hreflang=\"zh-CN\" href=\"https://1004fix.pages.dev/zh\">\n<link rel=\"alternate\" hreflang=\"zh-TW\" href=\"https://1004fix.pages.dev/zh-tw\">\n<link rel=\"alternate\" hreflang=\"ja\" href=\"https://1004fix.pages.dev/ja\">\n<link rel=\"alternate\" hreflang=\"hi\" href=\"https://1004fix.pages.dev/hi\">\n<link rel=\"alternate\" hreflang=\"es\" href=\"https://1004fix.pages.dev/es\">\n<link rel=\"alternate\" hreflang=\"ar\" href=\"https://1004fix.pages.dev/ar\">\n<link rel=\"alternate\" hreflang=\"ko\" href=\"https://1004fix.pages.dev/\">\n<link rel=\"alternate\" hreflang=\"x-default\" href=\"https://1004fix.pages.dev/\">";
const esc = (v) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function localize(html, code) {
  const [htmlLang, title, desc] = PAGES[code];
  const url = B + '/' + code;
  const set = (re, value) => { html = html.replace(re, (m, a, b) => a + esc(value) + b); };
  html = html.replace(/<html lang="[^"]*"/, () => '<html lang="' + htmlLang + '"' + (code === 'ar' ? ' dir="rtl"' : ''));
  html = html.replace('<head>', () => '<head>\n<script>window.FIX_PAGE_LANG="' + code + '"</script>');
  set(/(<title>)[^<]*(<\/title>)/, title);
  set(/(id="metaDesc" content=")[^"]*(")/, desc);
  for (const k of ['og:title', 'twitter:title']) set(new RegExp('("' + k + '" content=")[^"]*(")'), title);
  for (const k of ['og:description', 'twitter:description']) set(new RegExp('("' + k + '" content=")[^"]*(")'), desc);
  set(/(rel="canonical" href=")[^"]*(")/, url);
  set(/("og:url" content=")[^"]*(")/, url);
  html = html.replace(/<link rel="alternate" hreflang=[^>]*>\n?/g, '');
  return html.replace('</head>', () => ALT + '\n</head>');
}

export function page(code) {
  return async ({ request, env }) => {
    const res = await env.ASSETS.fetch(new Request(new URL('/', request.url), { method: 'GET' }));
    if (!res.ok) return res;
    const headers = new Headers(res.headers);
    headers.delete('etag');
    headers.delete('content-length');
    return new Response(localize(await res.text(), code), { status: 200, headers });
  };
}

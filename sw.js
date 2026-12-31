/* Fix Free Online Tools — lightweight PWA service worker
 * - App shell: network-first for scripts, cache-first for other same-origin static assets
 * - Pages: network-first, falls back to cached shell when offline
 * - Ads / analytics / counters (AdSense, Cloudflare, hits.sh ...):
 *   never cached — straight network passthrough
 */
const VERSION = 'fix-tools-v59';
const SHELL = [
  '/',
  '/index.html',
  '/games',
  '/games/index.html',
  '/picks',
  '/tools/translator.html',
  '/fx-header.js',
  '/fx-use.js', '/fx-top.js', '/fx-home.js',
  '/fx-retention.js',
  '/fx-today.js',
  '/fx-save.js',
  '/fx-guide.js',
  '/fx-game-share.js',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/assets/og-1004fix.png'
];

/* Any request whose URL contains one of these is a pure network passthrough. */
const PASSTHROUGH = [
  'adsterra', 'propellerads', 'hilltopads', 'popads',
  'googlesyndication', 'adsbygoogle', 'doubleclick', 'googleadservices', 'adservice',
  'googletagmanager', 'google-analytics', 'analytics', 'cloudflareinsights',
  'hits.sh', '/api/visit', '/api/roster', 'clarity.ms', 'hotjar', 'facebook.net', 'amazon-adsystem',
  'visitorbadge.io'
];

function isPassthrough(url) {
  const u = url.toLowerCase();
  for (let i = 0; i < PASSTHROUGH.length; i++) {
    if (u.indexOf(PASSTHROUGH[i]) !== -1) return true;
  }
  return false;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION).then((cache) =>
      Promise.all(
        SHELL.map((path) =>
          fetch(path, { cache: 'reload' })
            .then((res) => (res && res.ok ? cache.put(path, res) : null))
            .catch(() => null)
        )
      )
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (e) { return; }

  // Cross-origin (ads, analytics, CDNs, hits.sh) or known tracker: do not cache, browser default network fetch.
  if (url.origin !== self.location.origin) return;
  if (isPassthrough(url.pathname + url.search)) return;

  // Page navigations: network-first, offline fallback to cache.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() =>
          caches.match(req).then((hit) => hit || caches.match('/index.html')).then((hit) => hit || Response.error())
        )
    );
    return;
  }

  // Scripts: network-first so a new deploy shows on the first load; cache only when offline.
  if (/\.js$/.test(url.pathname)) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || Response.error()))
    );
    return;
  }

  // Static same-origin assets: cache-first, then network (and cache it).
  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.ok && (res.type === 'basic' || res.type === 'default')) {
          const copy = res.clone();
          caches.open(VERSION).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      });
    })
  );
});

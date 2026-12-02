// Gold Chart Desk offline cache. Pages and saved candles: always ask the server for the newest copy,
// fall back to the cached one when offline. Live price APIs (Binance, Twelve Data) are never cached.
const CACHE = 'gold-desk-v19';
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll([new Request('./', { cache: 'reload' }), new Request('index.html', { cache: 'reload' }), 'manifest.webmanifest', 'icons/icon-192.png']))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const own = u.origin === location.origin, lib = u.hostname === 'cdn.jsdelivr.net' || u.hostname.endsWith('googleapis.com') || u.hostname.endsWith('gstatic.com');
  if (!own && !lib) return;
  if (own && u.pathname.includes('/replay/')) return; // big replay files: let the browser cache handle them
  const req = own ? new Request(e.request, { cache: 'no-cache' }) : e.request; // skip GitHub's 10-minute page cache
  e.respondWith(fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request).then(m => m || caches.match('index.html'))));
});

// Castelino Family Cookbook — offline support.
// Page and recipes: network first (always fresh when online), cached copy when offline.
const CACHE = 'castelino-cookbook-v3';
const SHELL = ['./', 'index.html', 'dishes.js?v=1', 'recipes.json', 'manifest.webmanifest?v=2',
  'icons/icon-192.png?v=2', 'icons/icon-512.png?v=2', 'icons/apple-touch-icon.png?v=2', 'icons/favicon-32.png?v=2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const fresh = req.mode === 'navigate' || url.pathname.endsWith('recipes.json') || url.pathname.endsWith('index.html');
  if (fresh) {
    e.respondWith(fetch(req, {cache: 'no-store'}).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(req.mode === 'navigate' ? 'index.html' : req, copy)); return res;
    }).catch(() => caches.match(req.mode === 'navigate' ? 'index.html' : req, {ignoreSearch: true})));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
    if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  })));
});

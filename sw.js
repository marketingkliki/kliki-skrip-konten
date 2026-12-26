// Awalan 'ksk-' supaya tak padam cache app lain (origin marketingkliki.github.io sama)
const CACHE = 'ksk-v15';
const SHELL = ['./', 'index.html', 'style.css?v=15', 'app.js?v=15', 'storyboard.js?v=15', 'manifest.webmanifest', 'data/months.json', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/logo-white.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('ksk-') && k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
// Rangkaian dulu, cache bila offline. Status sentiasa terus ke Apps Script.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); } return res; // halaman error jangan disimpan
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))));
});

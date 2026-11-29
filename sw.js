// Netværk først (så opdateringer kommer med det samme), cache når der ikke er net.
const CACHE = 'traening-v1.0';
const FILER = ['./', 'index.html', 'stil.css', 'js/figur.js', 'js/ovelser.js', 'js/app.js', 'manifest.webmanifest', 'ikon-192.png', 'ikon-180.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILER))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== CACHE).map((n) => caches.delete(n))))); self.clients.claim(); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { const k = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, k)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});

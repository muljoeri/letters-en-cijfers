// Bewaart het hele spel op het toestel, zodat het zonder internet werkt.
const VERSIE = 'tina-e639bb9201';
const BESTANDEN = ["./", "andika-400.woff2", "andika-700.woff2", "app.js", "geluid.js", "icoon-192.png", "icoon-512.png", "icoon-vol-512.png", "index.html", "krijt.js", "manifest.webmanifest", "namen.js", "opslag.js", "ouder.js", "plaatjes.js", "spel.js", "stem.js"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSIE)
    .then((c) => c.addAll(BESTANDEN.map((u) => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((namen) => Promise.all(namen.filter((n) => n.startsWith('tina-') && n !== VERSIE).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSIE).then((c) => c.match(e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});

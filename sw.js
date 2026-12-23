// Réseau d'abord pour recevoir les mises à jour, cache en secours hors ligne
const CACHE = 'radar';
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(['./', 'geo.js', 'manifest.webmanifest', 'icon.svg']))));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(async res => {
    if (res.ok) await (await caches.open(CACHE)).put(e.request, res.clone());
    return res;
  }).catch(async () => await caches.match(e.request, { ignoreSearch: true }) ?? Response.error()));
});

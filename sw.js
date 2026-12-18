// Listat – offline-tuki. Nosta versiota, kun sovellus päivittyy.
const CACHE = 'listat-v2';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'kuvake-192.png', 'kuvake-512.png', 'kuvake-maskable.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Verkko ensin (aina uusin versio), välimuisti kun verkkoa ei ole.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    // no-cache: tarkistetaan aina palvelimelta, onko tiedosto muuttunut (muuten selain voi käyttää 10 min vanhaa kopiota)
    fetch(e.request, {cache: 'no-cache'}).then(r => {
      if (r.ok && !url.search) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('index.html')))
  );
});

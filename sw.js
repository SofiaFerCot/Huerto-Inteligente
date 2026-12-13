// Guarda la app en el móvil para que abra rápido. Los datos en directo siguen necesitando conexión.
// Sube VERSION cada vez que cambies algún archivo, para que los móviles cojan la versión nueva.
const VERSION = 'huerto-v17';
const ARCHIVOS = ['./', 'index.html', 'manifest.webmanifest', 'mqtt.min.js', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    const copia = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copia)); return r;
  }).catch(() => caches.match(e.request)));
});

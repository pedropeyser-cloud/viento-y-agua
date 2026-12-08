/* Modo sin conexión: guarda la app para abrirla en la orilla sin señal.
   El pronóstico no pasa por acá: la app guarda su propia copia por spot. Subir VERSION en cada cambio. */
const VERSION = 'va-1';
const APP = ['./', 'index.html', 'css/app.css', 'js/datos.js', 'js/equipo.js', 'js/pronostico.js', 'js/mapa.js', 'js/hoy.js', 'js/app.js',
  'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(APP)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET' || u.hostname.endsWith('open-meteo.com')) return;
  const propio = u.origin === location.origin, fuente = u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
  if (!propio && !fuente) return;
  // primero lo guardado (abre al instante); por detrás se trae la versión nueva para la próxima vez
  e.respondWith(caches.open(VERSION).then(c => c.match(req, { ignoreSearch: propio }).then(guardado => {
    const red = fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => guardado);
    return guardado || red;
  })));
});

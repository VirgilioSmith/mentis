/* Para abrir mentis sin internet. Siempre pide primero la versión nueva; la guardada solo se usa si no hay red. */
const CACHE = 'mentis-2';
const FILES = ['./', 'app.webmanifest', 'icono-180.png', 'icono-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('mentis-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Solo los archivos propios: la cuenta y lo de fuera van directos a la red
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const name = url.pathname.split('/').pop();
  // La copia de la app solo se renueva con la app, no con cualquier archivo abierto en la barra
  const key = name === '' || name === 'index.html' ? './' : name;
  if (!FILES.includes(key)) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(res => {
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(key, copy))); }
    return res;
  }).catch(() => caches.match(key)));
});

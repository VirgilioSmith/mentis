/* mentis ya no guarda nada en el navegador: este archivo solo retira la copia que dejaron versiones anteriores. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(x => x.startsWith('mentis-')).map(x => caches.delete(x))))
  .then(() => self.registration.unregister())));

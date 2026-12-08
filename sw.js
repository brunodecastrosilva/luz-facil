/* O Luz Fácil foi retirado em 08/12/2026. Este arquivo só desfaz o que ele deixou no navegador de quem abriu:
   apaga os caches dele e remove o service worker. O próximo app deste repositório substitui este arquivo. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('luz-facil-')).map(k => caches.delete(k))))
    .then(() => self.registration.unregister()));
});

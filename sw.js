/* Luz Fácil · service worker: guarda o app para abrir sem internet. O nome do cache muda a cada versão. */
const VERSAO = '0.1.0';
const CACHE = 'luz-facil-' + VERSAO;
const ARQUIVOS = ['./', 'index.html', 'estilo.css?v=' + VERSAO, 'app.js?v=' + VERSAO, 'conta.js', 'dados.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('luz-facil-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const fonte = u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
  if (u.origin !== location.origin && !fonte) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: u.origin === location.origin && !u.search.startsWith('?v=') }).then(guardado => {
    const rede = fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); } return r; });
    return guardado || rede.catch(() => caches.match('index.html'));
  }));
});

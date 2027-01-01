/* Metade da Laranja: rede primeiro, guardado como reserva para abrir sem internet. */
const CACHE = 'laranja-3.5.0';
const ARQS = ['./', 'index.html', 'estilo.css', 'tema.js', 'nuvem.js', 'desafios.js', 'movimento.js', 'ideias.js', 'pote.js', 'metas.js', 'app.js', 'fontes/baloo2.woff2', 'icone-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQS))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith('laranja-') || k.startsWith('luz-facil-')) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then(x => x.put(e.request, c))); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});

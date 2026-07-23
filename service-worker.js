const CACHE = 'jornada-thais-v1';
const ARQUIVOS = [
  './',
  './index.html',
  './manifest.json',
  './css/estilo.css',
  './js/app.js',
  './js/labirinto.js',
  './data/fases.json',
  './data/labirintos.json'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ARQUIVOS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((chaves) =>
      Promise.all(chaves.filter(c => c !== CACHE).map(c => caches.delete(c)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((resposta) => resposta || fetch(e.request))
  );
});

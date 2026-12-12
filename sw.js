const C='xadrez-laugo-dev-v41';
const A=['./','index.html','manifest.webmanifest','engine.js?v=41','game.js?v=41','styles.css?v=40','online.js','firebase-config.js','icon-192.webp','icon-512.webp','icon-maskable-512.webp','apple-touch-icon.webp'];
const engineFiles = ['stockfish-19-lite-single.js', 'stockfish-19-lite-single.wasm']
  .map(file => new URL(file, self.registration.scope).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(C).then(cache => cache.addAll(A)).then(() => self.skipWaiting()));
});

async function engineAsset(cache, url) {
  const saved = await cache.match(url);
  if (saved) return saved;
  const response = await fetch(url);
  if (response.ok) await cache.put(url, response.clone()).catch(() => {});
  return response;
}

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(C);
    const old = (await caches.keys()).filter(key => key.startsWith('xadrez-laugo-dev-') && key !== C);
    for (const url of engineFiles) {
      for (const key of old) {
        const saved = await caches.match(url, { cacheName: key });
        if (saved) {
          await cache.put(url, saved).catch(() => {});
          break;
        }
      }
    }
    await Promise.all(old.map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

// Prepare o motor em segundo plano sem atrasar a ativação do aplicativo.
self.addEventListener('message', event => {
  if (event.data === 'prepare-engine') {
    event.waitUntil(caches.open(C).then(cache =>
      Promise.allSettled(engineFiles.map(url => engineAsset(cache, url)))
    ));
  }
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(C);
    if (engineFiles.includes(request.url)) return engineAsset(cache, request.url);
    try {
      const response = await fetch(request);
      if (response.ok) cache.put(request, response.clone()).catch(() => {});
      return response;
    } catch (error) {
      const saved = await cache.match(request);
      if (saved) return saved;
      if (request.mode === 'navigate') return cache.match('index.html');
      throw error;
    }
  })());
});

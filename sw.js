
const CACHE_NAME = 'aditzak-cache-v1';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './verbs.json',
  'https://cdn.tailwindcss.com'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      // Retorna el recurso de la caché si existe, si no, lo busca en la red
      return response || fetch(event.request).then((fetchResponse) => {
        return caches.open(CACHE_NAME).then((cache) => {
          // Solo cacheamos recursos locales o de confianza (verbs.json)
          if (event.request.url.includes('verbs.json')) {
            cache.put(event.request, fetchResponse.clone());
          }
          return fetchResponse;
        });
      });
    }).catch(() => {
      // Fallback simple si no hay red ni caché
      if (event.request.mode === 'navigate') {
        return caches.match('./index.html');
      }
    })
  );
});

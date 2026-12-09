const CACHE_NAME = 'jalin-rehab-v12';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css?v=12',
  './js/data.js?v=12',
  './js/motion-player.js?v=12',
  './js/video-component.js?v=12',
  './js/qiuqiu-animator.js?v=12',
  './js/breathing-lab.js?v=12',
  './js/real-qiuqiu-pet.js?v=12',
  './js/app.js?v=12',
  './assets/icon.svg',
  './assets/icon-180.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/pet-walk-head.png',
  './assets/pet-walk-torso.png',
  './assets/pet-walk-fleg.png',
  './assets/pet-walk-bleg.png',
  './assets/pet-walk-tail.png',
  './assets/pet-sit-body.png',
  './assets/pet-sit-head.png',
  './assets/pet-sit-tail.png',
  './assets/pet-lie-body.png',
  './assets/pet-lie-head.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  // Network-only for external YouTube, Google Fonts, or non-GET requests
  if (
    event.request.method !== 'GET' ||
    url.origin !== self.location.origin
  ) {
    return;
  }

  const isCoreCodeAsset =
    event.request.mode === 'navigate' ||
    /\.(html|js|css|webmanifest)$/i.test(url.pathname) ||
    url.pathname.endsWith('/');

  if (isCoreCodeAsset) {
    // Network-first for HTML/JS/CSS so deployed video & schedule updates apply immediately across web & PWA
    event.respondWith(
      fetch(event.request.url, { cache: 'no-cache' })
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() =>
          caches.match(event.request).then((cached) => {
            if (cached) return cached;
            if (event.request.mode === 'navigate') return caches.match('./index.html');
            return undefined;
          })
        )
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      });
    })
  );
});

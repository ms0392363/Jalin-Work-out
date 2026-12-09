const CACHE_NAME = 'jalin-rehab-v10';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css',
  './js/data.js',
  './js/motion-player.js',
  './js/video-component.js',
  './js/qiuqiu-animator.js',
  './js/breathing-lab.js',
  './js/real-qiuqiu-pet.js',
  './js/app.js',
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

const CACHE_NAME = 'allepeed-v7'; // WE BUMPED THE VERSION
const ASSETS = [
  './',
  './index.html',
  './app.html',
  './name-step.html',
  './email-step.html',
  './bio-intro.html', // Added the new page
  './style.css',
  './manifest.json'
];

self.addEventListener('install', (e) => {
  self.skipWaiting(); 
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(keyList.map((key) => {
        if (key !== CACHE_NAME) return caches.delete(key);
      }));
    })
  );
});

self.addEventListener('fetch', (e) => {
  // NETWORK FIRST for HTML pages (Always get the newest page)
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request).then((response) => {
        return caches.open(CACHE_NAME).then((cache) => {
          cache.put(e.request, response.clone());
          return response;
        });
      }).catch(() => {
        // If offline, fall back to cache
        return caches.match(e.request);
      })
    );
  } else {
    // CACHE FIRST for images and css (Load faster)
    e.respondWith(
      caches.match(e.request).then((response) => response || fetch(e.request))
    );
  }
});
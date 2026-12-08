const CACHE_NAME = 'allepeed-v8'; // Bumped version
const ASSETS = [
  './',
  './index.html',
  './app.html',
  './name-step.html',
  './email-step.html',
  './bio-intro.html',
  './style.css',
  './manifest.json'
];

// 1. Force the new Service Worker to take over immediately
self.addEventListener('install', (e) => {
  self.skipWaiting(); 
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

// 2. Delete old caches and claim the page immediately
self.addEventListener('activate', (e) => {
  self.clients.claim(); // <--- THIS IS THE MAGIC LINE FOR MOBILE
  e.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(keyList.map((key) => {
        if (key !== CACHE_NAME) return caches.delete(key);
      }));
    })
  );
});

// 3. NETWORK FIRST for HTML (Always check the internet for the newest page)
self.addEventListener('fetch', (e) => {
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then((response) => {
          // If we get a fresh page, save a copy to cache
          return caches.open(CACHE_NAME).then((cache) => {
            cache.put(e.request, response.clone());
            return response;
          });
        })
        .catch(() => {
          // If offline, use the cached page
          return caches.match(e.request);
        })
    );
  } else {
    // CACHE FIRST for CSS, Images (Load instantly)
    e.respondWith(
      caches.match(e.request).then((response) => response || fetch(e.request))
    );
  }
});
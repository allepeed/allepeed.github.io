// 1. BUMP THIS VERSION NUMBER WITH EVERY NEW DEPLOYMENT
// We'll use a simple timestamp or a manual version like 'v1.1.0'
const CACHE_VERSION = 'allepeed-v1.0.2';  // Change to v1.0.2, v1.0.3, etc. // <-- CHANGE THIS ON EVERY UPDATE
const CACHE_ASSETS = [
    '/',
    '/index.html',
    '/app.html',
    '/name-step.html',
    '/style.css',
    '/manifest.json',
    '/images/dc7d4e8d-a294-468f-a5e6-976221b2639b.png'
];

// 2. Install Event: The browser downloads the new files
self.addEventListener('install', (event) => {
    console.log('SW: Installing new version...');
    event.waitUntil(
        caches.open(CACHE_VERSION)
            .then((cache) => {
                return cache.addAll(CACHE_ASSETS);
            })
            .then(() => {
                // This tells the browser to activate the new SW immediately
                return self.skipWaiting();
            })
    );
});

// 3. Activate Event: The new SW takes control
self.addEventListener('activate', (event) => {
    console.log('SW: Activating new version...');
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    // If the cache name is not the current version, delete it
                    if (cacheName !== CACHE_VERSION) {
                        console.log('SW: Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => {
            // This tells all open tabs to use the new SW immediately
            return self.clients.claim();
        })
    );
});

// 4. Fetch Event: Serve files from the cache
self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request)
            .then((response) => {
                // Return the cached file if found, otherwise fetch from network
                return response || fetch(event.request);
            })
    );
});
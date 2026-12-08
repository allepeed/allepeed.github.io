// 1. BUMP THIS VERSION NUMBER WITH EVERY NEW DEPLOYMENT
const CACHE_VERSION = 'allepeed-v1.0.3'; // Bumped to v1.0.3
const CACHE_ASSETS = [
    '/',
    '/index.html',
    '/app.html',
    '/name-step.html',
    '/email-step.html',
    '/bio-intro.html', // <--- ADDED BIO INTRO HERE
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
                    if (cacheName !== CACHE_VERSION) {
                        console.log('SW: Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => {
            return self.clients.claim();
        })
    );
});

// 4. Fetch Event: Serve files from the cache
self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request)
            .then((response) => {
                return response || fetch(event.request);
            })
    );
});
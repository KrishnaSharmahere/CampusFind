// CampusFind - Progressive Web App Service Worker
const CACHE_NAME = 'campusfind-v4.0';
const CORE_ASSETS = [
  'index.html',
  'browse.html',
  'about.html',
  'item-details.html',
  'dashboard.html',
  'login.html',
  'register.html',
  'report-lost.html',
  'report-found.html',
  'safety.html',
  'faq.html',
  'privacy.html',
  'terms.html',
  'css/style.css',
  'js/storage.js',
  'js/auth.js',
  'js/main.js',
  'js/items.js',
  'js/details.js',
  'js/dashboard.js',
  'js/reports.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then((cached) => {
      return cached || fetch(e.request).catch(() => {
        if (e.request.destination === 'document') {
          return caches.match('index.html');
        }
      });
    })
  );
});

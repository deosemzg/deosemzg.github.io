// DEA (SE) Muzaffargarh Portal — Network-First Service Worker (v2.5)
// Always tries fresh network first so GitHub Pages updates appear immediately,
// while falling back to cache when internet signal drops.
const CACHE_NAME = 'dea-mzg-portal-v2.5';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './assets/LOGO.jpg',
  './assets/Pic.jpeg'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS).catch(() => {}))
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Never intercept Supabase or Google Apps Script API calls
  if (url.hostname.includes('supabase.co') || url.hostname.includes('script.google.com') || url.hostname.includes('googleusercontent.com')) {
    return;
  }
  // Network-first for same-origin app shell & JS files
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req).then(res => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, clone)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(req))
    );
  }
});

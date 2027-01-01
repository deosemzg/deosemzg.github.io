// DEA (SE) Muzaffargarh Portal — Network-First Versioned Service Worker (v2.7)
// Always tries fresh network first so GitHub Pages updates appear immediately,
// while notifying active browsers when a newer portal version is ready.
const PORTAL_VERSION = '2.7';
const CACHE_NAME = 'dea-mzg-portal-v' + PORTAL_VERSION;
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './assets/LOGO.jpg',
  './assets/Pic.jpeg'
];

self.addEventListener('install', event => {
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

self.addEventListener('message', event => {
  if (!event || !event.data) return;
  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (event.data.type === 'GET_VERSION' && event.ports && event.ports[0]) {
    event.ports[0].postMessage({ version: PORTAL_VERSION });
  }
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Never intercept Supabase, Google Apps Script, or PITC MEPCO requests
  if (
    url.hostname.includes('supabase.co') ||
    url.hostname.includes('script.google.com') ||
    url.hostname.includes('googleusercontent.com') ||
    url.hostname.includes('pitc.com.pk')
  ) {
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

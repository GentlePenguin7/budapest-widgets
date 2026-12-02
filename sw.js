// Offline support.
// - App files: network first (so updates show up), cache as fallback.
// - Fonts and map tiles you've already looked at: cache first, kept for offline.
// Bump VERSION whenever you deploy changes to the app files.

const VERSION = 'v3.5.1';
const APP = `bbd-app-${VERSION}`;
const RUNTIME = 'bbd-runtime';
const MAX_RUNTIME = 600; // tiles + font files

const SHELL = [
  './',
  './index.html',
  './css/app.css',
  './js/app.js',
  './js/store.js',
  './js/places.js',
  './js/map.js',
  './js/util.js',
  './js/hours.js',
  './js/weather.js',
  './js/share.js',
  './js/phrases.js',
  './js/guide.js',
  './js/skyline.js',
  './js/fx.js',
  './vendor/leaflet/leaflet.js',
  './vendor/leaflet/leaflet.css',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/szisi-seal-64.png',
  './icons/szisi-seal-192.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(APP).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => (k.startsWith('bbd-app-') && k !== APP) || k.startsWith('budapest-app-'))
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function trim(cache) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - MAX_RUNTIME; i++) await cache.delete(keys[i]);
}

async function cacheFirst(request) {
  const cache = await caches.open(RUNTIME);
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok || res.type === 'opaque') cache.put(request, res.clone()).then(() => trim(cache));
  return res;
}

async function networkFirst(request) {
  const cache = await caches.open(APP);
  try {
    const res = await fetch(request);
    if (res.ok) cache.put(request, res.clone());
    return res;
  } catch {
    const hit = await cache.match(request, { ignoreSearch: true });
    if (hit) return hit;
    if (request.mode === 'navigate') return cache.match('./index.html');
    return Response.error();
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    event.respondWith(networkFirst(req));
  } else if (
    url.hostname === 'tile.openstreetmap.org' ||
    url.hostname === 'fonts.gstatic.com' ||
    url.hostname === 'fonts.googleapis.com'
  ) {
    event.respondWith(cacheFirst(req));
  }
  // Everything else (Google Maps links, Reddit, venue sites) goes straight to the network.
});

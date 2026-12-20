// Workout Log service worker: keeps the app working offline. It caches only the app's own files; your entries live in the browser's storage, never here.
// Other apps share this address, so it only ever touches caches whose names start with its own prefix.
const PREFIX = 'workout-log-', CACHE = PREFIX + 'v1';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // network first, so updates arrive; fall back to the cached copy offline
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); } return r; })
    .catch(() => caches.open(CACHE).then(c => c.match(e.request).then(r => r || (e.request.mode === 'navigate' ? c.match('./index.html') : Response.error())))));
});

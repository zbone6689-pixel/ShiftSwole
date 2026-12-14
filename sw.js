// Offline support. Bump CACHE when you want phones to drop old files immediately.
// Strategy: serve from cache instantly, refresh the cache in the background,
// so a push to GitHub shows up the next time you open the app (or the time after).
const CACHE = 'shiftswole-v8-32';
const FILES = [
  './', 'index.html', 'style.css', 'app.js', 'schedule-data.js', 'schedule-engine.js', 'slots-engine.js', 'phase-engine.js',
  'exercise-database.js', 'equipment-profiles.js', 'coach-engine.js', 'nutrition-engine.js', 'animations.js', 'coach-voice.js', 'bike-engine.js',
  'manifest.webmanifest', 'logo-128.png', 'icon-192.png', 'icon-512.png', 'icon-180.png'
];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => fetch(new Request(f, { cache: 'reload' })).then(r => { if (!r.ok) throw new Error(f); return c.put(f, r); })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(cache => cache.match(req, { ignoreSearch: true }).then(hit => {
    const net = fetch(new Request(req, { cache: 'no-cache' })).then(res => { if (res && res.ok) cache.put(req, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  })));
});

const CACHE = 'tennis-quiz';
const FILES = ['./', 'icon.png', 'manifest.webmanifest'];
const fresh = url => new Request(url, {cache: 'no-cache'});

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(fresh))));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const url = e.request.mode === 'navigate' ? './' : e.request.url;
  const update = caches.open(CACHE).then(async c => {
    const r = await fetch(fresh(url));
    if (r.ok) await c.put(url, r.clone());
    return r;
  });
  e.waitUntil(update.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(url)).then(r => r || update));
});

// Offline support: the page itself is fetched fresh whenever there's signal (network-first),
// and falls back to the saved copy offline. Icons, rooms.js and module content are cache-first, so raise V whenever one of them changes,
// and the ?v= on the script tags in index.html with it, so a new page never runs with old saved scripts.
const N = 21, V = `margins-v${N}`;
const FILES = ['./', './index.html', `./rooms.js?v=${N}`, './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png',
  ...[1, 2, 3, 4, 5, 6].map(n => `./content/sma-${n}.js?v=${N}`)];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const save = res => { if (res.ok) { const copy = res.clone(); caches.open(V).then(c => c.put(r, copy)); } return res; };
  if (r.mode === 'navigate' || r.destination === 'document') {
    e.respondWith(fetch(r, { cache: 'no-store' }).then(save).catch(() => caches.match(r).then(hit => hit || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(save)));
});

// Daily study nudge: the GitHub Action sends a push; show it, and open the app when tapped.
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Margins', {
    body: d.body || 'Time for a few minutes of study.',
    icon: 'icon-192.png', badge: 'icon-192.png', tag: 'study',
    data: { url: d.url || './#daily' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './#daily', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) if ('focus' in c) { c.navigate(url).catch(() => {}); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});

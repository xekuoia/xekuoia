/* xekuoia: keeps one copy of the app so it opens without internet. With internet, the newest version always comes first. */
const CACHE = 'xekuoia-app-1', PAGE = './index.html';
const FILES = [PAGE, './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('xekuoia-app-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url), scope = new URL('./', self.location);
  if (e.request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const name = url.pathname.slice(scope.pathname.length) || 'index.html';
  if (!FILES.includes('./' + name)) return;
  const key = './' + name, net = fetch(e.request), copied = net.then(r => r.clone());
  e.waitUntil(copied.then(async copy => { if (copy.ok) { await (await caches.open(CACHE)).put(key, copy); } }).catch(() => {}));
  e.respondWith((async () => {
    const saved = await (await caches.open(CACHE)).match(key);
    if (!saved) return net;
    /* a venue with bad wifi must not hold the app: after 4 seconds the saved copy opens */
    return Promise.race([net, new Promise(ok => setTimeout(() => ok(saved), 4000))]).catch(() => saved);
  })());
});

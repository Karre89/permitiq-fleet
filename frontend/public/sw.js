// Retired service worker (Dec 2026).
//
// The previous worker served every same-origin GET cache-first under a
// cache name that never changed, so returning visitors kept getting old
// pages (old homepage design) and old dashboard HTML pointing at script
// chunks that newer deployments no longer serve (dashboard crash).
//
// Browsers re-fetch this file from the network when checking for worker
// updates, even while the old worker controls the page. This version
// replaces the old one, deletes every cache it made, unregisters itself
// and reloads open tabs so they load straight from the network.
// It has no fetch handler, so it never serves anything from a cache.

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.map((name) => caches.delete(name)));
      await self.registration.unregister();
      const clients = await self.clients.matchAll({ type: 'window' });
      for (const client of clients) {
        client.navigate(client.url);
      }
    })()
  );
});

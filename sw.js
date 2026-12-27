// Arcade on lataushubi. Jätä samalla palvelimella olevien pelien välimuistit rauhaan.
self.addEventListener("install", event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const oldCaches = (await caches.keys()).filter(key => /^arcade-v\d+$/.test(key));
    await Promise.all(oldCaches.map(key => caches.delete(key)));
    await self.clients.claim();

    // Päivitä vanhasta offline-versiosta avatut ikkunat kerran.
    if (oldCaches.length) {
      const windows = await self.clients.matchAll({ type: "window" });
      await Promise.allSettled(windows.map(client => client.navigate(client.url)));
    }
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method === "GET" && request.url.startsWith(self.registration.scope)) {
    event.respondWith(fetch(request, { cache: "no-store" }));
  }
});

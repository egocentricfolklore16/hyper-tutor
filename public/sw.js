// The app used to live at this address and saved itself in visitors' browsers. This removes that copy, so they see the landing page.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('hyper-tutor-shell-')) await caches.delete(key);
    await self.registration.unregister();
  })());
});

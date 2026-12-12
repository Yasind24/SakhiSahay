// Vite supplies a release-specific cache name and all app chunks, including lazy routes.
const CACHE = "__CACHE__";
const FILES = [
  "/",
  "/manifest.webmanifest",
  "/favicon-32.png?v=3",
  "/icon-192.png?v=3",
  "/favicon-512.png?v=3",
  "/favicon.svg?v=3",
  ...__ASSETS__,
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith("sakhi-sahay-") && name !== CACHE)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  const key = request.mode === "navigate" ? "/" : url.pathname + url.search;
  if (!FILES.includes(key)) return;
  // Serve HTML and hashed assets from the same release. Never cache search URLs.
  event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(key)) || fetch(request)));
});

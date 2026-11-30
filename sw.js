// T1D service worker: lets the site install as an app and open offline.
// Always tries the network first, so updates show up straight away. Only this site's own files are cached;
// GitHub / Claude requests (your data and keys) are never cached.
const CACHE = "t1d-v2";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./app-icon-192.png", "./app-icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;   // never touch GitHub / Claude calls
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});

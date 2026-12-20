const CACHE_NAME = "bs-corex-v1";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(clients.claim());
});

self.addEventListener("fetch", (event) => {
  // Abhi ke liye network se hi data aayega.
  // Baad me offline cache bhi add karenge.
});
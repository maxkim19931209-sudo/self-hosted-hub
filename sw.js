/* Self-Hosted Hub Service Worker：静态站点离线缓存（含主题集群内页） */
var VERSION = "hub-v26";
var CORE = [
  "./",
  "./index.html",
  "./styles.css?v=26",
  "./app.js?v=20",
  "./motion.js?v=1",
  "./analytics.js?v=23",
  "./guide.js?v=20",
  "./manifest.webmanifest",
  "./assets/bg-desktop-night.webp",
  "./assets/bg-desktop-day.webp",
  "./assets/bg-mobile-night.webp",
  "./assets/bg-mobile-day.webp",
  "./hero-pixel.png",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./slide-1.png",
  "./slide-2.png",
  "./slide-3.png",
  "./slide-4.png",
  "./slide-5.png",
  "./slide-6.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(VERSION).then(function (c) {
      return c.addAll(CORE);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) { return hit || caches.match("./index.html"); });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(function (hit) {
      return hit || fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put(req, copy); });
        return res;
      });
    })
  );
});

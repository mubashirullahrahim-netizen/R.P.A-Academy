/* RPA Academy service worker.
   Publish this file at the site root as /R.P.A-Academy/sw.js so its scope
   covers the whole site. All cache paths are absolute under /R.P.A-Academy/
   so they never resolve to the github.io root.
   Bump CACHE_NAME whenever the site content changes. */
var CACHE_NAME = "rpa-academy-v9";
var APP_SHELL = [
  "/R.P.A-Academy/",
  "/R.P.A-Academy/index.html",
  "/R.P.A-Academy/assets/manifest.webmanifest",
  "/R.P.A-Academy/assets/teacher-show.jpg",
  "/R.P.A-Academy/assets/teacher-formal.jpg",
  "/R.P.A-Academy/assets/academy-bg-poster.jpg",
  "/R.P.A-Academy/icon-192.png",
  "/R.P.A-Academy/icon-512.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return Promise.all(APP_SHELL.map(function (url) {
        return cache.add(url).catch(function () {});
      }));
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        return key === CACHE_NAME ? null : caches.delete(key);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  if (event.request.url.indexOf(".mp4") !== -1) return; // background video: stream, never cache
  event.respondWith(
    fetch(event.request).then(function (response) {
      if (response && response.ok) {
        var copy = response.clone();
        caches.open(CACHE_NAME).then(function (cache) {
          cache.put(event.request, copy);
        });
      }
      return response;
    }).catch(function () {
      return caches.match(event.request).then(function (cached) {
        return cached || caches.match("/R.P.A-Academy/index.html");
      });
    })
  );
});

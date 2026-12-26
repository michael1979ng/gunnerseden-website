/* Gunners Den service worker.
   One worker per scope, so this file keeps OneSignal push AND adds offline caching.
   Line 1 must stay: it is what delivers push notifications. */
importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js');

var GD_VERSION = 'gd-v1';
var PAGES = GD_VERSION + '-pages';
var STATIC = GD_VERSION + '-static';
var IMGS = GD_VERSION + '-img';
var OFFLINE_URL = '/offline.html';
var PRECACHE = [OFFLINE_URL, '/icons/icon-192.png', '/logo.jpg'];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(STATIC).then(function (c) {
      return Promise.all(PRECACHE.map(function (u) { return c.add(u).catch(function () {}); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        return k.indexOf('gd-') === 0 && k.indexOf(GD_VERSION) !== 0;
      }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

function trim(name, max) {
  return caches.open(name).then(function (c) {
    return c.keys().then(function (keys) {
      if (keys.length <= max) return;
      return Promise.all(keys.slice(0, keys.length - max).map(function (k) { return c.delete(k); }));
    });
  }).catch(function () {});
}

function withTimeout(p, ms) {
  return new Promise(function (resolve, reject) {
    var t = setTimeout(function () { reject(new Error('timeout')); }, ms);
    p.then(function (v) { clearTimeout(t); resolve(v); }, function (err) { clearTimeout(t); reject(err); });
  });
}

/* Pages: network first (so news is always fresh), cache as the offline fallback. */
function pageKey(req) {
  var u = new URL(req.url);
  if (u.pathname === '/' && !u.searchParams.has('article')) return new Request('/');
  return req;
}
function pages(req) {
  var key = pageKey(req);
  return caches.open(PAGES).then(function (cache) {
    return withTimeout(fetch(req), 7000).then(function (res) {
      if (res && res.ok && res.type === 'basic') {
        cache.put(key, res.clone());
        trim(PAGES, 25);
      }
      return res;
    }).catch(function () {
      return cache.match(key).then(function (hit) {
        return hit || caches.match(OFFLINE_URL) || Response.error();
      });
    });
  });
}

/* Site files and fonts: serve the cached copy at once, refresh it in the background. */
function swr(req, name) {
  return caches.open(name).then(function (cache) {
    return cache.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
        return res;
      }).catch(function () { return null; });
      return hit || net.then(function (r) { return r || Response.error(); });
    });
  });
}

/* Article photos from other sites: cache them only when the host allows it,
   so we never store large opaque copies. */
function images(req) {
  return caches.open(IMGS).then(function (cache) {
    return cache.match(req.url).then(function (hit) {
      if (hit) return hit;
      return fetch(new Request(req.url, { mode: 'cors', credentials: 'omit' })).then(function (res) {
        if (res && res.ok) { cache.put(req.url, res.clone()); trim(IMGS, 80); return res; }
        return fetch(req);
      }).catch(function () { return fetch(req); });
    });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  var url = new URL(req.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  if (url.origin === self.location.origin) {
    if (url.pathname.indexOf('/admin') === 0 || url.pathname.indexOf('/OneSignal') === 0) return;
    if (req.mode === 'navigate') { e.respondWith(pages(req)); return; }
    if (/\.(?:js|css|png|jpe?g|webp|avif|gif|svg|ico|woff2?|webmanifest)$/i.test(url.pathname)) {
      e.respondWith(swr(req, STATIC));
    }
    return;
  }
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(swr(req, STATIC));
    return;
  }
  if (req.destination === 'image') { e.respondWith(images(req)); }
});

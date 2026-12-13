/* Southern Canada Gospel: offline support.
   Live first: every request goes to the live site. If the live site hasn't answered
   within 5 seconds (or there is no connection), the saved copy is shown instead,
   and the live copy still replaces it in the background when it arrives.
   Built and maintained by From Gravel Hill Enterprises, https://fromgravelhill.ca/
   To make every visitor refresh their saved copies, raise VERSION (v1 -> v2). */
const VERSION = "v7";
const CACHE = "scg-" + VERSION;
const TIMEOUT_MS = 5000; // wait before using the saved copy (5000 = 5 seconds)

const PRECACHE = [
  "/", "/gospel/", "/verses/", "/videos/", "/contact/", "/privacy/",
  "/offline.html", "/v/john-3-16/", "/v/matthew-11-28/", "/v/mark-8-36/", "/v/romans-3-23/", "/v/isaiah-53-6/",
  "/v/ephesians-2-8-9/", "/v/hebrews-9-27/", "/v/2-corinthians-6-2/", "/v/john-8-12/", "/v/romans-10-13/",
  "/assets/css/site.css", "/assets/js/share.js", "/assets/js/analytics.js", "/assets/js/offline.js", "/assets/js/install.js", "/assets/js/video.js",
  "/assets/icons/favicon.svg", "/assets/icons/icon-192.png", "/manifest.webmanifest",
  "/assets/img/home-900.webp", "/assets/img/gospel-900.webp", "/assets/img/verses-900.webp", "/assets/img/contact-900.webp",
  "/assets/img/videos-900.webp", "/assets/img/niagara-falls-900.webp", "/assets/img/highway-401-900.webp", "/assets/img/bay-street-900.webp",
  "/assets/img/bruce-peninsula-900.webp", "/assets/img/sheep-farm-900.webp", "/assets/img/algonquin-autumn-900.webp", "/assets/img/lake-ontario-twilight-900.webp",
  "/assets/img/peace-tower-900.webp", "/assets/img/lighthouse-900.webp", "/assets/img/prairie-elevator-900.webp",
  "/assets/fonts/literata-latin-opsz-normal.woff2", "/assets/fonts/literata-latin-opsz-italic.woff2",
  "/assets/fonts/barlow-semi-condensed-latin-500-normal.woff2", "/assets/fonts/barlow-semi-condensed-latin-600-normal.woff2", "/assets/fonts/barlow-semi-condensed-latin-700-normal.woff2"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.allSettled(PRECACHE.map(u => c.add(new Request(u, { cache: "reload" })))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith("scg-") && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;            // Google Analytics etc.
  event.respondWith(liveFirst(event, req));
});

async function liveFirst(event, req) {
  const cache = await caches.open(CACHE);
  const key = req.mode === "navigate" ? new URL(req.url).pathname : req;   // "/?source=app" uses the "/" copy

  const network = fetch(req, { cache: req.mode === "navigate" ? "no-cache" : "default" }).then(res => {
    if (res && res.ok && res.type === "basic") cache.put(key, res.clone());
    return res;
  });
  event.waitUntil(network.catch(() => {}));

  const saved = () => cache.match(key, { ignoreSearch: req.mode === "navigate" });
  const timeout = new Promise(resolve => setTimeout(resolve, TIMEOUT_MS, "timeout"));

  try {
    const first = await Promise.race([network, timeout]);
    if (first !== "timeout") return first;
    const copy = await saved();
    return copy || await network;
  } catch (err) {
    const copy = await saved();
    if (copy) return copy;
    if (req.mode === "navigate") return (await cache.match("/offline.html")) || Response.error();
    return Response.error();
  }
}

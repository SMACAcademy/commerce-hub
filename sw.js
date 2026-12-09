/* Study Hub service worker — makes opened pages, PDFs and labs work offline.
   App files and pages: network first (always the newest when online), cached copy when offline.
   PDFs and other files: cached copy first (instant), refreshed in the background when online.
   Bump VERSION when the app shell changes. */
const VERSION = 'hub-v4';   // v4: site/community.js (star, share, report a mistake)
//                          v3: site/labnav.js (Study Hub links on the labs)
//                          v2: drop caches that may hold responses from a second server sharing the port
const SHELL = ['./', 'index.html', 'site/app.css', 'site/app.js', 'site/catalog.json', 'site/view.html', 'site/viewer.js', 'site/read.css', 'site/reader.js', 'site/labnav.js', 'site/community.js',
  'site/vendor/pdfjs/pdf.min.js', 'site/vendor/pdfjs/pdf.worker.min.js', 'site/manifest.webmanifest', 'site/icons/icon.svg', 'site/icons/icon-192.png'];
const NO_CACHE = /\/(login|logout|api\/)/;

const good = r => r && r.ok && !r.redirected && r.type !== 'opaqueredirect';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(SHELL.map(u => fetch(u, {cache: 'no-cache'}).then(r => good(r) && c.put(u, r)).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('hub-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

async function networkFirst(req) {
  const c = await caches.open(VERSION);
  try {
    const r = await fetch(req);
    if (good(r)) c.put(req, r.clone());
    return r;
  } catch (e) {
    const hit = await c.match(req, {ignoreSearch: req.mode === 'navigate' || /view\.html$/.test(new URL(req.url).pathname)});
    if (hit) return hit;
    if (req.mode === 'navigate') return (await c.match('index.html')) || Response.error();
    throw e;
  }
}
async function cacheFirst(req, ev) {
  const c = await caches.open(VERSION), hit = await c.match(req);
  const refresh = fetch(req).then(r => { if (good(r)) c.put(req, r.clone()); return r; });
  if (hit) { ev.waitUntil(refresh.catch(() => {})); return hit; }
  return refresh;
}
self.addEventListener('fetch', e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin || NO_CACHE.test(u.pathname)) return;
  const isDoc = req.mode === 'navigate' || /\.(html|js|css|json|webmanifest)$/.test(u.pathname) || u.pathname.endsWith('/');
  e.respondWith(isDoc ? networkFirst(req) : cacheFirst(req, e));
});

/* "Save for offline": the page sends a list of URLs; reply with progress on the given port */
self.addEventListener('message', e => {
  if (!e.data || e.data.type !== 'cache') return;
  const port = e.ports[0], urls = e.data.urls || [];
  e.waitUntil((async () => {
    const c = await caches.open(VERSION); let done = 0, failed = 0;
    for (const u of urls) {
      try { const r = await fetch(u, {cache: 'no-cache'}); if (good(r)) await c.put(u, r); else failed++; } catch (err) { failed++; }
      done++; if (port) port.postMessage({type: 'progress', done, total: urls.length});
    }
    if (port) port.postMessage({type: 'done', total: urls.length, failed});
  })());
});

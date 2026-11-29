// Keeps the timer working with no network after the first visit. Network first, always checked with the
// server. The offline copy is taken whole, once per release, and matched with its ?v=, so releases never mix.
// Bump CACHE and every ?v= (here, index.html and app.js) together.
const CACHE = 'quiet-timer-v1';
const FILES = ['./', 'index.html', 'styles.css?v=1', 'app.js?v=1', 'clock.js?v=1', 'pictures.js?v=1', 'sound.js?v=1', 'icon.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest', 'pages.css', 'guide.html', 'privacy.html'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('quiet-timer-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const saved = async () => (await caches.match(e.request)) || (e.request.mode === 'navigate'
    ? (await caches.match(url.pathname)) || caches.match('index.html') : undefined);
  e.respondWith((async () => {
    const slow = new AbortController(), timer = setTimeout(() => slow.abort(), 4000);
    try {
      const res = await fetch(url, { cache: 'no-cache', signal: slow.signal });
      if (res.redirected) return await fetch(e.request);
      return res.ok ? res : (res.status >= 500 && await saved()) || res;
    } catch { return (await saved()) || Response.error(); } finally { clearTimeout(timer); }
  })());
});

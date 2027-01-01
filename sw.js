// https で公開したときのオフライン対応。通信できれば最新版、できなければ保存分を使う。
const CACHE = 'sansuu-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (/\.(mp3|mp4)$/.test(new URL(e.request.url).pathname)) return; // Safari の Range 要求はブラウザに任せる
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then((k) => k.put(e.request, c)); } return r; }).catch(() => caches.match(e.request)));
});

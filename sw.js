// https で公開したときのオフライン対応。通信できれば最新版、できなければ保存分を使う。
// GitHub Pages は「10分は保存分でよい」と返すので、no-cache で毎回サーバーに確かめ、更新をすぐ反映する（変わっていなければ中身は送られない）。
const CACHE = 'sansuu-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (/\.(mp3|mp4)$/.test(new URL(e.request.url).pathname)) return; // Safari の Range 要求はブラウザに任せる
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then((k) => k.put(e.request, c)); } return r; }).catch(() => caches.match(e.request)));
});

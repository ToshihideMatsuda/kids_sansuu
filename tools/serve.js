// 家の中の iPad から開くための小さな配信サーバー。  node tools/serve.js [ポート]
// Safari の音声再生に必要な Range リクエストに対応。公開するのはアプリのファイルだけ。
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.join(__dirname, '..'), PORT = +process.argv[2] || 8080;
const OPEN = /^\/(index\.html|manifest\.webmanifest|sw\.js|(js|css|audio|icons|video)\/[\w./-]+)$/;
const TYPE = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', png: 'image/png', mp3: 'audio/mpeg', mp4: 'video/mp4', webmanifest: 'application/manifest+json' };
http.createServer((req, res) => {
  let p; try { p = decodeURIComponent(req.url.split('?')[0]); } catch { p = ''; }
  if (p === '/') p = '/index.html';
  const file = path.join(ROOT, p);
  if (!OPEN.test(p) || p.includes('..') || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); return res.end(); }
  const size = fs.statSync(file).size, head = { 'Content-Type': TYPE[p.split('.').pop()] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' };
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  let a = 0, b = size - 1, code = 200;
  if (m && (m[1] || m[2])) {
    if (m[1]) { a = +m[1]; if (m[2]) b = Math.min(b, +m[2]); } else a = Math.max(0, size - +m[2]);
    if (a > b) { res.writeHead(416, { 'Content-Range': `bytes */${size}` }); return res.end(); }
    code = 206; head['Content-Range'] = `bytes ${a}-${b}/${size}`;
  }
  res.writeHead(code, { ...head, 'Content-Length': b - a + 1 });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(file, { start: a, end: b }).on('error', () => res.destroy()).pipe(res);
}).listen(PORT, () => {
  console.log(`この Mac: http://localhost:${PORT}/`);
  for (const n of Object.values(os.networkInterfaces()).flat()) if (n.family === 'IPv4' && !n.internal) console.log(`iPad（同じ Wi-Fi）: http://${n.address}:${PORT}/`);
});

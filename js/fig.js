/* 4〜6年生の問題で使う道具。答えの作り方（N F P C）と、線や図形やグラフの図（どれも {type:'fig'} を返す）。 */
(function (root) {
  const { words, fr } = root.GEN;
  const c = (x) => +x.toFixed(6);                                                  // 小数の計算で出る 0.30000000000000004 を直す
  const gcd = (a, b) => (b ? gcd(b, a % b) : a), lcm = (a, b) => a * b / gcd(a, b);
  const N = (x, u = '') => ({ choices: [c(x) + u, c(x + 1) + u], answer: 0 });     // 数を打ちこむ
  const F = (n, d) => ({ choices: [fr(n, d), fr(n + 1, d)], answer: 0 });          // 分数を打ちこむ
  const R = (n, d) => { const g = gcd(n, d); return F(n / g, d / g); };            // 約分した分数（約分していなくても正解になる）
  const P = (s) => ({ choices: [s, '—'], answer: 0 });                             // 「3あまり 2」のように2つの数を打ちこむ
  const C = (ans, wrong, o) => ({ ...words(ans, wrong, o), pick: true });          // 見えている中から選ぶ
  const mix = (w, n, d) => `${w}${fr(n, d)}`;                                      // 帯分数

  const INK = '#26315a', RED = '#e8505b', GREEN = '#2c9a72', COLOR = ['#7cc9ff', '#ff9d8a', '#ffd76a', '#8fe0bf', '#cdb8ff', '#ffc1dd'];
  const r1 = (x) => Math.round(x * 10) / 10, range = (n) => Array.from({ length: n }, (_, i) => i);
  const at = (x, y, r, deg) => [x + r * Math.cos(deg * Math.PI / 180), y - r * Math.sin(deg * Math.PI / 180)]; // 右が0°、左まわり
  const fig = (w, h, ...e) => ({ type: 'fig', w, h, s: e.flat(9).join('') });
  const poly = (p, fill = '#dff1ff', dash) => `<polygon points="${p.map((a) => a.map(r1).join()).join(' ')}" fill="${fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"${dash ? ' stroke-dasharray="5 5"' : ''}/>`;
  const line = (a, b, color = INK, w = 2.5, dash) => `<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"${dash ? ' stroke-dasharray="5 5"' : ''}/>`;
  const text = (x, y, s, size = 17, anchor = 'middle') => `<text x="${r1(x)}" y="${r1(y + size * 0.36)}" font-size="${size}" font-weight="700" text-anchor="${anchor}" fill="${String(s).includes('?') ? RED : INK}" stroke="#fff8e8" stroke-width="4" paint-order="stroke">${s}</text>`;
  const arc = (x, y, r, a, b, color = RED) => { const p = at(x, y, r, a).map(r1), q = at(x, y, r, b).map(r1); return `<path d="M${p.join(' ')}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 0 ${q.join(' ')}" fill="none" stroke="${color}" stroke-width="2.5"/>`; };
  const fit = (pts, w, h, m) => { // 図形を w×h の中いっぱいに置く
    const X = pts.map((p) => p[0]), Y = pts.map((p) => p[1]), x0 = Math.min(...X), y0 = Math.min(...Y), dx = Math.max(...X) - x0, dy = Math.max(...Y) - y0, k = Math.min((w - 2 * m) / dx, (h - 2 * m) / dy);
    return (p) => [(w - dx * k) / 2 + (p[0] - x0) * k, (h - dy * k) / 2 + (p[1] - y0) * k];
  };
  // 多角形。ang: 角に書く字、side: 辺（i番目とi+1番目の点の間）に書く字、mark: 直角の印、more: 足す線
  const shape = (pts, { ang = [], side = [], fill, w = 320, h = 200, m = 34, more } = {}) => {
    const f = fit(pts, w, h, m), p = pts.map(f), cx = p.reduce((a, q) => a + q[0], 0) / p.length, cy = p.reduce((a, q) => a + q[1], 0) / p.length;
    const to = (q, d) => { const l = Math.hypot(cx - q[0], cy - q[1]) || 1; return [q[0] + (cx - q[0]) / l * d, q[1] + (cy - q[1]) / l * d]; };
    return fig(w, h, poly(p, fill), more ? more(f, p) : '', ang.map((s, i) => (s ? text(...to(p[i], 32), s, 15) : '')), side.map((s, i) => { if (!s) return ''; const a = p[i], b = p[(i + 1) % p.length], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; let nx = b[1] - a[1], ny = a[0] - b[0]; const l = Math.hypot(nx, ny) || 1; if (nx * (cx - x) + ny * (cy - y) > 0) { nx = -nx; ny = -ny; } return text(x + nx / l * 15, y + ny / l * 15, s, 16, nx / l > 0.5 ? 'start' : nx / l < -0.5 ? 'end' : 'middle'); }));
  };
  const triA = (A, B, o = {}) => { const t = Math.PI / 180, C0 = 180 - A - B, k = Math.sin(C0 * t); return shape([[Math.sin(B * t) * 0 + Math.cos(A * t) * Math.sin(B * t) / k, -Math.sin(A * t) * Math.sin(B * t) / k], [0, 0], [1, 0]], o); }; // 点の順: 上、左下（角A）、右下（角B）
  const rect = (a, b, la, lb, o = {}) => shape([[0, 0], [b, 0], [b, a], [0, a]], { side: ['', '', lb, la], m: 46, ...o }); // a: たて、b: よこ
  const Lshape = (a, b, x, y, u) => { // たてa よこb から、右上の たてx よこy を切り取った形
    const o = shape([[0, 0], [b - y, 0], [b - y, x], [b, x], [b, a], [0, a]], { m: 46, more: (f) => { const t = (p, s, dx, dy, an) => { const q = f(p); return text(q[0] + dx, q[1] + dy, s, 16, an); }; return [t([0, a / 2], a + u, -8, 0, 'end'), t([b / 2, a], b + u, 0, 16), line(f([b - y, 0]), f([b, 0]), '#8fa0d8', 2, 1), line(f([b, 0]), f([b, x]), '#8fa0d8', 2, 1), t([b, x / 2], x + u, 8, 0, 'start'), t([b - y / 2, 0], y + u, 0, -14)]; } }); return o;
  };
  const para = (b, h, lb, lh, k = 0.5) => shape([[h * k, 0], [b + h * k, 0], [b, h], [0, h]], { side: ['', '', lb], m: 36, more: (f) => [line(f([h * k, 0]), f([h * k, h]), RED, 2.5, 1), text(f([h * k, 0])[0] + 8, f([0, h / 2])[1], lh, 16, 'start')] });
  const triH = (b, h, lb, lh, k = 0.35) => shape([[b * k, 0], [b, h], [0, h]], { side: ['', lb], m: 36, more: (f) => [line(f([b * k, 0]), f([b * k, h]), RED, 2.5, 1), text(f([b * k, 0])[0] + 8, f([0, h * 0.62])[1], lh, 16, 'start')] });
  const trap = (a, b, h, la, lb, lh) => { const x = (b - a) * 0.4; return shape([[x, 0], [x + a, 0], [b, h], [0, h]], { side: [la, '', lb], m: 36, more: (f) => [line(f([x, 0]), f([x, h]), RED, 2.5, 1), text(f([x, 0])[0] + 8, f([0, h / 2])[1], lh, 16, 'start')] }); };
  const rhomb = (p, q, lp, lq) => shape([[p / 2, 0], [p, q / 2], [p / 2, q], [0, q / 2]], { m: 22, more: (f) => [line(f([0, q / 2]), f([p, q / 2]), RED, 2.5, 1), line(f([p / 2, 0]), f([p / 2, q]), RED, 2.5, 1), text(...f([p * 0.25, q / 2]), lp, 15), text(f([p / 2, 0])[0] + 6, f([0, q * 0.27])[1], lq, 15, 'start')] });

  /* 左と、その k倍の 右の三角形。s: 左・下・右の辺の長さ（本当の比でかく）。flip: 右をうらがえす */
  const twoTri = (s, k, V, flip) => {
    const [l, b, r] = s, px = (l * l + b * b - r * r) / (2 * b), py = Math.sqrt(l * l - px * px), u = Math.min(250 / ((1 + k) * b), 128 / (k * py)), base = 158;
    const P = (x0, m, f) => [[f ? b - px : px, py], f ? [b, 0] : [0, 0], f ? [0, 0] : [b, 0]].map(([x, y]) => [x0 + x * m, base - y * m]);
    const a = P(62, u), q = P(62 + b * u + 76, u * k, flip), mid = (i, j) => [(a[i][0] + a[j][0]) / 2, (a[i][1] + a[j][1]) / 2], name = (p, w) => [text(p[0][0], p[0][1] - 13, w[0], 15), [1, 2].map((i) => text(p[i][0], p[i][1] + 14, w[i], 15))];
    return fig(450, 190, poly(a), poly(q), name(a, V[0]), name(q, V[1]), text(mid(0, 1)[0] - 9, mid(0, 1)[1] - 2, l + 'cm', 14, 'end'), text(mid(1, 2)[0], base + 24, b + 'cm', 14), text(mid(0, 2)[0] + 9, mid(0, 2)[1] - 2, r + 'cm', 14, 'start'));
  };
  const sides = (lo, hi) => root.GEN.until(() => root.GEN.some(range(hi - lo + 1).map((i) => lo + i), 3), ([l, b, r]) => { const x = (l * l + b * b - r * r) / (2 * b); return x > b * 0.15 && x < b * 0.85 && l * l - x * x > b * b * 0.2; });

  /* 角 */
  const prot = (deg) => fig(320, 190, `<path d="M20 160A140 140 0 0 1 300 160z" fill="#e7f7ff" stroke="#6f9fd0" stroke-width="2"/>`, range(37).map((i) => line(at(160, 160, 140, i * 5), at(160, 160, i % 6 === 0 ? 120 : i % 2 ? 133 : 127, i * 5), '#5b6a94', i % 2 ? 1 : 1.8)), range(7).map((i) => { const q = at(160, 160, 106, i * 30); return text(q[0], q[1] - (i % 6 ? 0 : 11), i * 30, 13); }), line([160, 160], at(160, 160, 150, 0), RED, 4), line([160, 160], at(160, 160, 150, deg), RED, 4), arc(160, 160, 34, 0, deg));
  const reflex = (a, inner, outer) => fig(300, 200, line([140, 110], at(140, 110, 125, 0)), line([140, 110], at(140, 110, a > 60 && a < 120 ? 95 : 120, a)), arc(140, 110, 30, 0, a, GREEN), arc(140, 110, 22, a, 360), text(...at(140, 110, 56, a / 2), inner, 16), text(...at(140, 110, 50, a / 2 + 180), outer, 20));
  const straight = (list) => { let s = 0; return fig(320, 180, line([15, 150], [305, 150]), list.map(([deg, l], i) => { const a = s; s += deg; return [s < 180 ? line([160, 150], at(160, 150, 135, s)) : '', arc(160, 150, 30 + i * 7, a, s, l.includes('?') ? RED : GREEN), text(...at(160, 150, 74, a + deg / 2), l, 16)]; })); };
  const crossing = (a, where) => fig(300, 190, line([20, 95], [280, 95]), line(at(150, 95, 92, a), at(150, 95, 92, a + 180)), arc(150, 95, 26, 0, a, GREEN), where === 'op' ? arc(150, 95, 26, 180, 180 + a) : arc(150, 95, 20, a, 180), text(...at(150, 95, 54, a / 2), a + '°', 16), text(...at(150, 95, 48, where === 'op' ? 180 + a / 2 : a + (180 - a) / 2), '?', 20));
  const parallel = (a, where) => { const k = 1 / Math.tan(a * Math.PI / 180), X = (y) => 160 + (100 - y) * k, one = (y) => [line([20, y], [300, y])]; return fig(320, 200, one(55), one(145), line([X(8), 8], [X(192), 192]), arc(X(55), 55, 22, 0, a, GREEN), text(...at(X(55), 55, 46, a / 2), a + '°', 15), where === 'same' ? arc(X(145), 145, 22, 0, a) : arc(X(145), 145, 20, a, 180), text(...at(X(145), 145, 44, where === 'same' ? a / 2 : a + (180 - a) / 2), '?', 19)); };
  const lines4 = (list) => fig(360, 150, list.map(([deg, l], i) => [line(at(50 + i * 87, 65, 42, deg), at(50 + i * 87, 65, 42, deg + 180), i ? INK : RED, 4), text(50 + i * 87, 132, l, 20)]));

  /* グラフ */
  const lineg = (labels, sets, { base = 0, step = 1, unit = 'ど', x = 'じ', names = [] } = {}) => {
    const X = (i) => 52 + i * (290 / (labels.length - 1)), Y = (v) => 190 - (v - base) / step * 16;
    return fig(372, 232, range(11).map((i) => [line([44, 190 - i * 16], [350, 190 - i * 16], i % 5 ? '#d3dbf2' : '#8fa0d8', 1.3), i % 5 ? '' : text(38, 190 - i * 16, c(base + i * step), 13, 'end')]), text(4, 12, `（${unit}）`, 12, 'start'), labels.map((l, i) => [line([X(i), 30], [X(i), 190], '#d3dbf2', 1.3), text(X(i), 207, l, 14)]), text(358, 224, `（${x}）`, 12, 'end'), base ? `<path d="M36 184q4-5 8 0t8 0" fill="none" stroke="${RED}" stroke-width="2"/>` : '',
      sets.map((v, k) => [`<polyline points="${v.map((n, i) => r1(X(i)) + ',' + r1(Y(n))).join(' ')}" fill="none" stroke="${k ? '#2f6fde' : RED}" stroke-width="3"${k ? ' stroke-dasharray="7 4"' : ''}/>`, v.map((n, i) => `<circle cx="${r1(X(i))}" cy="${r1(Y(n))}" r="4.5" fill="${k ? '#2f6fde' : RED}"/>`), names[k] ? [line([96 + k * 132, 13], [126 + k * 132, 13], k ? '#2f6fde' : RED, 3, k), text(132 + k * 132, 13, names[k], 14, 'start')] : '']));
  };
  const band = (rows) => fig(380, 30 + rows.length * 74, rows.map(([t, list], k) => { let s = 0; const y = 8 + k * 74; return [t ? text(2, y + 20, t, 13, 'start') : '', list.map(([n, p], i) => { const x = (t ? 48 : 10) + s * (t ? 3.2 : 3.6), w = p * (t ? 3.2 : 3.6); s += p; return [`<rect x="${r1(x)}" y="${y}" width="${r1(w)}" height="44" fill="${COLOR[i]}" stroke="${INK}" stroke-width="1.5"/>`, text(x + w / 2, y + 15, n, Math.min(12, r1((w - 2) / n.length))), text(x + w / 2, y + 32, typeof p === 'number' && !list.hide?.includes(i) ? p + '%' : '?', 12)]; })]; }), text(190, 20 + rows.length * 74 - 4, '0%から 100%までの おびグラフ', 11));
  const pie = (list) => { let s = 0; return fig(300, 230, range(20).map((i) => line(at(150, 115, 106, i * 18), at(150, 115, i % 2 ? 101 : 111, i * 18), '#8fa0d8', 1.5)), list.map(([n, p], i) => { const a = 90 - s * 3.6, b = a - p * 3.6, q = at(150, 115, 100, a), z = at(150, 115, 100, b), m = at(150, 115, 64, (a + b) / 2); s += p; return [`<path d="M150 115L${q.map(r1).join(' ')}A100 100 0 ${p > 50 ? 1 : 0} 1 ${z.map(r1).join(' ')}z" fill="${COLOR[i]}" stroke="${INK}" stroke-width="1.5"/>`, text(m[0], m[1] - 8, n, 13), text(m[0], m[1] + 9, p + '%', 13)]; })); };
  const dots = (v, lo, hi, unit) => { const W = 330 / (hi - lo), n = {}, X = (x) => 20 + (x - lo) * W; return fig(370, 170, line([8, 130], [362, 130]), range(hi - lo + 1).map((i) => [line([X(lo + i), 126], [X(lo + i), 134]), text(X(lo + i), 146, lo + i, 13)]), text(366, 163, `（${unit}）`, 12, 'end'), [...v].sort((a, b) => a - b).map((x) => { n[x] = (n[x] || 0) + 1; return `<circle data-count cx="${r1(X(x))}" cy="${130 - n[x] * 20 + 6}" r="8.5" fill="${COLOR[1]}" stroke="${INK}" stroke-width="1.5"/>`; })); };
  const hist = (v, lo, w, unit) => { const M = Math.max(...v, 6), k = 145 / M, W = 290 / v.length; return fig(350, 222, range(M + 1).map((i) => [line([40, 180 - i * k], [330, 180 - i * k], '#d3dbf2', 1.2), i % 2 ? '' : text(34, 180 - i * k, i, 13, 'end')]), text(4, 14, '（にん）', 12, 'start'), v.map((n, i) => `<rect x="${r1(40 + i * W)}" y="${r1(180 - n * k)}" width="${r1(W)}" height="${r1(n * k)}" fill="#7cc9ff" stroke="${INK}" stroke-width="1.5"/>`), range(v.length + 1).map((i) => text(40 + i * W, 194, lo + i * w, 13)), text(346, 212, `（${unit}）`, 12, 'end')); };

  /* 立体 */
  const prism = (pts, labels = [], d = 46) => { // pts: 手前の面（320x200 の中の点）。奥へ d ずらす
    const q = pts.map(([x, y]) => [x + d, y - d * 0.6]); return fig(320, 200, poly(q, '#fff0c9'), pts.map((p, i) => poly([p, pts[(i + 1) % pts.length], q[(i + 1) % pts.length], q[i]], '#ffe4a8')), poly(pts, '#ffd98a'), labels.map(([x, y, s, an]) => text(x, y, s, 16, an)));
  };
  const cyl = (lr, lh) => fig(300, 210, `<path d="M70 50v110a75 24 0 0 0 150 0V50" fill="#a5ecd2" stroke="${INK}" stroke-width="2.5"/><ellipse cx="145" cy="50" rx="75" ry="24" fill="#dff8ee" stroke="${INK}" stroke-width="2.5"/>`, line([145, 50], [220, 50], RED, 3), text(182, 36, lr, 15), text(230, 106, lh, 16, 'start'));
  const cube = (labels = [...'アイウエオカキク'], faces) => { // 点: 上の面 ア(左奥)イ(左手前)ウ(右手前)エ(右奥)、下の面 オカキク
    const P = [[110, 30], [50, 72], [210, 72], [270, 30], [110, 130], [50, 172], [210, 172], [270, 130]], e = [[0, 1], [1, 2], [2, 3], [3, 0], [1, 5], [2, 6], [3, 7], [5, 6], [6, 7]], hid = [[0, 4], [4, 5], [4, 7]], off = [[-4, -14], [-16, 0], [14, 12], [16, -4], [14, -12], [-16, 4], [6, 16], [16, 6]];
    return fig(320, 205, faces === 'top' ? poly([P[0], P[1], P[2], P[3]], '#ffd76a') : '', hid.map(([a, b]) => line(P[a], P[b], '#8fa0d8', 2, 1)), e.map(([a, b]) => line(P[a], P[b])), P.map((p, i) => text(p[0] + off[i][0], p[1] + off[i][1], labels[i], 16)));
  };
  const net = (labels, row) => { // 十字の展開図。labels: たて4つ、左、右
    const S = 46, sq = (x, y, l) => [poly([[x, y], [x + S, y], [x + S, y + S], [x, y + S]], '#ffe4a8'), text(x + S / 2, y + S / 2, l, 20)]; return fig(230, 200, range(4).map((i) => sq(20 + i * S, 76, labels[i])), sq(20 + row[0] * S, 76 - S, labels[4]), sq(20 + row[1] * S, 76 + S, labels[5]));
  };
  const plane = (x, y, n = 6) => fig(260, 232, range(n + 1).map((i) => [line([30 + i * 34, 10], [30 + i * 34, 10 + n * 32], '#8fa0d8', 1.5), line([30, 10 + i * 32], [30 + n * 34, 10 + i * 32], '#8fa0d8', 1.5), text(30 + i * 34, 10 + n * 32 + 14, i, 13), i ? text(18, 10 + (n - i) * 32, i, 13) : '']), `<circle cx="${30 + x * 34}" cy="${10 + (n - y) * 32}" r="7" fill="${RED}"/>`);
  /* 円 */
  const round = (kind, l) => fig(260, 200, kind === 'half' ? `<path d="M30 140A100 100 0 0 1 230 140z" fill="#dff1ff" stroke="${INK}" stroke-width="2.5"/>` : kind === 'quarter' ? `<path d="M60 175V20A155 155 0 0 1 215 175z" fill="#dff1ff" stroke="${INK}" stroke-width="2.5"/>` : kind === 'ring' ? `<circle cx="130" cy="100" r="92" fill="#ffd98a" stroke="${INK}" stroke-width="2.5"/><circle cx="130" cy="100" r="46" fill="#fff8e8" stroke="${INK}" stroke-width="2.5"/>` : `<rect x="38" y="8" width="184" height="184" fill="#ffd98a" stroke="${INK}" stroke-width="2.5"/><circle cx="130" cy="100" r="92" fill="#fff8e8" stroke="${INK}" stroke-width="2.5"/>`,
    kind === 'half' ? text(130, 158, l, 17) : kind === 'quarter' ? text(137, 190, l, 16) : kind === 'ring' ? [line([130, 100], [176, 100], RED), text(153, 88, l[0], 14), line([130, 100], at(130, 100, 92, 250), RED), text(130, 168, l[1], 14)] : [line([38, 100], [222, 100], RED, 2.5, 1), text(130, 86, l, 17)]);
  const ngon = (n, label) => { const p = range(n).map((i) => at(130, 100, 90, 90 + i * 360 / n)); return fig(260, 200, `<circle cx="130" cy="100" r="90" fill="none" stroke="#8fa0d8" stroke-width="1.5"/>`, poly(p), label ? [line([130, 100], p[0], RED), line([130, 100], p[n - 1], RED), arc(130, 100, 20, 90 - 360 / n, 90), text(...at(130, 100, 44, 90 - 180 / n), label, 16)] : ''); };

  root.KIT = { c, gcd, lcm, N, F, R, P, C, mix, COLOR, INK, RED, range, at, fig, poly, line, text, arc, shape, triA, rect, Lshape, para, triH, trap, rhomb, prot, reflex, straight, crossing, parallel, lines4, lineg, band, pie, dots, hist, prism, cyl, cube, net, plane, round, ngon, twoTri, sides };
})(globalThis);

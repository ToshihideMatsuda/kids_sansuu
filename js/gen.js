/* 自動作問の道具箱。各学年の make[]（問題の型）から、毎回ちがう問題を作る。 */
(function (root) {
  const G = { rnd: Math.random }; // テストでは G.rnd を差し替えられる
  const int = (a, b) => a + Math.floor(G.rnd() * (b - a + 1));
  const pick = (a) => a[int(0, a.length - 1)];
  const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const some = (a, n) => shuffle(a).slice(0, n);
  // 条件に合うまで作りなおす
  const until = (make, ok) => { for (let i = 0; i < 500; i++) { const x = make(); if (ok(x)) return x; } throw new Error('条件に合う問題を作れません: ' + ok); };

  // 数の選択肢: 正解＋まちがえやすい数。小さい順に並べる
  function nums(ans, wrong = [], { n = 4, min = 0, u = '', step = 1, max = Infinity } = {}) {
    const ok = (x) => x !== ans && x >= min && x <= max && Number.isFinite(x), round = (x) => Math.round(x * 10) / 10;
    const set = [...new Set(shuffle(wrong).map(round).filter(ok))].slice(0, n - 1);
    for (let d = 1; set.length < n - 1; d++) for (const x of shuffle([ans + d * step, ans - d * step]).map(round)) if (ok(x) && !set.includes(x) && set.length < n - 1) set.push(x);
    const all = [...set, ans].sort((a, b) => a - b);
    return { choices: all.map((x) => x + u), answer: all.indexOf(ans) };
  }
  // ことばの選択肢: fixed=true なら順番を変えない
  function words(ans, wrong, { n = 4, fixed = false } = {}) {
    const rest = some([...new Set(wrong)].filter((w) => w !== ans), n - 1);
    const all = fixed ? [...new Set(wrong.includes(ans) ? wrong : [ans, ...wrong])] : shuffle([ans, ...rest]);
    return { choices: all, answer: all.indexOf(ans) };
  }
  // q: {formula: 見せる式, eq: 正解のあとに見せる式, hint}。 visual を null にすると式を大きく出す
  const Q = (text, visual, ans, more = {}) => ({ text, visual: visual || { type: 'eq', s: more.formula }, big: !visual, ...ans, ...more });
  const TEXT = { type: 'text' }; // 絵の欄を使わず、問題文だけを大きく見せる（数字の繰り返しや「?」だけの絵は出さない）
  const tap = (answer) => ({ answer });

  const fr = (n, d) => `<span class="fr"><i>${n}</i><i>${d}</i></span>`;
  const fun = (m) => m + ([0, 1, 3, 4, 6, 8].includes(m % 10) ? 'ぷん' : 'ふん');
  const hon = (n) => n + ({ 1: 'ぽん', 3: 'ぼん', 6: 'ぽん', 8: 'ぽん', 0: 'ぽん' }[n % 10] || 'ほん');
  const time = (h, m) => `${(h + 11) % 12 + 1}じ${m ? ' ' + fun(m) : ''}`;

  // 正解の文字（例 '5cm 8mm'）を、数字を打ちこむ欄と前後のことばに分ける。数字で答えない問題は null（選んで答える）
  function blanks(q) {
    if (q.pick || !q.choices) return null;
    const a = String(q.choices[q.answer]), f = /^<span class="fr"><i>(\d+)<\/i><i>(\d+)<\/i><\/span>$/.exec(a);
    if (f) return { fr: true, parts: [{ n: f[1] }, { n: f[2] }] };
    if (!/\d/.test(a) || /[＋−×÷＝□<]/.test(a)) return null;
    return { parts: a.split(/(\d+(?:\.\d+)?)/).filter((x) => x.trim()).map((x) => (/^\d/.test(x) ? { n: x } : { t: x.trim() })) };
  }
  // 打ちこんだ数字が正しいか（分数は 2/4 と 1/2 のように同じ大きさなら正解）
  const right = (b, typed) => { const want = b.parts.filter((p) => p.n).map((p) => +p.n), got = typed.map(Number); if (typed.some((t) => t === '' || t === '.') || got.some(Number.isNaN)) return false; return b.fr ? got[1] > 0 && got[0] * want[1] === want[0] * got[1] : want.every((w, i) => Math.abs(w - got[i]) < 1e-9); };

  const sign = (q) => [q.text, q.formula || '', JSON.stringify(q.visual), q.choices ? q.choices[q.answer] : q.answer].join('|');
  const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h; };
  // units から n 問。型が偏らず、recent（最近出した問題）とも重ならないように選ぶ
  function set(units, n, recent = {}) {
    const out = [], deck = units.length > 1 ? some(units, Math.min(n, units.length)) : units; let bag = [];
    while (out.length < n) {
      const u = deck[out.length % deck.length], seen = (recent[u.id] ||= []);
      if (!bag.length) bag = shuffle(u.make);
      const t = units.length > 1 ? pick(u.make) : bag.pop();
      let q, h; for (let i = 0; i < 40; i++) { q = t(); h = hash(sign(q)); if (!seen.includes(h)) break; }
      if (seen.includes(h) && out.some((x) => x.h === h)) continue;
      seen.push(h); if (seen.length > 50) seen.shift();
      out.push({ ...q, h, unit: u });
    }
    return out;
  }
  root.GEN = Object.assign(G, { int, pick, shuffle, some, until, nums, words, Q, TEXT, tap, fr, fun, hon, time, sign, set, blanks, right });
})(globalThis);

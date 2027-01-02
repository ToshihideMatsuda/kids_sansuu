/* 小学1年生の「問題の型」。単元IDごとに、よぶたびに新しい問題を返す関数を並べる。 */
(function (root) {
  const { int, pick, shuffle, some, until, nums, words, Q, TEXT, tap, time } = root.GEN;
  const THING = [['🍎', 'りんご'], ['🍓', 'いちご'], ['🍊', 'みかん'], ['🍩', 'ドーナツ'], ['⚽', 'ボール'], ['🌼', 'おはな'], ['🍬', 'あめ'], ['🍪', 'クッキー'], ['🎈', 'ふうせん'], ['🚗', 'くるま'], ['🐟', 'おさかな'], ['🍑', 'もも']];
  const ANIMAL = ['🐶', '🐷', '🐸', '🐵', '🐼', '🐰', '🐻', '🐱', '🦊', '🐮', '🐯', '🐨', '🦁', '🐔'], FRUIT = ['🍎', '🍌', '🍇', '🍊', '🍓', '🍑', '🍉', '🍒', '🍐'];
  const name = (e) => root.V.names[e], n3 = (a, w = [], o = {}) => nums(a, w, { n: 3, ...o });
  const fruits = (k, max = 6) => until(() => some(FRUIT, k).map((e) => [e, int(1, max)]), (l) => new Set(l.map((x) => x[1])).size === k);
  const seq = (from, step, n = 4) => Array.from({ length: n }, (_, i) => from + i * step);
  const hiki = (n) => n + ({ 1: 'ぴき', 3: 'びき', 6: 'ぴき', 8: 'ぴき', 10: 'ぴき' }[n] || 'ひき');
  const row = (list, at) => list.map((x, i) => (i === at ? '□' : x)).join('　');

  root.MAKE1 = {
    g1u01: [
      () => { const [e, t] = pick(THING), n = int(1, 10); return Q(`${t}は いくつ あるかな？`, { type: 'items', e, n }, n3(n, [], { max: 10 }), { hint: `${t}を ゆびで タッチして、かぞえて みよう。` }); },
      () => { const [e, t] = pick(THING), n = int(4, 10); return Q(`${t}は いくつ あるかな？`, { type: 'items', e, n }, n3(n, [], { max: 11 }), { hint: 'ひとつずつ タッチして、かぞえて みよう。' }); },
      () => { const [a, b] = some(ANIMAL, 2), x = int(2, 7), y = until(() => int(2, 7), (k) => k !== x), more = pick([true, false]); return Q(`${name(a)}と ${name(b)}、${more ? 'おおい' : 'すくない'}のは どっち？`, { type: 'match', a, an: x, b, bn: y }, { choices: [a, b], answer: x > y === more ? 0 : 1 }, { hint: 'せんで つないで みたよ。あまったのは どっち？' }); },
      () => { const [, t] = pick(THING); return Q(`おさらの ${t}を ぜんぶ たべたよ。のこりは いくつ？`.replace('ボールを ぜんぶ たべた', 'ボールを ぜんぶ かたづけた').replace('おはなを ぜんぶ たべた', 'おはなを ぜんぶ かざった').replace('ふうせんを ぜんぶ たべた', 'ふうせんを ぜんぶ あげた').replace('くるまを ぜんぶ たべた', 'くるまを ぜんぶ かたづけた'), { type: 'plate' }, { choices: ['0', '1', '2'], answer: 0 }, { hint: 'ひとつも ない ときの かずは なにかな？' }); },
      () => { const k = some(seq(0, 1, 11), 3), big = pick([true, false]), a = big ? Math.max(...k) : Math.min(...k); return Q(`いちばん ${big ? 'おおきい' : 'ちいさい'} かずは どれかな？`, { type: 'eq', s: k.join('　') }, { choices: k.map(String), answer: k.indexOf(a) }, { pick: true, hint: '0、1、2、3…と じゅんばんに いって みよう。' }); },
      () => { const s = seq(int(0, 7), 1), at = int(1, 3); return Q('□に はいる かずは なにかな？', { type: 'eq', s: row(s, at) }, n3(s[at]), { hint: 'まえの かずから じゅんばんに いって みよう。' }); },
    ],
    g1u02: [
      () => { const list = some(ANIMAL, 5), k = int(1, 5); return Q(`まえから ${k}ばんめは だれかな？`, { type: 'line', list, tap: true, nums: true, flag: false }, tap(k - 1), { hint: 'はたの ほうが まえだよ。1、2、3と かぞえよう。' }); },
      () => { const list = some(ANIMAL, 5), k = int(1, 5); return Q(`うしろから ${k}ばんめは だれかな？`, { type: 'line', list, tap: true, nums: true, flag: false }, tap(5 - k), { hint: 'うしろは はたと はんたいの ほうだよ。' }); },
      () => { const list = some(ANIMAL, 5), k = int(0, 4), f = pick([true, false]); return Q(`${name(list[k])}は ${f ? 'まえ' : 'うしろ'}から なんばんめ？`, { type: 'line', list, nums: true, flag: false }, n3(f ? k + 1 : 5 - k, [], { min: 1, max: 5 }), { hint: f ? 'はたの ほうから かぞえよう。' : 'はたと はんたいの ほうから かぞえよう。' }); },
      () => { const list = some(ANIMAL, 9), [w, dx, dy] = pick([['みぎ', 1, 0], ['ひだり', -1, 0], ['うえ', 0, -1], ['した', 0, 1]]), [x, y] = until(() => [int(0, 2), int(0, 2)], ([x, y]) => x + dx >= 0 && x + dx < 3 && y + dy >= 0 && y + dy < 3); return Q(`${name(list[y * 3 + x])}の すぐ ${w}に いるのは だれかな？`, { type: 'shelf', cols: 3, list, tap: true, legend: true }, tap((y + dy) * 3 + x + dx), { hint: `まず ${name(list[y * 3 + x])}を さがそう。${w}は どっちかな？` }); },
    ],
    g1u03: [
      () => { const t = int(5, 10), a = int(1, t - 1); return Q(`${t}は ${a}と いくつ？`, { type: 'split', total: t, a }, n3(t - a, [], { min: 0 }), { eq: `${a} ＋ □ ＝ ${t}`, hint: 'しろい まるを かぞえて みよう。' }); },
      () => { const a = int(1, 9); return Q(`あと いくつで 10に なるかな？`, { type: 'frame', a, b: 0 }, n3(10 - a), { eq: `${a} ＋ □ ＝ 10`, hint: 'あいて いる ところを かぞえよう。' }); },
      () => { const a = int(1, 9), b = int(1, 10 - a); return Q(`${a}と ${b}で いくつ？`, { type: 'frame', a, b }, n3(a + b), { eq: `${a} ＋ ${b} ＝ ?`, hint: 'まるを ぜんぶ かぞえて みよう。' }); },
    ],
    g1u04: [
      () => { const a = int(1, 7), b = int(1, Math.min(5, 10 - a)), [e, t, c] = pick([['🐤', 'ひよこ', 'くる'], ['🐰', 'うさぎ', 'くる'], ['🐧', 'ペンギン', 'くる'], ['🚗', 'くるま', 'くる'], ['🍎', 'りんご', 'もらう']]); const [x, y] = { 'くるま': ['だい', 'なんだい'], 'りんご': ['こ', 'なんこ'] }[t] || ['わ', 'なんわ']; return Q(`${t}が ${a}${x}。${b}${x} ${c}と、ぜんぶで ${y}？`, { type: 'groups', e, a, b, come: true }, n3(a + b, [Math.abs(a - b)]), { formula: `${a} ＋ ${b} ＝ ?`, hint: 'ぜんぶ かぞえて みよう。' }); },
      () => { const a = int(1, 6), b = int(1, Math.min(6, 10 - a)), [p, q] = some(THING, 2); return Q(`${p[1]}が ${a}つ、${q[1]}が ${b}つ。あわせて いくつ？`.replace(/10つ/g, '10'), { type: 'groups', e: p[0], a, e2: q[0], b }, n3(a + b), { formula: `${a} ＋ ${b} ＝ ?`, hint: `${a}から つづけて かぞえよう。` }); },
      () => { const a = int(1, 9), b = int(1, 10 - a); return Q(`${a} たす ${b} は いくつ？`, { type: 'frame', a, b }, n3(a + b), { formula: `${a} ＋ ${b} ＝ ?`, hint: 'まるを ぜんぶ かぞえて みよう。' }); },
      () => { const a = int(0, 10), z = pick([true, false]); return Q('0の たしざん。いくつかな？', null, n3(a, [0, 1]), { formula: z ? `${a} ＋ 0 ＝ ?` : `0 ＋ ${a} ＝ ?`, hint: '0は ひとつも ない こと。かずは かわらないよ。' }); },
      () => { const k = int(2, 4), b = int(2, 7 - k), list = some(ANIMAL, k + b), t = name(list[k - 1]); return Q(`${t}は まえから ${k}ばんめ。${t}の うしろに ${hiki(b)} いるよ。みんなで なんびき？`, { type: 'line', list }, n3(k + b, [k + b - 1, k + b + 1]), { eq: `${k} ＋ ${b} ＝ ?`, hint: `まえから ${k}ばんめまでに、${hiki(k)} いるね。` }); },
    ],
    g1u05: [
      () => { const n = int(3, 10), x = int(1, n - 1), [e, t, w] = pick([['🎈', 'ふうせん', 'とんで いくと'], ['🍪', 'クッキー', 'たべると'], ['🍓', 'いちご', 'たべると'], ['🍬', 'あめ', 'あげると']]); return Q(`${t}が ${n}こ。${x}こ ${w}、のこりは なんこ？`, { type: 'away', e, n, x }, n3(n - x, [n + x]), { formula: `${n} − ${x} ＝ ?`, hint: 'のこって いるのを かぞえよう。' }); },
      () => { const a = int(3, 8), b = int(1, a - 1), [p, q] = pick([['🐶', '🦴'], ['🐰', '🥕'], ['🐵', '🍌'], ['🐻', '🍎'], ['🐱', '🐟']]), nm = { '🦴': 'ほね', '🐟': 'おさかな' }; return Q(`${name(p)}が ${a}、${nm[q] || name(q)}が ${b}。ちがいは いくつ？`, { type: 'match', a: p, an: a, b: q, bn: b }, n3(a - b, [a + b]), { formula: `${a} − ${b} ＝ ?`, hint: 'せんで つながって いないのは いくつかな？' }); },
      () => { const a = int(2, 10), b = int(1, a); return Q(`${a} ひく ${b} は いくつ？`, { type: 'away', e: pick(['🔵', '🟠', '🟢', '⭐']), n: a, x: b }, n3(a - b, [], { min: 0 }), { formula: `${a} − ${b} ＝ ?`, hint: 'きえて いないのを かぞえよう。' }); },
      () => { const n = int(5, 7), k = int(2, n - 2), list = some(ANIMAL, n), t = name(list[k - 1]); return Q(`${hiki(n)} ならんで いるよ。${t}は まえから ${k}ばんめ。${t}の うしろには なんびき？`, { type: 'line', list }, n3(n - k, [n - k + 1, k]), { eq: `${n} − ${k} ＝ ?`, hint: `まえから ${k}ばんめまでに、${hiki(k)} いるね。` }); },
    ],
    g1u06: [
      () => { const list = some([3, 4, 5, 6, 7, 8, 9], 3), long = pick([true, false]); return Q(`いちばん ${long ? 'ながい' : 'みじかい'} えんぴつは どれかな？`, { type: 'pencils', list, tap: true }, tap(list.indexOf(long ? Math.max(...list) : Math.min(...list))), { hint: 'ひだりの はしは そろって いるよ。みぎを みて みよう。' }); },
      () => { const list = some([2, 3, 4, 5, 6], 2), more = pick([true, false]); return Q(`みずが ${more ? 'おおく' : 'すくなく'} はいって いたのは どっち？`, { type: 'cups', list, tap: true }, tap(list.indexOf(more ? Math.max(...list) : Math.min(...list))), { hint: 'コップの かずを かぞえて みよう。' }); },
      () => { const list = some([3, 4, 5, 6, 7, 8, 9, 10, 11], 2), more = pick([true, false]); return Q(`${more ? 'ひろい' : 'せまい'}のは どっちかな？`, { type: 'area', list, tap: true }, tap(list.indexOf(more ? Math.max(...list) : Math.min(...list))), { hint: 'いろの ついた ますを かぞえて みよう。' }); },
      () => { const list = some([2, 3, 4, 5, 6], 2), d = Math.abs(list[0] - list[1]); return Q('かさの ちがいは コップ なんばいぶん？', { type: 'cups', list }, n3(d, [], { min: 1 }), { eq: `${Math.max(...list)} − ${Math.min(...list)} ＝ ?`, hint: 'おおい ほうから すくない ほうを ひこう。' }); },
    ],
    g1u07: [
      () => { const list = fruits(4), more = pick([true, false]), v = list.map((x) => x[1]); return Q(`いちばん ${more ? 'おおい' : 'すくない'} くだものは どれかな？`, { type: 'chart', list }, { choices: list.map((x) => x[0]), answer: v.indexOf(more ? Math.max(...v) : Math.min(...v)) }, { hint: `いちばん ${more ? 'たかい' : 'ひくい'} ところは どれかな？` }); },
      () => { const list = fruits(4), i = int(0, 3); return Q(`${name(list[i][0])}は いくつ あるかな？`, { type: 'chart', list, focus: i }, n3(list[i][1], [], { min: 1 }), { hint: 'したから じゅんばんに かぞえよう。' }); },
      () => { const list = fruits(4), [a, b] = some(list, 2).sort((x, y) => y[1] - x[1]); return Q(`${name(a[0])}は ${name(b[0])}より いくつ おおい？`, { type: 'chart', list }, n3(a[1] - b[1], [], { min: 1 }), { eq: `${a[1]} − ${b[1]} ＝ ?`, hint: 'とびでて いる ところは いくつかな？' }); },
    ],
    g1u08: [
      () => { const t = int(1, 5), o = int(0, 9); return Q('ぼうは なんぼん あるかな？', { type: 'sticks', tens: t, ones: o }, n3(t * 10 + o, [o * 10 + t, t * 10 + o + 10, t + o], { min: 1 }), { hint: '10の たばと ばらを わけて かぞえよう。' }); },
      () => { const t = int(2, 9), o = int(1, 9); return Q(`10が ${t}つと、1が ${o}つで いくつ？`.replace('10つ', '10こ'), { type: 'sticks', tens: t, ones: o }, n3(t * 10 + o, [o * 10 + t, t * 10]), { hint: `10が ${t}つで ${t}0だよ。` }); },
      () => { const [a, b] = until(() => [int(11, 99), int(11, 99)], ([a, b]) => a !== b), more = pick([true, false]); return Q(`${more ? 'おおきい' : 'ちいさい'} かずは どっちかな？`, { type: 'eq', s: `${a}　${b}` }, { choices: [a + '', b + ''], answer: a > b === more ? 0 : 1 }, { pick: true, hint: 'まず 十のくらいを くらべよう。' }); },
      () => { const st = pick([1, 1, 2, 5, 10]), f = st === 1 ? int(20, 115) : st === 10 ? int(1, 7) * 10 : int(0, 15) * st, s = seq(f, st), at = int(1, 3); return Q('□に はいる かずは なにかな？', { type: 'eq', s: row(s, at) }, n3(s[at], [s[at] + 1, s[at] - 1, s[at] + 10]), { hint: 'いくつずつ ふえて いるかな？' }); },
      () => { const n = int(1, 20); return Q(`100と ${n}で いくつ？`, TEXT, n3(100 + n, [n * 10 + 100, 100 - n, 110 + n]), { eq: `100 ＋ ${n} ＝ ?`, hint: '100の つぎは 101、102…と つづくよ。' }); },
      () => { const t = int(1, 9), o = int(0, 9), ten = pick([true, false]); return Q(`${t}${o}の ${ten ? '十' : '一'}のくらいの すうじは なにかな？`, { type: 'eq', s: `${t}${o}` }, until(() => n3(ten ? t : o, [ten ? o : t], { max: 9 }), Boolean), { hint: '十のくらいは ひだり、一のくらいは みぎだよ。' }); },
    ],
    g1u09: [
      () => { const h = int(1, 12); return Q('なんじかな？', { type: 'clock', h, m: 0 }, words(time(h, 0), [time(h + 1, 0), time(h + 11, 0), '12じ', time(h + 6, 0)], { n: 3 }), { hint: 'みじかい はりは どの すうじを さして いるかな？' }); },
      () => { const h = int(1, 12), f = (x) => time(x, 0) + 'はん'; return Q('なんじ はんかな？', { type: 'clock', h, m: 30 }, words(f(h), [f(h + 1), time(h, 0), f(h + 11)], { n: 3 }), { hint: 'みじかい はりは、もう すぎた ほうの すうじを よむよ。' }); },
      () => { const h = int(1, 12), m = int(1, 11) * 5; return Q('なんじ なんぷんかな？', { type: 'clock', h, m }, words(time(h, m), [time(h + 1, m), time(h, m / 5), time(m / 5, h * 5 % 60)], { n: 3 }), { hint: 'ながい はりは、5、10、15と 5ずつ かぞえるよ。' }); },
    ],
    g1u10: [
      () => { const a = int(2, 9), b = int(Math.max(2, 11 - a), 9); return Q(`${a} たす ${b} は いくつ？`, { type: 'frame', a, b, move: true }, n3(a + b, [a + b - 10, a + b + 1, a + b - 1]), { formula: `${a} ＋ ${b} ＝ ?`, hint: `${a}は あと ${10 - a}で 10に なるよ。` }); },
      () => { const x = int(1, 8), y = int(x + 1, 9); return Q(`${10 + x} ひく ${y} は いくつ？`, { type: 'frame', a: 10, b: x, minus: y }, n3(10 + x - y, [y - x]), { formula: `${10 + x} − ${y} ＝ ?`, hint: `10から ${y}を とると ${10 - y}。${10 - y}と ${x}で…？` }); },
      () => { const p = pick([true, false]), a = int(1, 9), b = p ? int(1, 10 - a) : int(1, a); return Q('なんじゅうの けいさん。いくつかな？', null, n3(p ? (a + b) * 10 : (a - b) * 10, [p ? a + b : a - b], { step: 10 }), { formula: `${a * 10} ${p ? '＋' : '−'} ${b * 10} ＝ ?`, hint: `10が ${a}こと、10が ${b}こで かんがえよう。` }); },
      () => { const p = pick([true, false]), t = int(1, 9) * 10, a = int(1, 9), b = p ? int(0, 9 - a) : int(1, a); return Q('いくつかな？', null, n3(p ? t + a + b : t + a - b, [t + a + b * 10]), { formula: `${t + a} ${p ? '＋' : '−'} ${b} ＝ ?`, hint: '一のくらいだけ けいさん しよう。' }); },
      () => { const [a, b, c, s, u] = until(() => [int(1, 9), int(1, 9), int(1, 5), pick([1, -1]), pick([1, -1])], ([a, b, c, s, u]) => a + s * b > 0 && a + s * b <= 10 && a + s * b + u * c >= 0 && a + s * b + u * c <= 18); return Q('3つの かずの けいさん。いくつかな？', null, n3(a + s * b + u * c), { formula: `${a} ${s > 0 ? '＋' : '−'} ${b} ${u > 0 ? '＋' : '−'} ${c} ＝ ?`, hint: 'ひだりから じゅんばんに けいさん しよう。' }); },
    ],
    g1u11: [
      () => { const list = shuffle(['box', 'ball', 'can']); return Q('どの むきに おいても、ころがるのは どれかな？', { type: 'solids', list, tap: true }, tap(list.indexOf('ball')), { hint: 'たいらな ところが ない かたちは どれかな？' }); },
      () => { const list = shuffle(['box', 'ball', 'can']), [t, k] = pick([['ティッシュの はこ', 'box'], ['かんジュース', 'can'], ['つみきの しかく', 'box'], ['サッカーボール', 'ball'], ['たいこ', 'can'], ['ビーだま', 'ball'], ['プレゼントの はこ', 'box'], ['トイレットペーパーの しん', 'can']]); return Q(`${t}と にた かたちは どれかな？`, { type: 'solids', list, tap: true }, tap(list.indexOf(k)), { hint: 'まるい ところと、たいらな ところを みて みよう。' }); },
      () => { const c = ['#7cc9ff', '#ff9d8a', '#ffd76a', '#8fe0bf', '#cdb8ff'], set = { さんかく: ['tri', 'tri2', 'equi', 'rtri'], しかく: ['square', 'rect'], まる: ['circ'] }, w = pick(Object.keys(set)), list = shuffle(Object.entries(set).map(([, k]) => ({ k: pick(k), r: int(0, 7) * 45, c: pick(c) }))); return Q(`${w}は どれかな？`, { type: 'polys', list, tap: true }, tap(list.findIndex((x) => set[w].includes(x.k))), { hint: 'かどは いくつ あるかな？' }); },
      () => { const cols = int(1, 5), roof = int(0, Math.floor(cols / 2)), n = cols * 2 + roof * 2; return Q('さんかくの いたを なんまい つかって いるかな？', { type: 'tiles', cols, roof }, n3(n, [n + 1, n - 1, n + 2, n / 2], { min: 1 }), { hint: 'さんかくを ひとつずつ タッチして かぞえよう。' }); },
    ],
  };
})(globalThis);

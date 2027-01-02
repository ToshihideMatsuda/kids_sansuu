/* スペシャル問題の型。単元の星を 5つ集めると挑戦できる。
   1単元に3つの型を置き、1回の挑戦で3つとも1問ずつ出す。ふつうの問題を「逆から考える」「2つの考えをつなぐ」形にして、
   その単元が本当にわかっているかを確かめる。学年の範囲は超えないこと。 */
(function (root) {
  const { int, pick, shuffle, some, until, nums, words, Q, TEXT, tap, fr, fun, time } = root.GEN;
  const name = (e) => root.V.names[e], eq = (s) => ({ type: 'eq', s });
  const N = (a, u = '', o = {}) => nums(a, [], { u, ...o });          // 数で答える
  const T = (s) => ({ choices: [s, '—'], answer: 0 });                // 「4cm 2mm」のように2つの数で答える
  const two = () => some(['ゆいさん', 'はるとさん', 'さくらさん', 'そうたさん', 'めいさん', 'りくさん'], 2);
  const ANIMAL = ['🐶', '🐷', '🐸', '🐵', '🐼', '🐰', '🐻', '🐱', '🦊', '🐮', '🐯', '🐨', '🦁', '🐔'], FRUIT = ['🍎', '🍌', '🍇', '🍊', '🍓', '🍑', '🍉'];
  const EAT = ['りんご', 'いちご', 'クッキー', 'ドーナツ', 'あめ'], EMO = { りんご: '🍎', いちご: '🍓', クッキー: '🍪', ドーナツ: '🍩', あめ: '🍬' }, GOODS = [['シール', 'まい'], ['おりがみ', 'まい'], ['どんぐり', 'こ'], ['ビーだま', 'こ']];
  const hiki = (n) => n + ({ 1: 'ぴき', 3: 'びき' }[n] || 'ひき');
  const chart = (k, max, set = FRUIT) => until(() => some(set, k).map((e) => [e, int(1, max)]), (l) => new Set(l.map((x) => x[1])).size === k);
  const dec = (t) => (t % 10 ? (t / 10).toFixed(1) : String(t / 10));
  const man = (n) => { const m = Math.floor(n / 10000), r = n % 10000; return `${m ? m + 'まん' : ''}${r ? (m ? ' ' : '') + r : ''}`; };
  const cm = (mm) => `${Math.floor(mm / 10)}cm ${mm % 10}mm`, L = (d) => `${Math.floor(d / 10)}L ${d % 10}dL`, km = (m) => `${Math.floor(m / 1000)}km ${m % 1000}m`, kg = (g) => `${Math.floor(g / 1000)}kg ${g % 1000}g`;
  // カードをならべて、いちばん大きい（小さい）数を作る
  const cards = (k) => { const c = some([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], k), big = pick([true, false]), s = [...c].sort((a, b) => (big ? b - a : a - b)); if (s[0] === 0) { const i = s.findIndex((x) => x); [s[0], s[i]] = [s[i], s[0]]; } return Q(`${k}まいの カードを 1かいずつ つかって、いちばん ${big ? 'おおきい' : 'ちいさい'} ${k}けたの かずを つくろう。`, eq(c.join('　')), N(+s.join('')), { hint: `いちばん ひだりの くらいに、${big ? 'いちばん おおきい' : '0では ない いちばん ちいさい'} かずを おこう。` }); };
  const PET = ANIMAL.slice(0, 8), vote = () => chart(4, 9, PET);
  const graph = (ok = () => true) => until(() => { const step = pick([2, 5, 10, 20, 50]), lab = pick([['1くみ', '2くみ', '3くみ', '4くみ'], ['げつ', 'か', 'すい', 'もく', 'きん'], ['サッカー', 'やきゅう', 'ダンス', 'すいえい']]), v = some([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], lab.length).map((x) => x * step); return { type: 'bars', step, unit: step >= 20 ? 'さつ' : 'にん', list: lab.map((l, i) => [l, v[i]]) }; }, ok);

  root.SPECIAL = {
    /* ---- 1年生 ---- */
    g1u01: [
      () => { const s = int(4, 10), at = int(1, 3), l = [0, 1, 2, 3].map((i) => s - i); return Q('だんだん ちいさく なるよ。□に はいる かずは？', eq(l.map((x, i) => (i === at ? '□' : x)).join('　')), N(l[at]), { hint: 'おおきい ほうから 10、9、8…と いって みよう。' }); },
      () => { const n = int(1, 9); return Q(`${n - 1}より おおきくて、${n + 1}より ちいさい かずは？`, TEXT, N(n), { hint: `${n - 1}の つぎの かずを かんがえよう。` }); },
      () => { const e = pick(FRUIT), n = int(3, 8), list = shuffle([...Array(n).fill(e), ...Array.from({ length: 12 - n }, () => pick(FRUIT.filter((x) => x !== e)))]); return Q(`${name(e)}だけ かぞえよう。いくつ あるかな？`, { type: 'shelf', cols: 4, list }, N(n), { hint: 'うえの だんから じゅんばんに さがそう。' }); },
    ],
    g1u02: [
      () => { const list = some(ANIMAL, 5), k = int(1, 4), f = pick([true, false]); return Q(`${f ? 'まえ' : 'うしろ'}に ちょうど ${hiki(k)} いるのは だれかな？`, { type: 'line', list, tap: true }, tap(f ? k : 4 - k), { hint: `じぶんは いれないよ。${f ? 'まえ' : 'うしろ'}に いる かずを かぞえよう。` }); },
      () => { const list = some(ANIMAL, 5), f = pick([true, false]), k = f ? int(1, 4) : int(0, 3); return Q(`${name(list[k])}の ${f ? 'まえ' : 'うしろ'}に なんびき いるかな？`, { type: 'line', list }, N(f ? k : 4 - k), { hint: `${name(list[k])}は かぞえないよ。` }); },
      () => { const list = some(ANIMAL, 9), D = [['みぎ', 1, 0], ['ひだり', -1, 0]], V2 = [['うえ', 0, -1], ['した', 0, 1]], [x, y, a, b] = until(() => [int(0, 2), int(0, 2), pick(D), pick(V2)], ([x, y, a, b]) => x + a[1] >= 0 && x + a[1] < 3 && y + b[2] >= 0 && y + b[2] < 3); return Q(`${name(list[y * 3 + x])}から 1つ ${a[0]}、そこから 1つ ${b[0]}に いるのは だれかな？`, { type: 'shelf', cols: 3, list, tap: true }, tap((y + b[2]) * 3 + x + a[1]), { hint: `まず ${name(list[y * 3 + x])}から 1つ ${a[0]}に ゆびを うごかそう。` }); },
    ],
    g1u03: [
      () => { const t = int(6, 10), a = int(1, t - 3), b = int(1, t - a - 1); return Q(`${t}は ${a}と ${b}と いくつ？`, TEXT, N(t - a - b), { eq: `${a} ＋ ${b} ＋ □ ＝ ${t}`, hint: `まず ${a}と ${b}で いくつかな？` }); },
      () => { const t = int(6, 10), a = int(1, t - 1); return Q(`おはじきが ${t}こ あるよ。みぎてに ${a}こ もつと、ひだりては なんこ？`, { type: 'away', n: t, x: a, e: '🔵' }, N(t - a), { eq: `${a} ＋ □ ＝ ${t}`, hint: `${t}は ${a}と いくつかな？` }); },
      () => { const t = int(5, 9), a = int(1, t - 1), b = t - a; return Q(`${a}と ${b}で できる かずは、あと いくつで 10に なるかな？`, { type: 'frame', a, b }, N(10 - t), { eq: `${a} ＋ ${b} ＋ □ ＝ 10`, hint: `まず ${a}と ${b}で いくつかな？` }); },
    ],
    g1u04: [
      () => { const k = int(2, 7), b = int(2, 10 - k), [p] = two(); return Q(`${p}は まえから ${k}ばんめに います。${p}の うしろに ${b}にん いるよ。みんなで なんにん？`, TEXT, N(k + b), { eq: `${k} ＋ ${b} ＝ ?`, hint: `まえから ${k}ばんめまでに、${k}にん いるね。` }); },
      () => { const a = int(2, 6), b = int(1, 10 - a), t = pick(['ふうせん', 'おはな', 'ビーだま']); return Q(`あかい ${t}が ${a}こ。あおは あかより ${b}こ おおいよ。あおは なんこ？`, { type: 'match', a: '🔴', b: '🔵', an: a, bn: a + b }, N(a + b), { eq: `${a} ＋ ${b} ＝ ?`, hint: 'おおい ほうを もとめるから…？' }); },
      () => { const n = int(5, 10), a = int(1, n - 1), bad = until(() => Array.from({ length: 3 }, () => [int(1, 6), int(1, 4)]), (l) => l.every(([x, y]) => x + y !== n) && new Set(l.map(String)).size === 3); return Q(`こたえが ${n}に なる しきは どれかな？`, TEXT, words(`${a} ＋ ${n - a}`, bad.map((x) => x.join(' ＋ '))), { hint: 'ひとつずつ けいさん して みよう。' }); },
    ],
    g1u05: [
      () => { const n = int(5, 10), k = int(2, n - 2), [p] = two(); return Q(`${n}にん ならんで います。${p}は まえから ${k}ばんめです。${p}の うしろには なんにん いるかな？`, TEXT, N(n - k), { eq: `${n} − ${k} ＝ ?`, hint: `まえから ${k}ばんめまでに、${k}にん いるね。` }); },
      () => { const a = int(5, 10), b = int(1, a - 2), [p, q] = two(), t = pick(EAT); return Q(`${p}は ${t}を ${a}こ もって います。${q}は ${b}こ すくないよ。${q}は なんこ？`, { type: 'match', a: EMO[t], b: EMO[t], an: a, bn: a - b }, N(a - b), { eq: `${a} − ${b} ＝ ?`, hint: 'すくない ほうを もとめるから…？' }); },
      () => { const n = int(1, 6), a = int(n + 1, 10), bad = until(() => Array.from({ length: 3 }, () => { const x = int(4, 10); return [x, int(1, x - 1)]; }), (l) => l.every(([x, y]) => x - y !== n) && new Set(l.map(String)).size === 3); return Q(`こたえが ${n}に なる しきは どれかな？`, TEXT, words(`${a} − ${a - n}`, bad.map((x) => x.join(' − '))), { hint: 'ひとつずつ けいさん して みよう。' }); },
    ],
    g1u06: [
      () => { const list = some([2, 3, 4, 5, 6, 7, 8, 9], 4), long = pick([true, false]), s = [...list].sort((a, b) => (long ? b - a : a - b)); return Q(`2ばんめに ${long ? 'ながい' : 'みじかい'} えんぴつは どれかな？`, { type: 'pencils', list, tap: true }, tap(list.indexOf(s[1])), { hint: `まず いちばん ${long ? 'ながい' : 'みじかい'} えんぴつを さがそう。` }); },
      () => { const a = int(5, 10), b = int(1, a - 1), [p, q] = some(['つくえ', 'ほん', 'はこ', 'いす'], 2); return Q(`${p}は ブロック ${a}こぶん、${q}は ${b}こぶんの ながさだよ。ちがいは ブロック なんこぶん？`, { type: 'strips', rows: [{ t: p, n: a, c: '#ffc93c' }, { t: q, n: b, c: '#5bb8ff' }] }, N(a - b), { eq: `${a} − ${b} ＝ ?`, hint: 'ながい ほうから みじかい ほうを ひこう。' }); },
      () => { const [a, b, c] = shuffle(['あか', 'あお', 'きいろ']), [w, v] = pick([['ながい', 'ひも'], ['おおきい', 'はこ']]), lo = pick([true, false]); return Q(`${b}の ${v}は ${a}より ${w}。${c}の ${v}は ${b}より ${w}よ。いちばん ${lo ? { ながい: 'みじかい', おおきい: 'ちいさい' }[w] : w}のは どれ？`, TEXT, words(lo ? a : c, ['あか', 'あお', 'きいろ'], { fixed: true }), { hint: `${w} じゅんに ならべて みよう。` }); },
    ],
    g1u07: [
      () => { const list = chart(4, 6), [a, b] = until(() => some(list, 2), ([x, y]) => x[1] + y[1] <= 10); return Q(`${name(a[0])}と ${name(b[0])}を あわせると いくつ？`, { type: 'chart', list }, N(a[1] + b[1]), { eq: `${a[1]} ＋ ${b[1]} ＝ ?`, hint: 'それぞれ いくつ あるか かぞえてから たそう。' }); },
      () => { const list = chart(4, 6), more = pick([true, false]), s = [...list].sort((x, y) => (more ? y[1] - x[1] : x[1] - y[1])); return Q(`2ばんめに ${more ? 'おおい' : 'すくない'} くだものは どれかな？`, { type: 'chart', list }, { choices: list.map((x) => x[0]), answer: list.indexOf(s[1]) }, { hint: `まず いちばん ${more ? 'おおい' : 'すくない'} くだものを さがそう。` }); },
      () => { const list = chart(4, 6), v = list.map((x) => x[1]), M = Math.max(...v), m = Math.min(...v); return Q('いちばん おおい くだものと、いちばん すくない くだものの ちがいは いくつ？', { type: 'chart', list }, N(M - m), { eq: `${M} − ${m} ＝ ?`, hint: 'いちばん たかい ところと ひくい ところを くらべよう。' }); },
    ],
    g1u08: [
      () => { const t = int(1, 8), o = int(0, 9), up = pick([true, false]), n = t * 10 + o; return Q(`十のくらいが ${t}、一のくらいが ${o}の かずより 1 ${up ? 'おおきい' : 'ちいさい'} かずは？`, { type: 'sticks', tens: t, ones: o }, N(up ? n + 1 : n - 1), { eq: `${n} ${up ? '＋' : '−'} 1 ＝ ?`, hint: `十のくらいが ${t}、一のくらいが ${o}だと ${n}だね。` }); },
      () => { const t = int(1, 7), o = int(11, 19); return Q(`10が ${t}こと、1が ${o}こで いくつ？`, TEXT, N(t * 10 + o), { eq: `${t * 10} ＋ ${o} ＝ ?`, hint: `1が 10こ あつまると、10が 1こに なるよ。` }); },
      () => cards(2),
    ],
    g1u09: [
      () => { const h = int(1, 11), k = pick([1, 2, 3, 4, 5, 7, 8, 9, 10, 11]); return Q(`みじかい はりが ${h}と ${h + 1}の あいだ、ながい はりが ${k}を さして いるよ。なんじ なんぷん？`, TEXT, T(time(h, k * 5)), { hint: 'ながい はりは、すうじ 1つで 5ふん すすむよ。' }); },
      () => { const h = int(1, 12), m = until(() => int(1, 59), (x) => x % 5); return Q('なんじ なんぷんかな？', { type: 'clock', h, m }, T(time(h, m)), { hint: '5、10、15と かぞえてから、ちいさい めもりを 1ずつ かぞえよう。' }); },
      () => { const h = int(1, 11); return Q(`みじかい はりが ${h}と ${h + 1}の あいだ、ながい はりが 6を さして いるよ。なんじ はん？`, TEXT, T(`${time(h, 0)}はん`), { hint: 'みじかい はりは、もう すぎた ほうの すうじを よむよ。' }); },
    ],
    g1u10: [
      () => { const a = int(3, 9), b = int(11 - a, 9), f = pick([true, false]); return Q('□に はいる かずは？', null, N(b), { formula: f ? `${a} ＋ □ ＝ ${a + b}` : `□ ＋ ${a} ＝ ${a + b}`, hint: `${a}は あと ${10 - a}で 10。10から ${a + b}までは…？` }); },
      () => { const [a, b, c] = until(() => [int(4, 9), int(2, 9), int(2, 9)], ([a, b, c]) => a + b > 10 && a + b - c > 0); return Q(`バスに おきゃくさんが ${a}にん います。つぎの バスていで、${b}にん のって きて、${c}にん おりて いきました。いま バスに いるのは なんにん？`, { type: 'away', n: a + b, x: c, e: '🧑' }, N(a + b - c), { eq: `${a} ＋ ${b} − ${c} ＝ ?`, hint: `まず ${b}にん ふえたら なんにんかな？ そこから ${c}にん へるよ。` }); },
      () => { const n = int(11, 18), b = int(n - 9, 9); return Q('□に はいる かずは？', null, N(b), { formula: `${n} − □ ＝ ${n - b}`, hint: `${n}は ${n - b}と いくつかな？` }); },
    ],
    g1u11: [
      () => { const k = int(2, 8); return Q(`さんかくの いた 2まいで、しかくが 1つ できるよ。しかくを ${k}つ つくるには なんまい いる？`, { type: 'tiles', cols: 1, roof: 0 }, N(k * 2), { hint: '2、4、6…と 2ずつ かぞえよう。' }); },
      () => { const list = shuffle(['box', 'ball', 'can']), [t, k] = pick([['つみかさねる ことが できて、よこに すると ころがる', 'can'], ['どの むきに おいても ころがらない', 'box'], ['どこから みても まるく みえる', 'ball'], ['まるい めんが 2つ ある', 'can'], ['めんが ぜんぶ しかくい', 'box']]); return Q(`${t} かたちは どれかな？`, { type: 'solids', list, tap: true }, tap(list.indexOf(k)), { hint: 'たいらな ところと、まるい ところを みて みよう。' }); },
      () => { const a = int(2, 5), b = int(1, 4), s = pick([true, false]); return Q(`しかくが ${a}こ、さんかくが ${b}こ あるよ。${s ? 'かどは ぜんぶで いくつ' : 'しかくは さんかくより なんこ おおい'}？`.replace(/しかくは さんかくより なんこ おおい/, a > b ? 'しかくは さんかくより なんこ おおい' : 'かどは ぜんぶで いくつ'), { type: 'polys', list: [...Array(a).fill({ k: 'square', c: '#7cc9ff' }), ...Array(b).fill({ k: 'equi', c: '#ffd76a' })] }, N(s || a <= b ? a * 4 + b * 3 : a - b), { hint: 'しかくの かどは 4つ、さんかくの かどは 3つだよ。' }); },
    ],
    /* ---- 2年生 ---- */
    g2u01: [
      () => { const list = vote(), i = int(0, 3), v = list.map((x) => x[1]), s = v.reduce((a, b) => a + b); return Q('ひょうの ?に はいる かずは？', { type: 'table', head: ['どうぶつ', 'にんずう'], list: list.map((x, j) => (j === i ? [x[0], '?'] : x)), sum: s }, N(v[i]), { eq: `${s} − ${v.filter((_, j) => j !== i).join(' − ')} ＝ ?`, hint: 'ごうけいから、わかって いる かずを ひこう。' }); },
      () => { const list = vote(), v = list.map((x) => x[1]), M = Math.max(...v), m = Math.min(...v); return Q('いちばん おおいのと いちばん すくないのの ちがいは なんにん？', { type: 'chart', list, marks: true }, N(M - m), { eq: `${M} − ${m} ＝ ?`, hint: 'いちばん たかい ところと ひくい ところを さがそう。' }); },
      () => { const list = vote(), [a, b, c] = until(() => some(list, 3), ([a, b, c]) => a[1] + b[1] > c[1]); return Q(`${name(a[0])}と ${name(b[0])}を あわせると、${name(c[0])}より なんにん おおい？`, { type: 'chart', list, marks: true }, N(a[1] + b[1] - c[1]), { eq: `${a[1]} ＋ ${b[1]} − ${c[1]} ＝ ?`, hint: `まず ${name(a[0])}と ${name(b[0])}を たそう。` }); },
    ],
    g2u02: [
      () => { const t = int(1, 6), o = int(3, 9), b = int(12, 29), up = pick([true, false]), a = t * 10 + o; return Q('□に はいる すうじは？', null, N(up ? t : o, '', { max: 9 }), { formula: `${up ? `□${o}` : `${t}□`} ＋ ${b} ＝ ${a + b}`, hint: '一のくらいの くりあがりが あるか たしかめよう。' }); },
      () => { const a = int(18, 45), b = int(15, 39), c = int(11, 29), [t, u] = pick(GOODS); return Q(`${t}を ${a}${u} もって います。きのう ${b}${u}、きょう ${c}${u} もらいました。ぜんぶで なん${u}？`, TEXT, N(a + b + c), { eq: `${a} ＋ ${b} ＋ ${c} ＝ ?`, hint: '3つの かずを じゅんばんに たそう。' }); },
      () => { const a = int(18, 45), b = int(11, 29), [p, q] = two(), [t, u] = pick(GOODS); return Q(`${p}は ${t}を ${a}${u}、${q}は ${p}より ${b}${u} おおく もって います。2人 あわせて なん${u}？`.replace('2人', 'ふたり'), TEXT, N(a * 2 + b), { eq: `${a} ＋ （${a} ＋ ${b}） ＝ ?`, hint: `まず ${q}が なん${u} もって いるか もとめよう。` }); },
    ],
    g2u03: [
      () => { const t = int(4, 9), o = int(0, 8), a = t * 10 + o, b = int(12, 29), up = pick([true, false]); return Q('□に はいる すうじは？', null, N(up ? t : o, '', { max: 9 }), { formula: `${up ? `□${o}` : `${t}□`} − ${b} ＝ ${a - b}`, hint: 'こたえに ひいた かずを たすと、もとの かずに もどるよ。' }); },
      () => { const a = int(100, 109), b = int(a - 98 > 15 ? a - 98 : 15, 89); return Q('十のくらいが 0だよ。きを つけて けいさん しよう。', { type: 'column', a, op: '−', b }, N(a - b), { eq: `${a} − ${b} ＝ ?`, hint: '十のくらいから かりられない ときは、百のくらいから くりさげよう。' }); },
      () => { const a = int(70, 99), b = int(15, 34), c = int(12, 29), [t, u] = pick(GOODS), [p, q] = two(); return Q(`${t}が ${a}${u} あります。${p}に ${b}${u}、${q}に ${c}${u} あげると、のこりは なん${u}？`, TEXT, N(a - b - c), { eq: `${a} − ${b} − ${c} ＝ ?`, hint: '2かい ひくか、あげた ぶんを まとめて ひこう。' }); },
    ],
    g2u04: [
      () => { const [a, b] = until(() => [int(13, 69), int(13, 49)], ([a, b]) => a % 10 + b % 10 > 10 && a % 10 && b % 10); return Q('ながさの たしざん。なんcm なんmm？', eq(`${cm(a)} ＋ ${cm(b)}`), T(cm(a + b)), { hint: 'mmが 10 あつまったら、1cmに なるよ。' }); },
      () => { const [a, b] = until(() => [int(32, 99), int(11, 29)], ([a, b]) => a % 10 && b % 10 > a % 10); return Q(`${cm(a)}の テープから ${b}mm きりとると、のこりは なんcm なんmm？`, TEXT, T(cm(a - b)), { hint: `${cm(a)}は ${a}mmだね。` }); },
      () => { const a = int(105, 175), b = int(45, 98); return Q(`1m ${a - 100}cmの ひもと ${b}cmの ひもが あります。ちがいは なんcm？`, TEXT, N(a - b, 'cm'), { eq: `${a} − ${b} ＝ ?`, hint: `1m ${a - 100}cmは ${a}cmだね。` }); },
    ],
    g2u05: [
      () => cards(4),
      () => { const z = int(1, 3), d = [0, 1, 2, 3].map((i) => (i === z ? 0 : int(1, 9))); return Q(`${['千', '百', '十', '一'].map((w, i) => (d[i] ? `${w}のくらいが ${d[i]}` : '')).filter(Boolean).join('、')}、ほかの くらいは 0の かずは？`, TEXT, N(+d.join('')), { hint: 'なにも ない くらいには 0を かくよ。' }); },
      () => { const a = int(11, 79), b = int(2, 9); return Q(`100を ${a}こと、10を ${b}こ あわせた かずは？`, TEXT, N(a * 100 + b * 10), { eq: `${a * 100} ＋ ${b * 10} ＝ ?`, hint: `100が ${a}こで ${a * 100}だよ。` }); },
    ],
    g2u06: [
      () => { const [a, b] = until(() => [int(12, 49), int(12, 39)], ([a, b]) => a % 10 && b % 10 && a % 10 + b % 10 > 10); return Q('かさの たしざん。なんL なんdL？', eq(`${L(a)} ＋ ${L(b)}`), T(L(a + b)), { hint: 'dLが 10 あつまったら、1Lに なるよ。' }); },
      () => { const l = int(1, 3), d = int(2, 9); return Q(`${l}Lの ジュースを ${d}dL のむと、のこりは なんdL？`, TEXT, N(l * 10 - d, 'dL'), { eq: `${l * 10} − ${d} ＝ ?`, hint: `${l}Lは ${l * 10}dLだよ。` }); },
      () => { const l = int(1, 5), d = int(1, 9); return Q(`${l}L ${d}dLは なんmLかな？`, eq(`${l}L ${d}dL ＝ ?mL`), N(l * 1000 + d * 100, 'mL'), { eq: `${l * 1000} ＋ ${d * 100} ＝ ?`, hint: '1Lは 1000mL、1dLは 100mLだよ。' }); },
    ],
    g2u07: [
      () => { const h = int(1, 11), m = int(5, 11) * 5, k = until(() => int(2, 10) * 5, (x) => x < m); return Q(`${time(h, m)}の ${fun(k)}まえは なんじ なんぷん？`, { type: 'clocks', list: [[null], [h, m]] }, T(time(h, m - k)), { hint: 'ながい はりを もどして みよう。' }); },
      () => { const a = int(7, 11), b = int(1, 6); return Q(`ごぜん ${a}じから ごご ${b}じまでは なんじかん？`, { type: 'clocks', list: [[a, 0], [b, 0]] }, N(12 - a + b, 'じかん'), { hint: `まず、おひるの 12じまで なんじかんかな？` }); },
      () => { const m = int(1, 11) * 5; return Q(`${fun(60 + m)}は なんじかん なんぷん？`, TEXT, T(`1じかん ${fun(m)}`), { hint: '60ぷんで 1じかんだよ。' }); },
    ],
    g2u08: [
      () => { const c = int(1, 9), b = int(1, 4) * 10 + 10 - c, a = int(12, 49); return Q('らくに できる じゅんばんを みつけて けいさん しよう。', null, N(a + b + c), { formula: `${a} ＋ ${b} ＋ ${c} ＝ ?`, hint: `${b}と ${c}を さきに たすと ${b + c}だね。` }); },
      () => { const a = int(31, 90), b = int(8, a - 9); return Q('□に はいる かずは？', null, N(b), { formula: `${a} − □ ＝ ${a - b}`, hint: `${a}から ${a - b}を ひくと わかるよ。` }); },
      () => { const g = int(8, 35), r = int(12, 49), [t, u] = pick(GOODS); return Q(`${t}を なん${u}か もって いました。${g}${u} あげたら、のこりは ${r}${u}に なりました。はじめは なん${u}？`, { type: 'tape', total: '□', a: g, b: r, ratio: g / (g + r) }, N(g + r), { eq: `□ − ${g} ＝ ${r}`, hint: 'あげた ぶんと のこりを あわせると、はじめの かずだよ。' }); },
    ],
    g2u09: [
      () => { const n = int(3, 9), k = int(3, 9), c = int(2, 9), t = pick(EAT); return Q(`${t}が ${n}こ はいった はこが ${k}はこと、ばらが ${c}こ あります。ぜんぶで なんこ？`, TEXT, N(n * k + c), { eq: `${n} × ${k} ＋ ${c} ＝ ?`, hint: 'まず はこの ぶんを 九九で もとめよう。' }); },
      () => { const n = int(3, 8), k = int(4, 9), s = int(5, n * k - 2); return Q(`${n}にんがけの いすが ${k}つ あります。いま ${s}にん すわって います。あと なんにん すわれる？`, TEXT, N(n * k - s), { eq: `${n} × ${k} − ${s} ＝ ?`, hint: 'まず ぜんぶで なんにん すわれるか もとめよう。' }); },
      () => { const [a, b, c] = until(() => [int(2, 9), int(2, 9), int(2, 9)], ([a, b, c]) => a !== c && b !== c && a * b % c === 0 && a * b / c < 10 && a * b / c > 1); return Q('□に はいる かずは？', null, N(a * b / c), { formula: `${a} × ${b} ＝ ${c} × □`, hint: `${a} × ${b}は ${a * b}。${c}のだんで ${a * b}に なるのは？` }); },
    ],
    g2u10: [
      () => { const a = int(2, 9), b = int(2, 7); return Q('□に はいる かずは？', null, N(a * 2), { formula: `${a} × ${b + 2} ＝ ${a} × ${b} ＋ □`, hint: `かける かずが 2 ふえると、${a}が 2つぶん ふえるよ。` }); },
      () => { const a = int(2, 7), b = int(1, 9 - a); return Q(`${a}のだんと ${b}のだんの こたえを たすと、なんのだんの こたえに なる？`, TEXT, N(a + b, 'のだん', { min: 1 }), { hint: `${a} × 1と ${b} × 1を たすと いくつかな？ 2でも ためそう。` }); },
      () => { const n = int(4, 9), k = int(4, 9), c = int(2, n - 1); return Q(`●を 1れつに ${n}こずつ ${k}れつ ならべて、さいごの れつから ${c}こ とりました。のこりは なんこ？`, { type: 'array', c: n, r: k, e: '●' }, N(n * k - c), { eq: `${n} × ${k} − ${c} ＝ ?`, hint: 'ぜんぶ ならべた かずから、とった かずを ひこう。' }); },
    ],
    g2u11: [
      () => { const [t, k, bad, h] = pick([['4つの へんの ながさが ぜんぶ おなじで、かども ぜんぶ ちょっかくの', 'square', ['rhomb', 'rect', 'para', 'quad'], 'へんと かどの りょうほうを たしかめよう。'], ['かどは ぜんぶ ちょっかくだけど、せいほうけいでは ない', 'rect', ['square', 'rhomb', 'para', 'quad'], 'ながい へんと みじかい へんが あるよ。'], ['ちょっかくの かどが 1つだけ ある', 'rtri', ['square', 'rect', 'equi', 'tri'], 'ちょっかくは、しかくい かどの かたちだよ。']]), list = shuffle([k, ...some(bad, 3)].map((x) => ({ k: x, r: int(0, 11) * 30, c: pick(['#7cc9ff', '#ff9d8a', '#ffd76a', '#8fe0bf']) }))); return Q(`${t} かたちは どれかな？`, { type: 'polys', list, tap: true }, tap(list.findIndex((x) => x.k === k)), { hint: h }); },
      () => { const a = int(2, 9); return Q(`まわりの ながさが ${a * 4}cmの せいほうけいが あります。1つの へんは なんcm？`, { type: 'polys', list: [{ k: 'square', c: '#7cc9ff' }] }, N(a, 'cm', { min: 1 }), { eq: `□ × 4 ＝ ${a * 4}`, hint: 'おなじ ながさの へんが 4つ あるよ。' }); },
      () => { const a = int(2, 6), b = int(2, 6), w = pick(['へん', 'ちょうてん']); return Q(`さんかくけいが ${a}こ、しかくけいが ${b}こ あります。${w}は ぜんぶで いくつ？`, TEXT, N(a * 3 + b * 4), { eq: `3 × ${a} ＋ 4 × ${b} ＝ ?`, hint: 'さんかくけいは 3つ、しかくけいは 4つ あるよ。' }); },
    ],
    g2u12: [
      () => { const d = until(() => [int(2, 7), int(2, 6), int(2, 6)], (x) => x[0] + x[1] + x[2] <= 12 && new Set(x).size > 1), s = d[0] + d[1] + d[2]; return Q('ひごで この はこの かたちを つくります。ひごの ながさは ぜんぶで なんcm？', { type: 'box', w: d[0], h: d[1], z: d[2] }, N(s * 4, 'cm'), { eq: `（${d.join(' ＋ ')}） × 4 ＝ ?`, hint: 'おなじ ながさの へんが 4ほんずつ あるよ。' }); },
      () => { const k = int(2, 9), [w, n] = pick([['めん', 6], ['ちょうてん', 8]]); return Q(`はこの かたちが ${k}こ あります。${w}は ぜんぶで いくつ？`, { type: 'box', w: 8, h: 5, z: 5, plain: true }, N(n * k), { eq: `${n} × ${k} ＝ ?`, hint: `1この はこに ${w}は いくつ あるかな？` }); },
      () => { const P = [['めん', 6], ['へん', 12], ['ちょうてん', 8]], [a, b] = some(P, 2).sort((x, y) => y[1] - x[1]), add = pick([true, false]); return Q(add ? `はこの かたちの ${a[0]}と ${b[0]}を あわせると いくつ？` : `はこの かたちの ${a[0]}は、${b[0]}より いくつ おおい？`, { type: 'box', w: int(5, 11), h: int(3, 8), z: int(3, 8), plain: true }, N(add ? a[1] + b[1] : a[1] - b[1]), { eq: `${a[1]} ${add ? '＋' : '−'} ${b[1]} ＝ ?`, hint: 'みえない ところも わすれずに かぞえよう。' }); },
    ],
    g2u13: [
      () => { const d = pick([2, 3, 4, 8]), n = int(2, 9), t = pick(EAT); return Q(`${t}の ${fr(1, d)}が ${n}こです。もとは なんこ あったかな？`, { type: 'frac', n: 1, d, long: true }, N(n * d), { eq: `${n} × ${d} ＝ ?`, hint: `もとの おおきさは、${fr(1, d)}の ${d}つぶんだよ。` }); },
      () => { const [n, a, b] = pick([[12, 2, 3], [12, 3, 4], [12, 2, 4], [18, 2, 3], [24, 3, 4], [24, 2, 3], [24, 3, 8], [24, 4, 8], [16, 2, 4], [16, 4, 8], [16, 2, 8], [8, 2, 4], [24, 2, 8], [24, 2, 4], [6, 2, 3]]); return Q(`${n}この ${fr(1, a)}は、${n}この ${fr(1, b)}より なんこ おおい？`, { type: 'heap', n, e: pick(['🍎', '🍓', '🍪']) }, N(n / a - n / b), { eq: `${n / a} − ${n / b} ＝ ?`, hint: `${n}こを ${a}つに わけた 1つぶんと、${b}つに わけた 1つぶんを くらべよう。` }); },
      () => { const k = pick([2, 3]), t = pick(['おりがみ', 'かみテープ', 'リボン']); return Q(`${t}を はんぶんに おって、また はんぶんに おります。${k === 3 ? 'もう 1かい はんぶんに おります。' : ''}ひらくと、1つぶんは もとの なんぶんの1？`, TEXT, { choices: [fr(1, 2 ** k), fr(1, 2)], answer: 0 }, { hint: '1かい おると 2つ、もう 1かい おると その 2ばいに わかれるよ。' }); },
    ],
    /* ---- 3年生 ---- */
    g3u01: [
      () => { const a = int(3, 9), b = int(4, 9), k = int(2, 3); return Q('□に はいる かずは？', null, N(a * k), { formula: `${a} × ${b} ＝ ${a} × ${b - k} ＋ □`, hint: `かける かずが ${k} へって いるね。${a}が ${k}つぶん だよ。` }); },
      () => { const x = int(2, 9), b = int(3, 9); return Q('かずを わけて けいさん しよう。', null, N((10 + x) * b), { formula: `${10 + x} × ${b} ＝ ?`, hint: `10 × ${b}と ${x} × ${b}に わけて みよう。` }); },
      () => { const [p, q] = some([1, 2, 3, 5], 2), a = int(2, 6), b = int(2, 6), c = int(1, 4), d = int(1, 4); return Q(`まとあてで、10てんに ${c}かい、${p}てんに ${a}かい、${q}てんに ${b}かい、0てんに ${d}かい あたりました。ぜんぶで なんてん？`, TEXT, N(10 * c + p * a + q * b), { eq: `10 × ${c} ＋ ${p} × ${a} ＋ ${q} × ${b} ＋ 0 × ${d} ＝ ?`, hint: '「てんすう × かいすう」を たそう。0てんは なんかい あたっても 0だよ。' }); },
    ],
    g3u02: [
      () => { const b = int(3, 9), q = int(4, 9), c = int(1, q - 1), t = pick(EAT); return Q(`${t} ${b * q}こを ${b}にんで おなじ かずずつ わけました。ひとりが ${c}こ たべると、ひとりの のこりは なんこ？`, TEXT, N(q - c), { eq: `${b * q} ÷ ${b} − ${c} ＝ ?`, hint: 'まず ひとりぶんが なんこか もとめよう。' }); },
      () => { const [n, k, m] = until(() => [int(3, 9), int(2, 9), int(2, 9)], ([n, k, m]) => n * k % m === 0 && n * k / m > 1 && n * k / m < 10 && m !== k && m !== n), t = pick(EAT); return Q(`${n}こいりの ${t}が ${k}はこ あります。${m}にんで おなじ かずずつ わけると、ひとり なんこ？`, TEXT, N(n * k / m), { eq: `${n} × ${k} ÷ ${m} ＝ ?`, hint: 'まず ぜんぶで なんこ あるか もとめよう。' }); },
      () => { const k = int(2, 9), a = int(3, 9), [p, q] = some(['あか', 'あお', 'しろ', 'きいろ'], 2); return Q(`${p}い テープは ${q}い テープの ${k}ばいの ながさで、${a * k}cmです。${q}い テープは なんcm？`, TEXT, N(a, 'cm', { min: 1 }), { eq: `${a * k} ÷ ${k} ＝ ?`, hint: `□の ${k}ばいが ${a * k}cmだよ。` }); },
    ],
    g3u03: [
      () => { const b = int(4, 9), q = int(2, 8), r = int(1, b - 1), t = pick(EAT), n = b * q + r; return Q(`${t}が ${n}こ。${b}こずつ ふくろに いれます。あと なんこ あれば、あまりなく もう 1ふくろ できる？`, TEXT, N(b - r), { eq: `${b} − ${r} ＝ ?`, hint: `まず ${n} ÷ ${b}の あまりを もとめよう。` }); },
      () => { const b = int(3, 9), q = int(3, 9), r = int(1, b - 1), n = b * q + r; return Q(`はばが ${n}cmの ほんだなに、あつさ ${b}cmの ほんを たてて ならべます。なんさつ はいる？`, TEXT, N(q), { eq: `${n} ÷ ${b} ＝ ${q} あまり ${r}`, hint: 'あまった ところには、もう ほんは はいらないよ。' }); },
      () => { const b = int(3, 9), q = int(3, 9), r = int(1, b - 1); return Q('わられる かずは いくつ？', eq(`□ ÷ ${b} ＝ ${q} あまり ${r}`), N(b * q + r), { eq: `${b} × ${q} ＋ ${r} ＝ ?`, hint: 'わる かず × こたえ ＋ あまり で もどせるよ。' }); },
    ],
    g3u04: [
      () => { const d = [int(2, 6), int(0, 9), int(0, 9)], i = int(0, 2), a = +d.join(''), b = int(125, 289), p = pick([true, false]) || a < 300, s = [...d]; s[i] = '□'; return Q('□に はいる すうじは？', null, N(d[i], '', { max: 9 }), { formula: `${s.join('')} ${p ? '＋' : '−'} ${b} ＝ ${p ? a + b : a - b}`, hint: p ? 'こたえから たした かずを ひくと、もとの かずだよ。' : 'こたえに ひいた かずを たすと、もとの かずだよ。' }); },
      () => { const a = int(13, 45) * 10 - 2, b = int(12, 48) * 10 + 5, [p, q] = some(['ノート', 'ふでばこ', 'えのぐ', 'ほん', 'ボール'], 2); return Q(`${a}えんの ${p}と、${b}えんの ${q}を かって、1000えん だしました。おつりは いくら？`, TEXT, N(1000 - a - b, 'えん'), { eq: `1000 − ${a} − ${b} ＝ ?`, hint: 'かった ものの ねだんを たしてから、1000から ひこう。' }); },
      () => { const a = int(3, 9) * 1000 + int(1, 9), b = int(1125, 2899); return Q('0が ならんで いるよ。きを つけて けいさん しよう。', { type: 'column', a, op: '−', b }, N(a - b), { eq: `${a} − ${b} ＝ ?`, hint: 'ひけない ときは、0で ない くらいまで さかのぼって くりさげよう。' }); },
    ],
    g3u05: [
      () => { const h = int(1, 9), m = int(5, 11) * 5, k = until(() => int(2, 11) * 5, (x) => m + x > 60); return Q(`${time(h, m)}に しゅっぱつして、1じかん ${fun(k)} かかりました。ついたのは なんじ なんぷん？`, { type: 'clocks', list: [[h, m], [null]] }, T(time(h + 2, m + k - 60)), { hint: `まず 1じかん すすめて、それから ${fun(k)} すすめよう。` }); },
      () => { const h = int(3, 11), m = int(0, 5) * 5, a = int(2, 5) * 5, b = until(() => int(3, 7) * 5, (x) => x + a > m && x + a < 60 + m); return Q(`あるいて ${fun(a)}、バスで ${fun(b)} かかります。${time(h, m)}に つくには、なんじ なんぷんに でれば いい？`, { type: 'clocks', list: [[null], [h, m]] }, T(time(h - 1, 60 + m - a - b)), { hint: `あわせて ${fun(a + b)} かかるね。その ぶん もどそう。` }); },
      () => { const [a, b] = until(() => [int(62, 110), int(25, 58)], ([a, b]) => (a + b) % 60 && a % 60); return Q(`${fun(1)} ${a - 60}びょうと ${b}びょうを あわせると、なんぷん なんびょう？`, TEXT, T(`${fun(Math.floor((a + b) / 60))} ${(a + b) % 60}びょう`), { hint: '60びょうで 1ぷんに なるよ。' }); },
    ],
    g3u06: [
      () => { const t = int(21, 39) * 50, w = int(5, 18) * 50; return Q(`${km(t)}の みちを あるきます。${w}m あるきました。のこりは なんm？`.replace(/km 0m/, 'km'), { type: 'tape', total: km(t).replace(' 0m', ''), a: `${w}m`, b: '?', ratio: w / t }, N(t - w, 'm'), { eq: `${t} − ${w} ＝ ?`, hint: '1kmは 1000mだよ。mに そろえて ひこう。' }); },
      () => { const a = until(() => int(11, 39) * 50, (x) => x * 2 % 1000); return Q(`いえから こうえんまで ${a < 1000 ? a + 'm' : km(a).replace(' 0m', '')}です。いって かえって くると、なんkm なんm？`, TEXT, T(km(a * 2)), { hint: 'おなじ みちを 2かい あるくよ。1000mで 1kmだね。' }); },
      () => { const a = int(8, 15) * 50, b = int(8, 15) * 50, d = until(() => int(9, 25) * 50, (x) => x < a + b && x > Math.abs(a - b)); return Q(`えきまでの きょりは ${d}m。みちに そって あるくと、${a}m すすんで まがり、また ${b}m すすみます。みちのりは きょりより なんm ながい？`, TEXT, N(a + b - d, 'm', { step: 50 }), { eq: `${a} ＋ ${b} − ${d} ＝ ?`, hint: 'みちのりは、みちに そって はかった ながさだよ。' }); },
    ],
    g3u07: [
      () => { const g = int(8, 19) * 50, c = int(2, 6) * 50; return Q(`${c}gの かごに みかんを いれて はかりました。みかんだけの おもさは なんg？`, { type: 'scale', g, max: 1000 }, N(g - c, 'g', { step: 50 }), { eq: `${g} − ${c} ＝ ?`, hint: 'はかりの めもりを よんで、かごの ぶんを ひこう。' }); },
      () => { const t = int(22, 39) * 50, u = int(5, 18) * 50; return Q(`${kg(t)}の こむぎこを ${u}g つかいました。のこりは なんg？`.replace('kg 0g', 'kg'), { type: 'tape', total: kg(t).replace(' 0g', ''), a: `${u}g`, b: '?', ratio: u / t }, N(t - u, 'g', { step: 50 }), { eq: `${t} − ${u} ＝ ?`, hint: '1kgは 1000gだよ。gに そろえて ひこう。' }); },
      () => { const [a, k, b] = until(() => [int(2, 8) * 50, int(3, 9), int(2, 6) * 50], ([a, k, b]) => a * k + b > 1000 && (a * k + b) % 1000), s = a * k + b; return Q(`${a}gの かんづめ ${k}こを、${b}gの はこに いれました。ぜんぶで なんkg なんg？`, TEXT, T(kg(s)), { eq: `${a} × ${k} ＋ ${b} ＝ ${s}`, hint: 'かんづめだけの おもさを もとめて、はこの おもさを たそう。' }); },
    ],
    g3u08: [
      () => cards(5),
      () => { const a = int(21, 98), b = int(2, 9); return Q(`1000を ${a}こと、100を ${b}こ あわせた かずは？`, TEXT, N(a * 1000 + b * 100), { eq: `1000 × ${a} ＋ 100 × ${b} ＝ ?`, hint: `1000が 10こで 1まんだよ。` }); },
      () => { const n = until(() => int(12, 98), (x) => x % 10), k = pick([10, 100]), a = n * 100; return Q(`ある かずを ${k}ばいしたら ${man(a * k)}に なりました。ある かずは いくつ？`, TEXT, N(a), { eq: `□ × ${k} ＝ ${a * k}`, hint: `${k}ばいすると 0が ${k === 10 ? 1 : 2}こ つくよ。ぎゃくに かんがえよう。` }); },
    ],
    g3u09: [
      () => { const a = int(112, 289), b = int(12, 39); return Q('3けた × 2けたに ちょうせん！', { type: 'column', a, op: '×', b }, N(a * b), { eq: `${a} × ${b} ＝ ?`, hint: `${a} × ${b % 10}と、${a} × ${b - b % 10}を たそう。` }); },
      () => { const a = int(6, 15) * 10 + pick([5, 8]), b = int(3, 6), t = pick(['パン', 'ジュース', 'ノート']); return Q(`1つ ${a}えんの ${t}を ${b}つ かって、1000えん だしました。おつりは いくら？`, TEXT, N(1000 - a * b, 'えん'), { eq: `1000 − ${a} × ${b} ＝ ?`, hint: 'まず ぜんぶの ねだんを もとめよう。' }); },
      () => { const a = int(12, 36), b = int(12, 28), c = int(3, 11), t = pick(EAT); return Q(`${a}こいりの ${t}が ${b}ふくろと、ばらが ${c}こ あります。ぜんぶで なんこ？`, TEXT, N(a * b + c), { eq: `${a} × ${b} ＋ ${c} ＝ ?`, hint: 'ふくろの ぶんを かけざんで もとめて、ばらを たそう。' }); },
    ],
    g3u10: [
      () => { const t = int(2, 4) * 10, a = int(3, 9), b = int(2, 9); return Q(`${t / 10}Lの ジュースを、きのう ${dec(a)}L、きょう ${dec(b)}L のみました。のこりは なんL？`, TEXT, N((t - a - b) / 10, 'L', { step: .1 }), { eq: `${t / 10} − ${dec(a)} − ${dec(b)} ＝ ?`, hint: `${t / 10}は 0.1が ${t}こぶんだよ。` }); },
      () => { const a = int(11, 49), b = int(6, 39); return Q(`0.1を ${a}こ あつめた かずと、${dec(b)}を たすと いくつ？`, TEXT, N((a + b) / 10, '', { step: .1 }), { eq: `${dec(a)} ＋ ${dec(b)} ＝ ?`, hint: `0.1が ${a}こで ${dec(a)}だよ。` }); },
      () => { const a = until(() => int(12, 79), (x) => x % 10), b = until(() => int(5, 39), (x) => x % 10); return Q(`${cm(a)}と ${dec(b)}cmを あわせると なんcm？`, TEXT, N((a + b) / 10, 'cm', { step: .1 }), { eq: `${dec(a)} ＋ ${dec(b)} ＝ ?`, hint: '1mmは 0.1cmだよ。' }); },
    ],
    g3u11: [
      () => { const d = int(4, 10), a = int(1, d - 1); return Q('□に はいる ぶんすうは？', null, { choices: [fr(d - a, d), fr(d - a + 1, d)], answer: 0 }, { formula: `${fr(a, d)} ＋ □ ＝ 1`, hint: `1は ${fr(d, d)}と おなじだよ。` }); },
      () => { const d = int(5, 10), a = int(1, d - 3), b = int(1, d - a - 1), t = pick(['ジュース', 'ぎゅうにゅう', 'おちゃ']); return Q(`1Lの ${t}を、ゆいさんが ${fr(a, d)}L、はるとさんが ${fr(b, d)}L のみました。のこりは なんL？`, TEXT, { choices: [fr(d - a - b, d), fr(d - a - b + 1, d)], answer: 0 }, { eq: `1 − ${fr(a, d)} − ${fr(b, d)} ＝ ?`, hint: `1は ${fr(d, d)}と おなじだよ。` }); },
      () => { const v = some([1, 2, 3, 4, 5, 6, 7, 8, 9], 4), big = pick([true, false]), s = v.map((x, i) => (i % 2 ? `0.${x}` : fr(x, 10))), a = v.indexOf(big ? Math.max(...v) : Math.min(...v)); return Q(`いちばん ${big ? 'おおきい' : 'ちいさい'} かずは どれ？`, eq(s.join('　')), words(s[a], s), { pick: true, hint: `${fr(1, 10)}と 0.1は おなじ おおきさだよ。` }); },
    ],
    g3u12: [
      () => { const a = int(3, 9), b = int(3, 9), t = pick(EAT); return Q(`${t}を ${a}にんで おなじ かずずつ わけたら、ひとり ${b}こに なりました。はじめは なんこ あった？`, TEXT, N(a * b), { eq: `□ ÷ ${a} ＝ ${b}`, hint: 'わける まえの かずは、かけざんで もとめられるよ。' }); },
      () => { const a = int(2, 9), b = int(3, 9); return Q('□に はいる かずは？', null, N(a, '', { min: 1 }), { formula: `${a * b} ÷ □ ＝ ${b}`, hint: `□ × ${b} ＝ ${a * b}と おなじだよ。` }); },
      () => { const a = int(12, 58) * 10, b = int(12, 48) * 10 + 5, k = two()[0]; return Q(`${k}は おかねを もって かいものに いきました。${a}えん つかったら、${b}えん のこりました。はじめに もって いたのは いくら？`, { type: 'tape', total: '□', a: `${a}えん`, b: `${b}えん`, ratio: a / (a + b) }, N(a + b, 'えん'), { eq: `□ − ${a} ＝ ${b}`, hint: 'つかった おかねと のこりを あわせよう。' }); },
    ],
    g3u13: [
      () => { const n = int(15, 79), b = int(12, 59); return Q(`そろばんの かずに ${b}を たすと いくつ？`, { type: 'soroban', n }, N(n + b), { eq: `${n} ＋ ${b} ＝ ?`, hint: 'まず そろばんの かずを よもう。' }); },
      () => { const n = int(41, 98), b = int(12, 39); return Q(`そろばんの かずから ${b}を ひくと いくつ？`, { type: 'soroban', n }, N(n - b), { eq: `${n} − ${b} ＝ ?`, hint: 'まず そろばんの かずを よもう。' }); },
      () => { const d = [[int(0, 1), int(1, 4)], [int(0, 1), int(1, 4)], [int(0, 1), int(1, 4)]], t = d.map(([f, o], i) => `${['百', '十', '一'][i]}のくらいに ${f ? 'ごだま 1つと ' : ''}いちだま ${o}つ`).join('、'); return Q(`${t}。そろばんの かずは いくつ？`, TEXT, N(+d.map(([f, o]) => f * 5 + o).join('')), { hint: 'ごだまは 5、いちだまは 1つで 1だよ。' }); },
    ],
    g3u14: [
      () => { const r = int(2, 9), n = int(2, 5); return Q(`はんけい ${r}cmの ボールが ${n}こ、ぴったり はいって います。はこの よこの ながさは なんcm？`, { type: 'ballbox', n, label: '?' }, N(r * 2 * n, 'cm'), { eq: `${r} × 2 × ${n} ＝ ?`, hint: 'まず ボールの ちょっけいを もとめよう。' }); },
      () => { const r = int(3, 20); return Q(`1つの へんが ${r * 2}cmの せいほうけいに、ぴったり はいる えんを かきます。えんの はんけいは なんcm？`, TEXT, N(r, 'cm', { min: 1 }), { eq: `${r * 2} ÷ 2 ＝ ?`, hint: 'せいほうけいの へんと、えんの ちょっけいは おなじ ながさだよ。' }); },
      () => { const r = int(2, 12), b = pick([true, false]); return Q(b ? `ちょっけい ${r * 4}cmの おおきい えんの なかに、おなじ ちいさい えんが 2つ ぴったり ならんで います。ちいさい えんの はんけいは？` : `はんけい ${r}cmの ちいさい えんが 2つ、おおきい えんの ちょっけいに ぴったり ならんで います。おおきい えんの はんけいは？`, TEXT, N(b ? r : r * 2, 'cm', { min: 1 }), { eq: b ? `${r * 4} ÷ 2 ÷ 2 ＝ ?` : `${r} × 2 × 2 ÷ 2 ＝ ?`, hint: 'おおきい えんの ちょっけいは、ちいさい えんの ちょっけい 2つぶんだよ。' }); },
    ],
    g3u15: [
      () => { const a = int(3, 20); return Q(`まわりの ながさが ${a * 3}cmの せいさんかくけいが あります。1つの へんは なんcm？`, { type: 'polys', list: [{ k: 'equi', c: '#8fe0bf' }] }, N(a, 'cm', { min: 1 }), { eq: `${a * 3} ÷ 3 ＝ ?`, hint: 'せいさんかくけいは、3つの へんの ながさが おなじだよ。' }); },
      () => { const a = int(4, 12), b = until(() => int(3, 15), (x) => x !== a && x < a * 2), s = a * 2 + b; return Q(`まわりの ながさが ${s}cmの にとうへん さんかくけい。${b}cmの へんの ほかの 2つの へんは おなじ ながさです。その 1つは なんcm？`, { type: 'polys', list: [{ k: 'iso', c: '#8fe0bf' }] }, N(a, 'cm', { min: 1 }), { eq: `（${s} − ${b}） ÷ 2 ＝ ?`, hint: `まず ${s}cmから ${b}cmを ひこう。` }); },
      () => { const r = int(4, 12), same = pick([true, false]), c = same ? r : until(() => int(2, r * 2 - 1), (x) => x !== r); return Q(`えんの ちゅうしんと、まわりの 2つの てんを むすんで さんかくけいを かきます。はんけいは ${r}cm、まわりの 2つの てんの あいだは ${c}cmです。なにさんかくけい？`, TEXT, { choices: ['せいさんかくけい', 'にとうへん さんかくけい', 'どちらでも ない'], answer: same ? 0 : 1 }, { hint: '2つの へんは どちらも はんけいだよ。' }); },
    ],
    g3u16: [
      () => { const g = graph(), [a, b] = some(g.list, 2); return Q(`「${a[0]}」と「${b[0]}」を あわせると いくつ？`, g, N(a[1] + b[1], g.unit, { step: g.step }), { eq: `${a[1]} ＋ ${b[1]} ＝ ?`, hint: `1めもりは ${g.step}${g.unit}だよ。` }); },
      () => { const g = graph(), v = g.list.map((x) => x[1]), M = Math.max(...v), m = Math.min(...v); return Q('いちばん おおいのと いちばん すくないのの ちがいは？', g, N(M - m, g.unit, { step: g.step }), { eq: `${M} − ${m} ＝ ?`, hint: `1めもりは ${g.step}${g.unit}だよ。` }); },
      () => { const pairs = (g) => g.list.flatMap((a) => g.list.filter((b) => a !== b && a[1] % b[1] === 0).map((b) => [a, b])), g = graph((x) => pairs(x).length), [a, b] = pick(pairs(g)); return Q(`「${a[0]}」は「${b[0]}」の なんばい？`, g, N(a[1] / b[1], 'ばい', { min: 1 }), { eq: `${a[1]} ÷ ${b[1]} ＝ ?`, hint: 'なんばいかは、わりざんで もとめるよ。' }); },
    ],
  };
})(globalThis);

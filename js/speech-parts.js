/* 問題文の声。問題文を「ことばの切れ端」と「数字」に分け、録音しておいた部品をつなげて鳴らす。
   録音（tools/collect-parts.js と tools/generate_voice_parts.py）と再生（js/app.js）が、同じ分け方を使う。
   部品が足りないときは say() が false を返すので、呼び出す側は端末の読み上げに切りかえる。 */
(function (root) {
  // 単位・記号の読み。長いものから先に当てる（cm² を cm より先に）
  const READ = [
    ['cm²', 'へいほうセンチメートル'], ['cm³', 'りっぽうセンチメートル'], ['m²', 'へいほうメートル'], ['m³', 'りっぽうメートル'], ['km²', 'へいほうキロメートル'],
    ['mm', 'ミリメートル'], ['km', 'キロメートル'], ['cm', 'センチメートル'], ['m', 'メートル'], ['kg', 'キログラム'], ['g', 'グラム'],
    ['mL', 'ミリリットル'], ['dL', 'デシリットル'], ['kL', 'キロリットル'], ['L', 'リットル'], ['t', 'トン'], ['ha', 'ヘクタール'], ['a', 'アール'],
    ['x', 'エックス'], ['y', 'ワイ'], ['²', 'にじょう'], ['³', 'さんじょう'], ['%', 'パーセント'], ['°', 'ど'],
    ['×', 'かける'], ['÷', 'わる'], ['＋', 'たす'], ['－', 'ひく'], ['＝', 'イコール'], ['□', 'ここ'], ['△', 'さんかく'], ['○', 'まる'], ['●', 'くろまる'], ['?', 'はてな'],
    ['A', 'エー'], ['B', 'ビー'], ['C', 'シー'], ['D', 'ディー'], ['E', 'イー'], ['F', 'エフ'], ['G', 'ジー'], ['H', 'エイチ'],
  ].sort((a, b) => b[0].length - a[0].length);
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const RX = new RegExp(READ.map(([k]) => esc(k)).join('|'), 'g'), MAP = Object.fromEntries(READ);

  // 読ませる文。ふりがな（rt）は読まず、漢字のまま残す。記号と単位は読みにする
  const speakable = (html) => String(html).replace(/<rt>[^<]*<\/rt>/g, '').replace(/<[^>]+>/g, '')
    .replace(/(\d)\.(\d)/g, '$1てん$2').replace(RX, (k) => MAP[k]).replace(/[「」（）()．.]/g, '');

  // 数字の読みの部品。o=一の位、t=十の位、h=百の位、k=千の位、man=万
  const ONES = ['いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];
  const TENS = ['じゅう', 'にじゅう', 'さんじゅう', 'よんじゅう', 'ごじゅう', 'ろくじゅう', 'ななじゅう', 'はちじゅう', 'きゅうじゅう'];
  const HUND = ['ひゃく', 'にひゃく', 'さんびゃく', 'よんひゃく', 'ごひゃく', 'ろっぴゃく', 'ななひゃく', 'はっぴゃく', 'きゅうひゃく'];
  const THOU = ['せん', 'にせん', 'さんぜん', 'よんせん', 'ごせん', 'ろくせん', 'ななせん', 'はっせん', 'きゅうせん'];
  const NUM = { zero: 'れい', man: 'まん' };
  ONES.forEach((w, i) => { NUM['o' + (i + 1)] = w; NUM['t' + (i + 1)] = TENS[i]; NUM['h' + (i + 1)] = HUND[i]; NUM['k' + (i + 1)] = THOU[i]; });

  // 4けたまでの部品。0 の位は読まない
  const chunk = (x) => {
    const k = [], th = Math.floor(x / 1000), h = Math.floor(x / 100) % 10, t = Math.floor(x / 10) % 10, o = x % 10;
    if (th) k.push('k' + th); if (h) k.push('h' + h); if (t) k.push('t' + t); if (o) k.push('o' + o);
    return k;
  };
  // 数字を部品の列にする。1億以上は作らない（null）
  const numKeys = (s) => {
    const n = Number(s);
    if (!Number.isSafeInteger(n) || n >= 1e8) return null;
    if (n === 0) return ['zero'];
    const hi = Math.floor(n / 1e4), lo = n % 1e4;
    return [...(hi ? [...chunk(hi), 'man'] : []), ...chunk(lo)];
  };

  // 録音の文は、ふりがな（rt）の読みで作る。漢字のまま録音すると、読みを間違えることがある（6時→ろくとき）
  const kana = (html) => speakable(String(html).replace(/<ruby>[^<]*<rt>([^<]*)<\/rt><\/ruby>/g, '$1'));
  // 文を、数字のかたまりと、ことばの切れ端に分ける（空白と句読点で切る）
  const tokens = (html) => [...kana(html).matchAll(/(\d+)|([^\d\s、。？！：]+)/g)].map((m) => (m[1] ? { num: m[1] } : { piece: m[2] }));
  // 短いハッシュ（ファイル名にする）。js と py で同じ結果にならなくてもよい。録音の一覧は collect-parts.js が作る
  const hash = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16).padStart(8, '0'); };

  // 声の部品の並び（{ file, text }）。数字が範囲の外なら null
  const parts = (html) => {
    const out = [];
    for (const t of tokens(html)) {
      if (t.num) { const keys = numKeys(t.num); if (!keys) return null; for (const k of keys) out.push({ file: 'n-' + k + '.mp3', text: NUM[k] }); }
      else out.push({ file: 'p-' + hash(t.piece) + '.mp3', text: t.piece });
    }
    return out;
  };

  // 録音の確認用。部品ごとに、画面に出る漢字の形（parts と同じ並び）
  const surfaces = (html) => { const out = []; for (const m of speakable(html).matchAll(/(\d+)|([^\d\s、。？！：]+)/g)) { if (m[1]) { const n = numKeys(m[1]); (n || []).forEach(() => out.push(m[1])); } else out.push(m[2]); } return out; };

  let cur = null, token = 0;
  const stop = () => { token++; if (cur) { cur.onended = cur.onerror = null; cur.pause(); cur = null; } };
  // 部品をつなげて鳴らす。全部そろっているときだけ鳴らして true を返す。最後まで鳴ったら（鳴らせなかったときも）end を呼ぶ。stop() で止めたときは呼ばない
  const say = (html, end = () => {}) => {
    const list = parts(html), have = new Set(root.SANSUU_PARTS || []);
    if (!list || !list.length || list.some((p) => !have.has(p.file))) return false;
    stop();
    const my = token; let i = 0;
    const next = () => {
      if (my !== token) return;
      if (i >= list.length) { cur = null; return end(); }
      const a = new Audio('audio/parts/' + list[i++].file);
      cur = a; a.onended = a.onerror = next;
      a.play().catch((e) => { if (my === token && cur === a && e.name === 'NotAllowedError') { cur = null; end(); } }); // 読みこめない部品は onerror で飛ばす
    };
    next();
    return true;
  };

  root.VoiceParts = { speakable, parts, numKeys, NUM, hash, say, stop, surfaces };
})(globalThis);

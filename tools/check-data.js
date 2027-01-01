// 自動作問の点検: node tools/check-data.js [1つの型あたりの回数=1500]
// 実際に大量に作らせて、答えを式から計算しなおし、選択肢・絵・種類の数を調べる。
const S = require('./load.js'), N = +process.argv[2] || 1500, bad = new Map(), forms = new Set(); let total = 0, typed = 0;
const val = (s) => { // 式を計算する（アプリ側の計算とは別に、表示された文字だけから求める）
  const js = String(s).replace(/<span class="fr"><i>(\d+)<\/i><i>(\d+)<\/i><\/span>/g, '($1/$2)').replace(/＋/g, '+').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/（/g, '(').replace(/）/g, ')');
  if (!/^[\d\s.+\-*/()]+$/.test(js)) throw new Error('計算できない式: ' + s); return Function(`return ${js}`)();
};
const plain = (s) => String(s).replace(/<span.*?<\/span>/g, (m) => m).replace(/(cm[²³]|k?m[²³]|cm|mm|km|kg|mL|dL|kL|ha|[Lmgta%°]|びょう|えん|ばい|にん|さつ|ぷん|ふん|おく|ちょう|まん|こ|まい|ど|じ|とおり|てん|じかん|だい|はこ|けた|わり|ほん|しゅう)$/, '');
for (const [g, units] of Object.entries(S.grades)) {
  let sum = 0; const rows = [];
  for (const u of units) {
    const kinds = new Set(), core = new Set();
    const sp = SPECIAL[u.id] || [], name = (t) => (t < u.make.length ? `型${t + 1}` : `スペシャル${t - u.make.length + 1}`);
    if (sp.length !== 3) bad.set(u.id, 'スペシャルの型が3つでない');
    [...u.make, ...sp].forEach((mk, t) => { const own = new Set(); for (let i = 0; i < N; i++) {
      let q; const err = (m) => { const k = `${u.id} ${name(t)}: ${m.replace(/\d+/g, '#').slice(0, 40)}`; if (!bad.has(k)) bad.set(k, `${m} ｜ ${q && q.text} ｜ ${q && (q.formula || q.eq || '')} ｜ ${q && q.choices}`); };
      try {
        q = mk(); total++; const html = V.render(q.visual);
        if (/undefined|NaN|null|Infinity/.test(html + q.text + q.hint + (q.choices || '') + (q.formula || '') + (q.eq || ''))) err('表示に undefined など');
        if (q.visual.type === 'eq' && !q.big) { // 絵の欄が、問題文の繰り返しや「?」だけになっていないか
          const s = q.visual.s.replace(/<[^>]+>/g, ' '), txt = q.text.replace(/<[^>]+>/g, ' ');
          if (/^[?□\s　]*$/.test(s)) err('絵の欄が ?だけ');
          else if (!/[＝□x]/.test(s) && !/くらいの すうじ|カード/.test(txt) && (s.match(/[\d.]+/g) || ['']).every((n) => txt.includes(n))) err('絵の欄が 問題文の繰り返し');
          if (txt.length > 34 && !/カード/.test(txt)) err('長い文章題に 字だけの絵');
        }
        for (const t of [q.text, q.hint || '']) { // ふりがな付き漢字: 読みが元の文と同じで、その学年までの漢字だけか
          const r = KANJI.ruby(t, +g), strip = (x) => x.replace(/<[^>]+>/g, '');
          const RAW = { 九九: 'くく', 正方形: 'せいほうけい', 長方形: 'ちょうほうけい', 一: 'いち', 万: 'まん', 十: 'じゅう', 百: 'ひゃく', 千: 'せん' };
          const yomi = (x) => strip(x).replace(/九九|正方形|長方形|[一十百千万]/g, (k) => RAW[k]);
          if (yomi(r.replace(/<ruby>.*?<rt>(.*?)<\/rt><\/ruby>/g, '$1')) !== yomi(t)) err('ふりがなが 元の文とちがう');
          if ([...r.replace(/<rt>.*?<\/rt>/g, '')].some((c) => /[一-龥]/.test(c) && !(KANJI.gradeOf(c) >= 1 && KANJI.gradeOf(c) <= +g))) err('習っていない漢字');
          if (/[一-龥]/.test(r.replace(/<ruby>.*?<\/ruby>/g, ''))) err('ふりがなの無い漢字');
        }
        const size = q.choices ? q.choices.length : (html.match(/data-pick=/g) || []).length;
        if (!(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < size)) err('答えが無い');
        if (q.choices && new Set(q.choices.map(String)).size !== size) err('選択肢が重複');
        if (size < 2 || size > 9) err('選択肢の数');
        if (!q.hint) err('ヒントが無い');
        const a = q.choices && plain(q.choices[q.answer]), e = q.formula || q.eq;
        if (e) {
          if (/あまり/.test(e + a)) { const src = /あまり/.test(e) ? e : e.replace('?', a), m = /^(\d+) ÷ (\d+) ＝ (\d+) あまり (\d+)$/.exec(src); if (!m || +m[1] !== m[2] * m[3] + +m[4] || +m[4] >= +m[2]) err('あまりの式がちがう'); }
          else {
            const same = (c) => { const [l, r] = e.replace(/[?□]/, c).split('＝').map(val); return Math.abs(l - r) < 1e-9; };
            if (/[?□]/.test(e)) { if (!same(a)) err('式と答えがあわない'); q.choices.forEach((c, j) => { if (j !== q.answer && same(plain(c))) err('正解が2つある'); }); } else if (!same('')) err('式がなりたたない');
          }
        }
        const b = GEN.blanks(q);
        if (b) { const w = b.parts.filter((p) => p.n).map((p) => p.n); if (!GEN.right(b, w)) err('入力した正解が通らない'); if (GEN.right(b, w.map((x, i) => (i ? x : String(+x + 1))))) err('まちがいの入力が通る'); if (w.length > 2) err('入力欄が多い'); if (w.some((x) => x.includes('.')) && !u.dot) err('小数点ボタンが無い'); forms.add(b.fr ? '分数' : b.parts.map((p) => (p.n ? '[ ]' : p.t)).join('')); typed++; }
        kinds.add(GEN.sign(q)); own.add(GEN.sign(q)); core.add([q.text, q.formula || '', q.eq || '', q.choices ? q.choices[q.answer] : ''].join('|'));
      } catch (x) { err('エラー ' + x.message); }
    } if (t >= u.make.length && N > 300 && own.size < 6) bad.set(`${u.id} ${name(t)}`, `種類が ${own.size}しか ない`); });
    sum += kinds.size; rows.push(`  ${u.id} ${u.title}: 型${u.make.length}＋スペシャル${sp.length} / ちがう問題 ${kinds.size}以上（絵の並びを除くと ${core.size}）`);
  }
  console.log(`${g}年生 ${units.length}単元、ちがう問題 ${sum}以上\n${rows.join('\n')}`);
}
console.log(`\n数字を入力する問題 ${Math.round(typed / total * 100)}%、答えの形: ${[...forms].join(' / ')}`);
console.log(`\n${total} 問を作って点検: ${bad.size ? '\n' + [...bad].map(([k, v]) => `${k}\n    例 ${v}`).join('\n') : '問題なし'}`); process.exit(bad.size ? 1 : 0);

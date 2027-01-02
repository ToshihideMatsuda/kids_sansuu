// 「きょうの ぶん」とほめ言葉の点検: node tools/check-day.js
// 正解しやすさのちがう子が、毎日12問ずつ解いていくのをまねて、組み立てのきまりと、学年が終わるまでの日数を調べる。
const S = require('./load.js'), bad = new Set(), rows = [], fail = (m) => bad.add(m);
const day = (n) => DAY.key(new Date(2027, 0, 1 + n));
for (const [g, units] of Object.entries(S.grades)) for (const rate of [0.6, 0.8, 1]) {
  const rec = {}, info = (u) => { const r = rec[u.id] || { ok: 0, first: 0 }; return { ok: r.ok, got: Math.min(5, r.first), sp: r.sp || [0, 0, 0], at: r.at }; };
  const done = () => units.every((u) => info(u).got === 5 && info(u).sp.every(Boolean)); let d = 0;
  for (; d < 400 && !done(); d++) for (let b = 0; b < 2; b++) {
    const list = DAY.block(units, info), at = `${g}年 ${rate}`, before = units.filter((u) => !info(u).ok), fresh = new Set();
    if (list.length !== DAY.SIZE) fail(`${at}: 1区切りが ${list.length}問`);
    if (list.filter((x) => x.kind === 'review').length > 2) fail(`${at}: 復習が多い`);
    for (const x of list) {
      if (x.kind === 'choose') { if (x.pair.length !== 2 || x.pair[0] === x.pair[1]) fail(`${at}: えらぶ単元が2つでない`); if (x.pair.some((u) => !info(u).ok)) fail(`${at}: やっていない単元を選ばせた`); continue; }
      if (!units.includes(x.unit)) fail(`${at}: 単元が無い`);
      if (x.sp !== undefined && !(x.sp >= 0 && x.sp < 3 && info(x.unit).got === 5 && !info(x.unit).sp[x.sp])) fail(`${at}: 出せないスペシャル`);
      if (before.includes(x.unit)) fresh.add(x.unit);
    }
    if (fresh.size > 1) fail(`${at}: 新しい単元を1区切りに2つ始めた`);
    for (const u of fresh) if (list.filter((x) => x.unit === u).length < 2) fail(`${at}: 新しい単元が1問だけ`);
    for (const x of list) { // 解いたことにする。スペシャルは、ふつうより少し難しい
      const u = x.unit || x.pair[0], r = (rec[u.id] ||= { ok: 0, first: 0 }), ok = GEN.rnd() < (x.sp >= 0 ? rate * 0.9 + (rate === 1) * 0.1 : rate); r.at = day(d);
      if (x.sp >= 0) { if (ok) (r.sp ||= [0, 0, 0])[x.sp] = 1; } else { r.ok++; if (ok) r.first++; }
    }
  }
  if (!done()) fail(`${g}年 ${rate}: 400日でも終わらない`);
  rows.push(`  ${g}年生、1回で正解する割合 ${rate * 100}%: 1日12問で ${d}日`);
}
// ほめ言葉: 子どもに見せる文は漢字なし。生まれつきの力をほめない。続けて同じ言葉を出さない
const NG = /てんさい|あたまが\s*いい|かしこい|さいのう|せかいいち/, said = Object.values(PRAISE.all).flat();
for (const t of said) { if (/[一-龥]/.test(t)) fail('漢字がある: ' + t); if (NG.test(t)) fail('使わないほめ方: ' + t); }
for (const u of Object.values(S.grades).flat()) { if (!PRAISE.home(u)) fail(u.id + ': 声かけが無い'); let prev = ''; for (let i = 0; i < 60; i++) { const t = PRAISE.right(u, { misses: i % 7 === 6, sp: i % 5 === 4 }); if (!t || t === prev) fail(`${u.id}: ほめ言葉が無いか、続いた`); prev = t; } }
const wk = DAY.week(new Date(2027, 0, 3)); if (wk[0] !== '2026-12-28' || wk[6] !== '2027-01-03') fail('週の並びがちがう: ' + wk);
console.log(`${rows.join('\n')}\nほめ言葉 ${new Set(said).size}種類\n${bad.size ? [...bad].join('\n') : '問題なし'}`); process.exit(bad.size ? 1 : 0);

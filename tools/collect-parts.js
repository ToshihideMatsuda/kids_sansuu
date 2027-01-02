// 問題文の声の部品を集めて、「ファイル名 → 読ませる文」の JSON を出す
// 問題は自動で作るので、各単元と特別問題をたくさん作り、出てくることばの切れ端と数字を集める。
//   PER=300 node tools/collect-parts.js   （1単元・1型あたり作る問題数。既定 300）
//   node tools/collect-parts.js かずは てんは   （書いたことばの分だけ出す。録り直し用）
require('./load.js');
require('../js/speech-parts.js');
const S = globalThis.SANSUU, GEN = globalThis.GEN, KANJI = globalThis.KANJI, VP = globalThis.VoiceParts;
const per = +(process.env.PER || 300), out = {};
let skipped = 0;
// 助詞の「は」「へ」は「わ」「え」と書いて読ませる（「かずは」を「かずハ」と読むことがある）。ファイル名は元の字のまま
const NAME = 'か|げつ|すい|もく|きん|サッカー|やきゅう|ダンス|すいえい'; // グラフの問題は「きんはかの」のように、途中に助詞が入る
const voice = (s) => s.replace(new RegExp(`^(${NAME})は(?=(${NAME})の$)`), '$1わ').replace(/は$/, 'わ').replace(/へ$/, 'え');
const only = process.argv.slice(2);
if (only.length) {
  process.stdout.write(JSON.stringify(Object.fromEntries(only.map((s) => ['p-' + VP.hash(s) + '.mp3', voice(s)])), null, 1));
  process.exit(0);
}
const add = (q, grade) => {
  const list = VP.parts(KANJI.ruby(q.text, grade)); // 画面に出すのと同じ、漢字のふりがな付きの文から作る
  if (!list) { skipped++; return; }
  for (const p of list) out[p.file] ||= voice(p.text);
};
for (const [g, units] of Object.entries(S.grades)) for (const u of units) {
  for (let i = 0; i < per / 5; i++) for (const q of GEN.set([u], 5, {})) add(q, +g);
  if (globalThis.SPECIAL && globalThis.SPECIAL[u.id]) for (const t of [0, 1, 2]) for (let i = 0; i < per / 3; i++) add(globalThis.SPECIAL[u.id][t](), +g);
}
// おもちゃのときの声（鍵、宝箱、おもちゃの名前）
require('../js/toys.js');
const REWARD = ['かぎを てにいれたよ', 'たからばこが あいたよ', 'が でてきたよ', ...globalThis.TOYS.map((t) => t.n)];
for (const phrase of REWARD) for (const p of VP.parts(phrase) || []) out[p.file] ||= p.text;
for (const k of Object.keys(VP.NUM)) out['n-' + k + '.mp3'] = VP.NUM[k]; // 数字の読みは、使われなくても全部作る
process.stderr.write(`部品 ${Object.keys(out).length} 個（範囲外の数字で飛ばした問題 ${skipped} 問）\n`);
process.stdout.write(JSON.stringify(out, null, 1));

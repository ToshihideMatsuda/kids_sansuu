// 全データから「音声キー → 読み上げ文」を集めて JSON で出力する
// 問題は自動作問なので対象外（文字だけで声は付けない）。ルナの せりふと説明アニメだけを集める
require('./load.js');
const S = globalThis.SANSUU, out = {};
const put = (k, v) => { if (out[k]) throw new Error('duplicate voice key: ' + k); if (!v) throw new Error('no text: ' + k); out[k] = v; };
for (const [k, v] of Object.entries(S.lines)) put('sys-' + k, v.say);
for (const units of Object.values(S.grades)) for (const u of units) {
  (u.scenes || []).forEach((s, i) => put(`${u.id}-s${i + 1}`, s.say));
}
// 助詞の「は」を「ハ」と読んでしまった文は、録音の台本だけ「わ」と書く
out['g1u05-s3'] = out['g1u05-s3'].replace('いちは、', 'いちわ、');
process.stdout.write(JSON.stringify(out, null, 1));

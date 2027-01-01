// Node のツールから、ブラウザ用のデータをまとめて読み込む（index.html と同じ順番）
for (const f of ['visuals', 'gen', 'data/curriculum', 'data/grade1-make', 'data/grade1', 'data/grade2', 'data/grade3', 'data/special', 'kanji']) require(`../js/${f}.js`);
module.exports = globalThis.SANSUU;

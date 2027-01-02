// Node のツールから、ブラウザ用のデータをまとめて読み込む（index.html と同じ順番）
for (const f of ['visuals', 'gen', 'fig', 'data/curriculum', 'data/grade1-make', 'data/grade1', 'data/grade2', 'data/grade3', 'data/grade4', 'data/grade5', 'data/grade6', 'data/special', 'data/special-upper', 'kanji', 'day', 'praise']) require(`../js/${f}.js`);
module.exports = globalThis.SANSUU;

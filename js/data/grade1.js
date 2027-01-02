/*
 * 小学1年生の単元・説明アニメ・問題データ
 * 準拠: 小学校学習指導要領（平成29年告示）解説 算数編 第3章 第1節 第1学年
 *
 * unit.mext   … 対応する指導事項（A 数と計算 / B 図形 / C 測定 / D データの活用）
 * scenes[]    … 問題の前に流れる説明アニメ。caption=字幕, say=読み上げ文, visual=絵
 * make[]     … 問題の型（js/data/grade1-make.js）。毎回ちがう問題をその場で作る
 * video       … 本物の動画ができたら 'video/xxx.mp4' を書くと、アニメの代わりに再生される。
 */
(function (root) {
  const S = (root.SANSUU = root.SANSUU || { grades: {} });
  S.grades[1] = [
    {
      id: 'g1u01', title: '10までの かず', icon: '🍎', mext: 'A(1)ア(ア)(イ)(ウ)', area: 'A 数と計算',
      scenes: [
        { caption: 'ものの かずを かぞえて みよう！', say: '今日は、ものの数をかぞえてみよう！', visual: { type: 'items', e: '🍓', n: 3 } },
        { caption: 'ひとつずつ ゆびで さして、いち、に、さん、し、ご。', say: 'ひとつずつ、指でさして、いち、に、さん、し、ご。', visual: { type: 'items', e: '🐤', n: 5, number: true, slow: true } },
        { caption: 'ひとつも ない ときは「0」だよ。', say: 'ひとつもないときは、ゼロっていうんだよ。', visual: { type: 'plate', label: '0' } },
      ],
    },
    {
      id: 'g1u02', title: 'なんばんめ・どこかな', icon: '🚩', mext: 'A(1)ア(イ)・B(1)ア(ウ)', area: 'A 数と計算 / B 図形',
      scenes: [
        { caption: 'どうぶつが ならんで いるよ。', say: '動物たちが、並んでいるよ。', visual: { type: 'line', list: ['🐶', '🐱', '🐰', '🐻'] } },
        { caption: 'まえから 1、2、3。うさぎは まえから 3ばんめ。', say: '前から、いち、に、さん。うさぎは、前から三番目だね。', visual: { type: 'line', list: ['🐶', '🐱', '🐰', '🐻'], count: 3 } },
        { caption: 'うえ、した、みぎ、ひだりで ばしょも いえるよ。', say: '上、下、右、左。言葉で、場所も言えるよ。', visual: { type: 'arrows' } },
      ],
    },
    {
      id: 'g1u03', title: 'いくつと いくつ', icon: '🔟', mext: 'A(1)ア(エ)', area: 'A 数と計算',
      scenes: [
        { caption: 'かずは ふたつに わけられるよ。', say: '数は、二つに分けられるんだよ。', visual: { type: 'split', total: 5, a: 0 } },
        { caption: '5は、1と 4。', say: '五は、一と、四。', visual: { type: 'split', total: 5, a: 1, show: true } },
        { caption: '5は、2と 3。いろいろな わけかたが あるね。', say: '五は、二と、三。いろいろな分け方があるね。', visual: { type: 'split', total: 5, a: 2, show: true } },
      ],
    },
    {
      id: 'g1u04', title: 'たしざん', icon: '🐤', mext: 'A(2)ア(ア)(イ)(ウ)', area: 'A 数と計算',
      scenes: [
        { caption: 'ひよこが 2わ いるよ。', say: 'ひよこが、二羽いるよ。', visual: { type: 'groups', e: '🐤', a: 2, b: 0 } },
        { caption: 'そこへ 1わ やって きた！ みんなで 3わ。', say: 'そこへ、いちわ、やってきた！みんなで、さんわになったね。', visual: { type: 'groups', e: '🐤', a: 2, b: 1, come: true } },
        { caption: 'これが たしざん。「2 たす 1 は 3」', say: 'これが、たし算。に、たす、いちは、さん。', visual: { type: 'formula', parts: ['2', '＋', '1', '＝', '3'] } },
      ],
    },
    {
      id: 'g1u05', title: 'ひきざん', icon: '🎈', mext: 'A(2)ア(ア)(イ)(ウ)', area: 'A 数と計算',
      scenes: [
        { caption: 'ふうせんが 4つ あるよ。', say: '風船が、四つあるよ。', visual: { type: 'away', e: '🎈', n: 4, x: 0 } },
        { caption: 'あっ、1つ とんで いった！ のこりは 3つ。', say: 'あっ、一つ飛んでいっちゃった！残りは、三つだね。', visual: { type: 'away', e: '🎈', n: 4, x: 1 } },
        { caption: 'これが ひきざん。「4 ひく 1 は 3」', say: 'これが、ひき算。よん、ひく、いちは、さん。', visual: { type: 'formula', parts: ['4', '−', '1', '＝', '3'] } },
      ],
    },
    {
      id: 'g1u06', title: 'くらべっこ', icon: '✏️', mext: 'C(1)ア(ア)(イ)', area: 'C 測定',
      scenes: [
        { caption: 'ながさを くらべる ときは、はしを そろえるよ。', say: '長さをくらべるときは、端をそろえるよ。', visual: { type: 'pencils', list: [5, 8] } },
        { caption: 'みずの かさは、おなじ コップで なんばい かな？', say: '水のかさは、同じコップで、なんばいになるか、かぞえよう。', visual: { type: 'cups', list: [2, 3] } },
        { caption: 'ひろさは、ますの かずで くらべられるよ。', say: '広さは、ますの数で、くらべられるよ。', visual: { type: 'area', list: [4, 6] } },
      ],
    },
    {
      id: 'g1u07', title: 'えで せいり', icon: '📊', mext: 'D(1)ア(ア)', area: 'D データの活用',
      scenes: [
        { caption: 'くだものが ばらばら。かぞえにくいね。', say: '果物が、ばらばら。これだと、かぞえにくいね。', visual: { type: 'scatter', list: ['🍎', '🍌', '🍎', '🍇', '🍌', '🍎'] } },
        { caption: 'おなじ なかまで、きれいに ならべて みよう。', say: '同じ仲間で、きれいに並べてみよう。', visual: { type: 'chart', list: [['🍎', 3], ['🍌', 2], ['🍇', 1]] } },
        { caption: 'たかさを みれば、どれが おおいか すぐ わかる！', say: '高さを見れば、どれが多いか、すぐわかるね！', visual: { type: 'chart', list: [['🍎', 3], ['🍌', 2], ['🍇', 1]], top: 0 } },
      ],
    },
    {
      id: 'g1u08', title: 'おおきな かず', icon: '💯', mext: 'A(1)ア(ウ)(オ)(カ)(キ)', area: 'A 数と計算',
      scenes: [
        { caption: 'たくさん ある ときは、10ずつ まとめよう。', say: 'たくさんあるときは、じゅうずつ、まとめよう。', visual: { type: 'sticks', tens: 1, ones: 0 } },
        { caption: '10の たばが 2つと、ばらが 3つ。', say: 'じゅうの束が二つと、ばらが三つ。', visual: { type: 'sticks', tens: 2, ones: 3 } },
        { caption: '「23」。2が 十のくらい、3が 一のくらいだよ。', say: 'にじゅうさん、だね。にが、じゅうのくらい。さんが、いちのくらいだよ。', visual: { type: 'places', tens: 2, ones: 3 } },
      ],
    },
    {
      id: 'g1u09', title: 'とけい', icon: '⏰', mext: 'C(2)ア(ア)', area: 'C 測定',
      scenes: [
        { caption: 'みじかい はりは「なんじ」。', say: '短い針は、何時、を教えてくれるよ。', visual: { type: 'clock', h: 2, m: 0, focus: 'h' } },
        { caption: 'ながい はりが 12を さすと「ちょうど」。2じだね。', say: '長い針が、じゅう二をさすと、ちょうど。これは、二時だね。', visual: { type: 'clock', h: 2, m: 0, focus: 'm', label: '2じ' } },
        { caption: 'ながい はりが 6を さすと「はん」。2じはん！', say: '長い針が、六をさすと、半。これは、二時半だよ。', visual: { type: 'clock', h: 2, m: 30, focus: 'm', label: '2じはん' } },
      ],
    },
    {
      id: 'g1u10', title: '10より おおきい けいさん', icon: '🚀', mext: 'A(2)ア(ウ)(エ)', area: 'A 数と計算',
      scenes: [
        { caption: '9 たす 3 は いくつかな？', say: '九たす三は、いくつかな？', visual: { type: 'frame', a: 9, b: 3 } },
        { caption: '3から 1つ もらうと、9が 10に なるよ。', say: '三から一つもらうと、九がじゅうになるよ。', visual: { type: 'frame', a: 9, b: 3, move: true } },
        { caption: '10と 2で 12。10を つくるのが コツ！', say: 'じゅうと、二で、じゅう二。じゅうを作るのが、コツだよ！', visual: { type: 'formula', parts: ['9', '＋', '3', '＝', '12'] } },
      ],
    },
    {
      id: 'g1u11', title: 'かたち あそび', icon: '🧊', mext: 'B(1)ア(ア)(イ)', area: 'B 図形',
      scenes: [
        { caption: 'みの まわりには、いろいろな かたちが あるよ。', say: '身の回りには、いろいろな形があるよ。', visual: { type: 'solids', list: ['box', 'can', 'ball'] } },
        { caption: 'ボールは、どこから みても まるい。よく ころがるね。', say: 'ボールは、どこから見ても、まんまる。よく転がるね。', visual: { type: 'solids', list: ['ball'], roll: true } },
        { caption: 'さんかくを ならべると、ほかの かたちも つくれるよ。', say: '三角を並べると、ほかの形も作れるよ。', visual: { type: 'tiles', shape: 'big' } },
      ],
    },
  ];

  for (const u of S.grades[1]) u.make = root.MAKE1[u.id];

  // 単元によらない ルナの せりふ
  S.lines = {
    hello: { text: 'こんにちは！ わたしは ルナ。いっしょに さんすうの ほしを あつめよう！', say: 'こんにちは！わたしは、ルナ。一緒に、算数の星を集めよう！' },
    choose: { text: 'どの ほしに いって みる？', say: 'どの星に、行ってみる？' },
    start: { text: 'それじゃあ、もんだいに ちょうせん！', say: 'それじゃあ、問題に挑戦！' },
    praise1: { text: 'せいかい！ すごい！', say: '正解！すごーい！' },
    praise2: { text: 'やったね！ ほしを ゲット！', say: 'やったね！星をゲット！' },
    praise3: { text: 'だいせいかい！ そのちょうし！', say: '大正解！その調子！' },
    praise4: { text: 'よく できました！', say: 'よくできました！' },
    praise5: { text: 'ぴんぽーん！ よく かんがえたね！', say: 'ピンポーン！よく考えたね！' },
    retryok: { text: 'できたね！ さいごまで がんばったね！', say: 'できたね！最後まで、よく頑張ったね！' },
    oops1: { text: 'おしい！ もう いちど みて みよう。', say: 'おしい！もう一度、見てみよう。' },
    oops2: { text: 'だいじょうぶ。ゆっくり かんがえよう。', say: '大丈夫。ゆっくり考えよう。' },
    tryagain: { text: 'まちがえちゃったね。 こたえを みて、 また ちょうせん してね。', say: 'まちがえちゃったね。答えを見て、また挑戦してね。' },
    clear: { text: 'ぜんぶ できたね！ あつめた ほしが よぞらで ひかって いるよ！', say: '全部できたね！集めた星が、夜空で光っているよ！' },
    soon: { text: 'この がくねんは じゅんびちゅう。たのしみに まっててね！', say: 'この学年は、準備中。楽しみに待っててね！' },
  };
  if (typeof module !== 'undefined') module.exports = S;
})(globalThis);

/* 「きょうの ぶん」の組み立て。6問を1区切りとして、復習 → 新しい問題 → えらぶ問題 の順に並べる。
   画面や記録にはさわらない（記録は info(unit) で受け取る）ので、tools/check-day.js で点検できる。 */
(function (root) {
  const { some, shuffle, pick } = root.GEN, SIZE = 6, AMOUNTS = [6, 12, 18];
  const pad = (n) => String(n).padStart(2, '0'), key = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; // 端末の日付（YYYY-MM-DD）
  // 今週の月曜から日曜まで
  const week = (d = new Date()) => Array.from({ length: 7 }, (_, i) => key(new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7 + i)));

  // info(u) = { ok: 正解した数, got: ふつうの星の数(0〜5), sp: [3つの型が解けたか], at: 最後に正解した日 }
  // 返すもの: { kind: 'review' | 'new', unit, sp?: スペシャルの型の番号 } か { kind: 'choose', pair: [単元, 単元] } を6つ
  function block(units, info) {
    const all = units.map((u) => ({ u, ...info(u) })), tried = all.filter((x) => x.ok), left = all.filter((x) => x.got < 5 || !x.sp.every(Boolean));
    // 復習: いま進めている単元のほかで、前にやった日が古いものから2問
    const review = shuffle(tried.filter((x) => x !== left[0])).sort((a, b) => ((a.at || '') < (b.at || '') ? -1 : (a.at || '') > (b.at || '') ? 1 : 0)).slice(0, 2);
    // えらぶ: やったことのある単元を2つ見せて、好きなほうを選ばせる（復習と重ならないものを先に）
    const pair = tried.length < 2 ? [] : [...shuffle(tried.filter((x) => !review.includes(x))), ...shuffle(review)].slice(0, 2);
    const room = SIZE - review.length - (pair.length ? 1 : 0), fresh = [];
    const full = () => fresh.length >= room, types = (x) => [0, 1, 2].filter((t) => !x.sp[t] && !fresh.some((f) => f.unit === x.u && f.sp === t));
    let started = false; // 初めての単元を始めるのは、1区切りに1つまで
    for (const x of left) {
      if (full()) break;
      if (!x.ok) { if (started || (fresh.length && room - fresh.length < 2)) break; started = true; } // 1問だけのために、新しい単元は始めない
      if (x.got >= 5) fresh.push({ kind: 'new', unit: x.u, sp: types(x)[0] }); // スペシャルは1単元につき1問ずつ。解けなくても、次の単元へ進める
      else for (let i = x.got; i < 5 && !full(); i++) fresh.push({ kind: 'new', unit: x.u });
    }
    for (const x of left) if (x.got >= 5) for (const t of types(x)) if (!full()) fresh.push({ kind: 'new', unit: x.u, sp: t });
    while (!full()) fresh.push({ kind: 'new', unit: left.length ? left[0].u : pick(all).u }); // 余ったら練習
    fresh.sort((a, b) => (a.sp >= 0) - (b.sp >= 0)); // スペシャルは後ろへ
    return [...review.map((x) => ({ kind: 'review', unit: x.u })), ...fresh, ...(pair.length ? [{ kind: 'choose', pair: pair.map((x) => x.u) }] : [])];
  }
  root.DAY = { SIZE, AMOUNTS, key, week, block };
})(globalThis);

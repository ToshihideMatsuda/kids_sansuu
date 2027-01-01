/* 学年の一覧。地図のタブに、この順番と絵で出る。単元と問題は js/data/gradeN.js が本体。 */
(function (root) {
  const S = (root.SANSUU = root.SANSUU || { grades: {} });
  S.curriculum = [{ grade: 1, icon: '🌙' }, { grade: 2, icon: '🪐' }, { grade: 3, icon: '☄️' }, { grade: 4, icon: '🛰️' }, { grade: 5, icon: '🚀' }, { grade: 6, icon: '🌌' }];
})(globalThis);

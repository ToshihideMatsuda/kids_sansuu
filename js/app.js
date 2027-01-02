/* 画面の流れ: タイトル → 入り口の3画面（きょうの ぶん ⇔ ほしの ちず ⇔ おもちゃコレクション。横のスワイプで行き来する）。
   きょうの ぶん → 問題（6問ずつ）→ きょう できた こと。ほしの ちず → 説明アニメ → 問題 → クリア。ほかに「おうちの方へ」。 */
(function () {
  const S = globalThis.SANSUU, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $('#app'), fx = $('#fx'), SET = 5; // 1回に出す問題数
  const ICON = {
    home: '<svg viewBox="0 0 24 24"><path d="M12 3 2.5 11.5h3V20h5v-5.5h3V20h5v-8.5h3z"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg>', pause: '<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
    voice: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9z"/><path class="wave" d="M15 8.5a4.5 4.5 0 0 1 0 7M17.5 5.5a8.5 8.5 0 0 1 0 13"/><path class="cut" d="m15.5 9 6 6m0-6-6 6"/></svg>',
    read: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9z"/><path class="wave" d="M15.5 8.5a4.5 4.5 0 0 1 0 7M18 5.5a8.5 8.5 0 0 1 0 13"/></svg>', // 問題文を読むスピーカー
    rub: '<svg viewBox="0 0 24 24"><path d="M14.6 3.6a2 2 0 0 1 2.8 0l3 3a2 2 0 0 1 0 2.8L11.800 18H7.200l-3.600-3.600a2 2 0 0 1 0-2.800z" fill="#ff9db0"/><path d="m9 9.200 5.800 5.800-3 3H7.200l-3.600-3.600a2 2 0 0 1 0-2.800z" fill="#fff" stroke="#8fa0d8" stroke-width="1.200"/><path d="M4 21h16" stroke="#8fa0d8" stroke-width="1.800" stroke-linecap="round"/></svg>',
    star: '<svg class="star" viewBox="0 0 24 24"><path d="m12 2 3 6.5 7 .9-5.2 4.9 1.3 7L12 17.9 5.9 21.3l1.3-7L2 9.4l7-.9z"/></svg>',
  };

  /* ---- 記録（この端末の中だけに保存） ---- */
  const KEY = 'sansuu-progress';
  const blank = () => ({ stars: 0, units: {}, recent: {}, best: {}, toys: {}, gift: 0, day: null, days: [], grade: 1 }); // toys[id] = もらったおもちゃの数。gift = まだおもちゃにしていない正解の数。day = きょうの ぶん（newDay）。days = 問題を解いた日。grade = 最後に選んだ学年。units[id].at = 最後に正解した日 // best[学年] = おまかせ（3分）で解いた最多の数 // units[id] = { ok: 正解数, first: 1回で正解した数 }
  let P = blank();
  try { P = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch {}
  for (const [id, r] of Object.entries(P.solved || {})) { const u = (P.units[id.split('-')[0]] ||= { ok: 0, first: 0 }); u.ok++; if (r.first) u.first++; } // 前の版の記録を引きつぐ
  delete P.solved; delete P.seen;
  // 保護者モード: 全学年を開け、何も記録しない。変数だけに持つので、読みこみ直すと必ず切れる
  let free = false, kept = null; const freeRecent = {}; // kept: お試しの記録を使っている間、本物の記録をよけておく場所
  const trial = (on) => { if (kept) { P = kept; kept = null; } if (on && free) { kept = P; P = { ...blank(), recent: freeRecent }; } };
  // きょうの ぶん: goal = 何問やるか（まだ選んでいなければ 0）、n = 解いた数、did[単元] = 解いた数、retry = 考え直して正解した数、sp = スペシャルを解いた数、stars = 新しい星。日が変わると新しくなる
  const newDay = () => ({ d: DAY.key(), goal: 0, n: 0, did: {}, retry: 0, sp: 0, stars: 0 }); let freeDay = null; // freeDay: 保護者モードの分。保存しない
  const dayNow = () => { const now = free ? freeDay : P.day, s = now?.d === DAY.key() ? now : newDay(); if (free) freeDay = s; else P.day = s; return s; };
  const save = () => { if (kept) return; try { localStorage.setItem(KEY, JSON.stringify(P)); } catch {} };
  const rec = (u) => P.units[u.id] || { ok: 0, first: 0 }, got = (u) => Math.min(SET, rec(u).first), isClear = (u) => got(u) === SET; // 星は、1回で正解した数で数える（まちがえてからの正解は、正解した数には入るが星にはならない）
  // 星は、単元ごとに ふつう5つ＋スペシャル3つの枠。1つの枠は1回だけ増え、同じ単元を何度解いても増えない。sp = 3つの型のうち自分の力で解けたもの
  const spDone = (u) => [0, 1, 2].map((t) => !!rec(u).sp?.[t]), add = (g, f) => (S.grades[g] || []).reduce((a, u) => a + f(u), 0);
  const seen = (u) => isClear(u) || !!rec(u).sp; // スペシャルの枠が見えているか。ふつうの星が5つそろっていなくても、スペシャルが1度出た単元は見せる
  const stars = (g = grade) => add(g, got), reds = (g = grade) => add(g, (u) => spDone(u).filter(Boolean).length), max = (g = grade) => S.grades[g].length * SET, open = (g = grade) => add(g, (u) => seen(u) * 3); // open = 枠が見えているスペシャルの数

  // 学年は、前の学年までの全単元で ふつうの星5つと スペシャルの星3つがそろうと開く。blocker = まだ終わっていない、いちばん下の学年（無ければ undefined）
  const isDone = (u) => isClear(u) && spDone(u).every(Boolean);
  const blocker = (g) => (free ? undefined : Object.keys(S.grades).map(Number).find((x) => x < g && !S.grades[x].every(isDone)));

  /* ---- 画面の拡大・縮小を止める ---- */
  // iPad の Safari は viewport の指定だけでは止まらないので、2本指の操作も止める。ctrlKey 付きの wheel はトラックパッドのつまむ操作
  for (const t of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(t, (e) => e.preventDefault(), { passive: false });
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });
  document.addEventListener('wheel', (e) => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });

  /* ---- 共通部品 ---- */
  let run = 0, grade = S.grades[P.grade] ? P.grade : 1, tickId = 0; // run: 画面が変わったら古い処理を止めるための番号
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const luna = (text = '', top = '') => `<div class="guide">${top}<p class="bubble" aria-live="polite">${text}</p>${Luna.svg()}</div>`;
  const speak = (key, text, { mood, bubble = text } = {}) => {
    const here = $('.page.now', app) || app, el = $('.luna', here), b = $('.bubble', here); // 入り口の3画面では、今いる画面の案内役
    if (b && bubble) b.innerHTML = bubble;
    if (el && mood !== undefined) Luna.mood(el, mood);
    return Sound.say(key, text, (on) => el?.classList.toggle('talk', on));
  };
  // 録音はルナの声。なまえを言う hello だけは、ソラのときは字だけにする
  const words = (k) => (k === 'hello' && Luna.who === 'sora' ? S.lines.hello.text.replace('わたしは ルナ', 'ぼくは ソラ') : S.lines[k].text);
  const line = (k, opt) => speak(k === 'hello' && Luna.who === 'sora' ? '' : 'sys-' + k, words(k), opt);
  const setWho = (w) => { Luna.who = w; try { localStorage.setItem('sansuu-who', w); } catch {} };
  try { const w = localStorage.getItem('sansuu-who'); if (Luna.names[w]) Luna.who = w; } catch {} // 選んだ案内役は端末に残る
  const whoButtons = () => `<div class="who" role="radiogroup" aria-label="だれと いっしょに あそぶ？">${Object.entries(Luna.names).map(([w, n]) => `<button role="radio" aria-checked="${w === Luna.who}" data-who="${w}">${Luna.svg(w)}<b>${n}</b></button>`).join('')}</div>`;
  const count = () => (kept ? '<small class="nolog">保護者モード<br>記録しません</small>' : `<small>${grade}ねん</small><span>${ICON.star}<b>${stars()}</b><em>/${max()}</em></span>${open() ? `<span class="sp">${kira(true)}<b>${reds()}</b><em>/${open()}</em></span>` : ''}`);
  const K = (html) => KANJI.ruby(html, grade); // 問題文とヒントは、学年までに習う漢字にふりがなを付けて出す
  const counter = () => `<div class="counter" aria-label="${grade}ねんせいの ほし">${count()}</div>`;
  // 単元の星の並び。地図と問題の画面で同じものを出す。now = いま解いている枠
  const five = (u, now) => Array.from({ length: SET }, (_, i) => `<i class="${i < got(u) ? 'on' : ''} ${i === now ? 'now' : ''}">${ICON.star}</i>`).join('');
  const three = (u, now, cls = '') => spDone(u).map((on, i) => kira(on, `${i + SET === now ? 'now' : ''} ${cls}`, i)).join('');
  const kira = (on, cls = '', i = 0) => `<i class="kira ${on ? 'on' : ''} ${cls}" style="--d:${i * 200}ms">${ICON.star}</i>`; // スペシャルのキラキラの星
  // 問題文の読み上げ。「こえ」がオンなら問題が出たときに必ず読み、「よむ」を押すともう一度読む。答えたとき・画面が変わったとき・「こえ」を切ったときは止める
  let reading = 0, ducked = false;
  const loud = () => { if (ducked) Sound.duck(ducked = false); };
  const stopReading = () => { reading++; VoiceParts.stop(); if ('speechSynthesis' in window) speechSynthesis.cancel(); loud(); };
  const readAloud = (text) => { // ルナの声の部品で読む。部品が足りないときだけ、端末の読み上げ
    stopReading(); const my = reading, end = () => { if (my === reading) loud(); }; Sound.duck(ducked = true);
    if (VoiceParts.say(text, end)) return;
    if (!('speechSynthesis' in window)) return end();
    const u = new SpeechSynthesisUtterance(VoiceParts.speakable(text)); u.lang = 'ja-JP'; u.rate = 0.85; u.onend = u.onerror = end;
    speechSynthesis.speak(u);
  };
  // 画面を消さない（iPad の自動ロックで暗くならないように）。画面にふれたとき・戻ったときに取り直す
  let wake = null, asking = false;
  const keepAwake = async () => {
    if (wake || asking || document.visibilityState !== 'visible' || !('wakeLock' in navigator)) return;
    asking = true;
    try { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } catch {} finally { asking = false; }
  };
  document.addEventListener('pointerdown', keepAwake);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopReading(); keepAwake(); });
  keepAwake();

  function screen(name, html) { run++; Sound.stop(); stopReading(); fx.replaceChildren(); app.className = name; document.body.classList.toggle('free', free); app.innerHTML = html; app.scrollTop = 0; voiceButton(); paintSky(); return run; }
  function voiceButton() { // ルナの声のオン・オフ。どの画面でも上に出しておく
    const b = document.createElement('button'), draw = () => { b.setAttribute('aria-checked', Sound.voiceOn); b.innerHTML = `${ICON.voice}<span>こえ</span>`; const v = $('video', app); if (v) v.muted = !Sound.voiceOn; };
    b.className = 'voice'; b.setAttribute('role', 'switch'); b.setAttribute('aria-label', 'あんないの こえ');
    b.addEventListener('click', () => { Sound.unlock(); Sound.set('voice', !Sound.voiceOn); if (!Sound.voiceOn) stopReading(); draw(); $('.switch[data-k=voice]', app)?.setAttribute('aria-checked', Sound.voiceOn); });
    draw(); ($(':scope > header', app) || app).append(b);
  }
  const on = (sel, fn) => $$(sel, app).forEach((b) => b.addEventListener('click', (e) => { Sound.unlock(); fn(e, b); }));

  function paintSky() { // 集めた星の数だけ、空に金色の星がふえる
    if (kept) return;
    const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
    const dot = (i, cls, size) => `<i class="${cls}" style="left:${(rnd(i, 1) * 100).toFixed(1)}%;top:${(rnd(i, 2) * 100).toFixed(1)}%;--s:${size}px;animation-delay:-${(rnd(i, 3) * 4).toFixed(1)}s"></i>`;
    $('#sky').innerHTML = Array.from({ length: 46 }, (_, i) => dot(i + 900, 'dust', 2 + Math.round(rnd(i, 4) * 2))).join('') + Array.from({ length: Math.min(stars(), 200) }, (_, i) => dot(i + 1, 'won', 13 + Math.round(rnd(i, 5) * 12))).join('') + Array.from({ length: Math.min(reds(), 100) }, (_, i) => dot(i + 401, 'won kira', 17 + Math.round(rnd(i, 6) * 12))).join('');
  }

  const VERSION = 'v' + $('meta[name=version]').content; // 番号は index.html に書く

  /* ---- タイトル ---- */
  function title() {
    screen('title', `<div class="hero"><h1><span>${Luna.names[Luna.who]}の</span>ほしの さんすう</h1><p class="ask-who">だれと いっしょに あそぶ？</p>${whoButtons()}<button class="big go" id="start">${ICON.play}はじめる</button><small>おとが でます</small></div>${Luna.svg()}<small class="ver">${VERSION}</small>`);
    on('[data-who]', (_, b) => { Sound.sfx.tap(); setWho(b.dataset.who); title(); });
    on('#start', () => { Sound.sfx.star(); nextGrade(); hub('today', true); });
  }

  /* ---- 入り口の3画面。左から きょうの ぶん・ほしの ちず・おもちゃコレクション。横のスワイプで行き来し、下の帯でいま いる 所を見せる ---- */
  const PAGES = [['today', '☀️', 'きょうの ぶん'], ['home', '⭐', 'ほしの ちず'], ['toys', '🧸', 'おもちゃ<wbr><span>コレクション</span>']];
  const home = () => hub('home');
  function hub(name, first) { // name: はじめに見せる画面。first: タイトルから来たとき
    trial(false); if (blocker(grade)) grade = blocker(grade);
    const parts = [todayPage(first), mapPage(), toysPage()]; // { html, bind: 画面に出したあとの準備, come: スワイプで来たとき }
    let at = PAGES.findIndex(([p]) => p === name), width = 0, timer = 0;
    const my = screen('hub', `<div class="pager">${PAGES.map(([p], i) => `<section class="page ${p === 'today' ? 'result today' : p}">${parts[i].html}</section>`).join('')}</div>
      <nav class="where" aria-label="いま いる ところ"><i></i>${PAGES.map(([, e, t], i) => `<button data-page="${i}"><b>${e}</b><span>${t}</span></button>`).join('')}</nav>`);
    const pager = $('.pager', app), bar = $('.where', app), pages = $$('.page', app), tabs = $$('[data-page]', bar);
    const mark = () => { const x = pager.scrollLeft / pager.clientWidth; bar.style.setProperty('--at', x); tabs.forEach((b, i) => b.setAttribute('aria-current', i === Math.round(x) ? 'page' : 'false')); }; // 帯の印は、指の動きに付いて動く
    const stay = (i) => { at = i; pages.forEach((p, j) => { p.inert = j !== i; p.classList.toggle('now', j === i); }); };
    const come = (i) => { if (i === at) return; Sound.stop(); stopReading(); stay(i); parts[i].come?.(); };
    const place = () => { if (pager.clientWidth === width) return; width = pager.clientWidth; pager.scrollLeft = at * width; mark(); }; // 端末の向きを変えても、同じ画面にいる
    stay(at); place(); new ResizeObserver(place).observe(pager);
    pager.addEventListener('scroll', () => { // 動きが止まり、どれかの画面にぴったり合ったら「来た」とみなす
      mark(); clearTimeout(timer);
      timer = setTimeout(() => { if (run !== my) return; const x = pager.scrollLeft / pager.clientWidth, i = Math.round(x); if (Math.abs(x - i) < 0.02) come(i); }, 120);
    }, { passive: true });
    Sound.bgm('home');
    on('[data-page]', (_, b) => { const i = +b.dataset.page; Sound.sfx.tap(); come(i); pager.scrollTo({ left: i * pager.clientWidth, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); });
    for (const p of parts) p.bind?.(my);
    if (name === 'home') parts[at].come();
  }

  /* ---- 星の地図 ---- */
  function mapPage() {
    const units = S.grades[grade];
    const next = units.find((u) => !isClear(u)) || units.find((u) => !isDone(u)); // つぎに解く単元。ふつうの星が全部そろったら、スペシャルが残る単元
    const html = `<header><div class="grades" role="tablist">${S.curriculum.filter((c) => S.grades[c.grade]).map((c) => `<button role="tab" aria-selected="${c.grade === grade}" ${blocker(c.grade) ? 'aria-disabled="true"' : ''} data-grade="${c.grade}">${blocker(c.grade) ? '🔒' : c.icon} ${c.grade}ねん</button>`).join('')}</div>${counter()}<button class="parents">おうちの方へ</button></header>
      <div class="mapwrap">${luna(words('choose'), `<div class="tools"><button class="pill mix">🌈 おまかせ</button><button class="freesw" role="switch" aria-checked="${free}"><span></span>保護者モード</button></div>`)}
      <div class="map">${units.map((u) => `<div class="unit"><button class="planet ${isClear(u) ? 'clear' : ''} ${u === next ? 'next' : ''}" data-unit="${u.id}"><span class="orb">${u.icon}</span><b>${u.title}</b><span class="stars" aria-label="${got(u)}こ クリア">${five(u)}</span>${seen(u) ? `<span class="stars" aria-label="スペシャル ${spDone(u).filter(Boolean).length}こ クリア">${three(u)}</span>` : ''}</button></div>`).join('')}</div></div>`;
    const bind = () => {
      const tabs = $('.grades', app), cur = $('[aria-selected="true"]', tabs); tabs.scrollLeft = cur.offsetLeft - tabs.offsetLeft - (tabs.clientWidth - cur.offsetWidth) / 2; // スマホで、選んだ学年を見える所へ
      on('[data-grade]', (_, b) => { const g = blocker(+b.dataset.grade); if (g) { Sound.sfx.oops(); locked(g); return; } Sound.sfx.tap(); grade = +b.dataset.grade; if (!free) { P.grade = grade; save(); } home(); });
      on('[data-unit]', (_, b) => { Sound.sfx.tap(); begin(units.find((u) => u.id === b.dataset.unit)); });
      on('.mix', () => { Sound.sfx.tap(); quiz(units, true); });
      on('.parents', () => gate(parents));
      on('.freesw', () => { Sound.sfx.tap(); if (free) { free = false; home(); } else gate(() => { free = true; freeDay = null; home(); }, true); }); // 切るときはパスコード不要
    };
    return { html, bind, come: () => line('choose', { mood: '' }) };
  }
  function locked(g) { // まだ開いていない学年をおしたとき
    const c = document.createElement('div'), left = [[max(g) - stars(g), 'ほし'], [S.grades[g].length * 3 - reds(g), 'キラキラの ほし']].filter(([n]) => n).map(([n, t]) => `${t} ${n}こ`).join('と、<br>'); c.className = 'appear locked'; c.setAttribute('role', 'status');
    c.innerHTML = `<div>🔒</div><b>${g}ねんせいの もんだいを<br>ぜんぶ おわらせてね！</b><p>あと ${left} だよ</p>`; fx.replaceChildren(c);
    setTimeout(() => c.classList.add('bye'), 2600); setTimeout(() => c.remove(), 3000);
  }

  /* ---- きょうの ぶん。6問で1区切り。区切りごとにほめて、続けるか終わるかを子どもが決める ---- */
  const pips = (total, n, label = `${total}もんちゅう ${n}もん できた`) => `<div class="pips" role="img" aria-label="${label}">${Array.from({ length: total }, (_, i) => `<i class="${i < n ? 'on' : i === n ? 'now' : ''}"></i>`).join('')}</div>`;
  const weekRow = () => { // 来た日の印。続いた日数は出さず、休んだ日も責めない
    if (free) return ''; const now = DAY.key();
    return `<div class="week"><span>きた ひ</span>${DAY.week().map((d, i) => `<i class="${P.days.includes(d) ? 'on' : ''} ${d === now ? 'now' : ''}">${'げかすもきどに'[i]}</i>`).join('')}</div>`;
  };
  const unitOf = (id) => S.grades[+id[1]]?.find((u) => u.id === id), most = (s) => Object.keys(s.did).sort((a, b) => s.did[b] - s.did[a]).map(unitOf).filter(Boolean); // most = きょう多く解いた単元から
  const todayNote = () => { const s = P.day?.d === DAY.key() ? P.day : null, u = s && most(s)[0]; return u ? `「きょうの ぶん」で ${s.n}問 解きました${s.retry ? `（まちがえてから考え直して正解: ${s.retry}回）` : ''}。${PRAISE.home(u)}` : '「きょうの ぶん」は、まだ解いていません。'; };
  const nextGrade = () => { if (!free) { while (S.grades[grade].every(isDone) && S.grades[grade + 1]) grade++; P.grade = grade; } }; // 学年がぜんぶ終わっていたら、次の学年へ
  function todayPage(first) { // きょうの ぶんの入り口。first: タイトルから来たとき
    const s = dayNow(), fin = s.goal && s.n >= s.goal, hi = PRAISE.hello(); let goal = DAY.AMOUNTS[1];
    const names = ['ちょっと', 'いつもの', 'たっぷり'];
    const html = `<div class="medal"><h2>${fin ? 'きょうの ぶん、できたね！' : s.n ? 'きょうの つづき' : 'きょうは なんもん やる？'}</h2>${s.n ? pips(s.goal, s.n) : `<div class="amounts" role="radiogroup" aria-label="なんもん やる？">${DAY.AMOUNTS.map((n, i) => `<button role="radio" aria-checked="${n === goal}" data-goal="${n}"><b>${n}</b>もん<small>${names[i]}</small></button>`).join('')}</div>`}
      <button class="big go" id="go">${ICON.play}${fin ? 'もっと やる' : s.n ? 'つづける' : 'はじめる'}</button>${weekRow()}</div>${luna(hi)}`;
    const bind = (my) => {
      on('[data-goal]', (_, b) => { Sound.sfx.tap(); goal = +b.dataset.goal; $$('[data-goal]', app).forEach((x) => x.setAttribute('aria-checked', x === b)); });
      on('#go', () => { Sound.sfx.star(); nextGrade(); if (!s.n) s.goal = goal; daily(s); });
      if (first) line('hello', { mood: 'happy' }).then(() => { if (run === my) $('.today .bubble', app).innerHTML = hi; }); // あいさつのあとは、来てくれたことをよろこぶ
    };
    return { html, bind, come: () => { if (s.d !== DAY.key()) hub('today'); } }; // 開いたまま日が変わっていたら、新しい日の分にする
  }
  function daily(s) { // つぎの区切りまで解く。途中でやめていたら、残りの分だけ
    trial(false); while (s.n >= s.goal) s.goal += DAY.SIZE; save();
    const units = S.grades[grade], plan = DAY.block(units, (u) => ({ ok: rec(u).ok, got: got(u), sp: spDone(u), at: rec(u).at })).slice(s.n % DAY.SIZE);
    quiz(units, false, { s, plan });
  }
  const toyLine = (toys) => toys.map((t) => `<li><span>${t.e}</span>${t.n}が でて きた！</li>`).join('');
  function rest(s, toys) { // 区切り。ほめて、続けるか聞く
    screen('result today', `<div class="medal"><h2>${s.n * 2 === s.goal ? 'はんぶんまで きたよ！' : `${s.n}もん できたよ！`}</h2>${pips(s.goal, s.n)}<ul class="did"><li><span>⭐</span>${s.retry ? 'まちがえても、かんがえなおした' : PRAISE.did(most(s)[0])}</li>${toyLine(toys)}</ul>
      <button class="big go" id="go">${ICON.play}つづける</button><div class="btns"><button class="pill" id="stop">きょうは ここまで</button></div></div>${luna()}`);
    Sound.sfx.good(); confetti(40); line('praise4', { mood: 'happy', bubble: PRAISE.rest() });
    on('#go', () => { Sound.sfx.star(); daily(s); }); on('#stop', () => { Sound.sfx.tap(); dayEnd(s, []); });
  }
  function dayEnd(s, toys) { // おしまい。きょう できた ことを3つ言って、気持ちよく終わる
    const us = most(s), did = [us[0] && [us[0].icon, PRAISE.did(us[0])], s.retry && ['💪', `${s.retry}かい、あきらめずに かんがえなおした`], s.sp && ['🌟', 'むずかしい もんだいに ちょうせん した'], us[1] && [us[1].icon, PRAISE.did(us[1])], s.stars && ['⭐', `あたらしい ほしを ${s.stars}こ あつめた`], ['☀️', `${s.n}もん、さいごまで かんがえた`]].filter(Boolean).slice(0, 3);
    const my = screen('result today', `<div class="medal"><h2>きょう できた こと</h2><ul class="did">${did.map(([e, t]) => `<li><span>${e}</span>${t}</li>`).join('')}${toyLine(toys)}</ul>${us[0] ? `<p class="tohome"><b>おうちの方へ</b>${PRAISE.home(us[0])}</p>` : ''}${weekRow()}
      <button class="big go" id="bye">また あした！</button><div class="btns"><button class="pill" id="more">もっと やる</button><button class="pill" id="map">ほしの ちずへ</button></div></div>${luna()}`);
    Sound.sfx.clear(); confetti(90); const bye = PRAISE.end(); $('.bubble', app).textContent = bye; Luna.mood($('.luna', app), 'happy');
    setTimeout(() => { if (run === my) line('retryok', { mood: 'happy', bubble: bye }); }, 1800);
    on('#bye', () => { Sound.sfx.tap(); title(); }); on('#more', () => { Sound.sfx.star(); daily(s); }); on('#map', () => { Sound.sfx.tap(); home(); });
  }

  /* ---- 説明アニメ（動画があれば動画） ---- */
  const begin = (u) => (u.video || u.scenes ? lesson(u) : quiz([u])); // 説明がまだ無い単元は、すぐ問題へ
  function lesson(u, go = () => quiz([u])) { // go: 見終わった（飛ばした）あとの行き先
    const n = u.scenes.length;
    const my = screen('lesson', `<header><button class="round" id="home" aria-label="ほしの ちずへ">${ICON.home}</button><h2>${u.icon} ${u.title}</h2><button class="pill" id="skip">とばす ▶</button></header>
      <div class="theater"><div class="film">${u.video ? `<video src="${u.video}" playsinline></video>` : `<div class="stage"></div>${Luna.svg()}<p class="caption" aria-live="polite"></p>`}
      <div class="done" hidden><button class="pill" id="again">もういちど みる</button><button class="big go" id="toquiz">${ICON.play}もんだいへ</button></div></div>
      <div class="controls"><button class="round" id="pp" aria-label="とめる">${ICON.pause}</button><div class="bar">${u.scenes.map(() => '<i></i>').join('')}</div></div></div>`);
    Sound.bgm('home');
    let at = 0, playing = true, turn = 0;
    const done = $('.done', app), pp = $('#pp', app), bars = $$('.bar i', app), video = $('video', app);
    const show = () => { pp.innerHTML = playing ? ICON.pause : ICON.play; pp.setAttribute('aria-label', playing ? 'とめる' : 'つづける'); bars.forEach((b, i) => { b.className = i < at ? 'past' : i === at ? 'now' : ''; }); };
    const finish = () => { playing = false; at = n; show(); pp.disabled = true; done.hidden = false; line('start', { mood: 'happy' }); };
    async function roll() {
      const t = ++turn, alive = () => run === my && t === turn;
      while (at < n) {
        const s = u.scenes[at]; show();
        $('.stage', app).innerHTML = V.render(s.visual); $('.caption', app).textContent = s.caption;
        const ok = await Promise.all([speak(`${u.id}-s${at + 1}`, s.say, { mood: at === n - 1 ? 'happy' : '', bubble: '' }), wait(2600)]);
        if (!alive() || !ok[0]) return;
        await wait(800); if (!alive()) return;
        at++;
      }
      finish();
    }
    if (video) { video.onended = finish; video.onerror = finish; video.ontimeupdate = () => { at = Math.min(n - 1, Math.floor(video.currentTime / video.duration * n)); show(); }; video.play().catch(() => { playing = false; show(); }); Sound.bgm(null); } else roll();
    on('#pp', () => { playing = !playing; show(); if (video) playing ? video.play() : video.pause(); else if (playing) roll(); else { turn++; Sound.stop(); } });
    on('#again', () => lesson(u, go));
    on('#home', () => { Sound.sfx.tap(); home(); });
    on('#skip, #toquiz', () => { Sound.sfx.tap(); go(); });
  }

  /* ---- 問題 ---- */
  // id を変えて、ふつうの問題とは別に「最近出た問題」を覚える
  const spSet = (u, types) => (types.length ? GEN.set([{ id: u.id + 'x', make: types.map((t) => () => ({ ...SPECIAL[u.id][t](), t })) }], types.length, P.recent) : []).map((q) => ({ ...q, unit: u, sp: true, slot: SET + q.t })).sort((a, b) => a.t - b.t);
  // units が1つなら、その単元の空いた星の枠を前から順に解く（全部うまっていたら、8問とも練習）。複数なら「おまかせ」（3分で、できるだけ多く。まちがえても最後に正解すれば数える）
  // day = きょうの ぶん。{ s: dayNow() の記録, plan: DAY.block() の並び }。いろいろな単元が1問ずつ混ざる
  function quiz(units, timed = false, day = null) { // timed: おまかせ（3分で、できるだけ多く解く）
    trial(true);
    const one = !timed && !day && units.length === 1 ? units[0] : null, full = one && isClear(one) && spDone(one).every(Boolean), from = one && !full ? got(one) : 0;
    // 問題の順番と星の印をそろえる。問題ごとに、埋まる星の位置を開始時に決めておく（途中で正解数が変わっても、印がずれない）
    const nth = {}, set = [], add = (qs) => qs.forEach((q, i) => {
      const id = q.unit.id; nth[id] = (nth[id] ?? got(q.unit) - 1) + 1;
      set.push({ ...q, slot: one ? from + i : nth[id] < SET ? nth[id] : -1 });
    });
    if (timed || (one && from < SET)) add(GEN.set(units, timed ? 30 : SET - from, P.recent)); // おまかせは30問ずつ、足りなくなったら足す
    if (day) { // 同じ単元の問題は、まとめて作って型をばらけさせる
      const pool = {}; for (const { unit: u, sp } of day.plan) if (u && !(sp >= 0)) (pool[u.id] ||= { u, n: 0 }).n++;
      for (const k in pool) pool[k] = GEN.set([pool[k].u], pool[k].n, P.recent);
      set.push(...day.plan.map((x) => (x.pair ? x : { ...(x.sp >= 0 ? spSet(x.unit, [x.sp])[0] : pool[x.unit.id].shift()), kind: x.kind })));
    }
    if (one) set.push(...spSet(one, [0, 1, 2].filter((t) => full || !spDone(one)[t])));
    const won = [0, 0]; save(); // この回で新しく取った星（ふつう、スペシャル）
    const end = timed ? Date.now() + 180000 : 0; let solvedN = 0; // おまかせの3分と、解けた数
    const badge = () => { const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); return `のこり ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}　${solvedN}もん`; };
    function tick() { if (!$('#timer', app)) return clearInterval(tickId); if (Date.now() >= end) return timeUp(); $('#timer', app).textContent = badge(); }
    function next() { k++; if (timed && Date.now() >= end) return timeUp(); if (timed && set.length - k < 10) add(GEN.set(units, 30, P.recent)); ask(); }
    async function timeUp() { // 3分たったら、解けた数と自己ベスト（学年ごと）を出す
      clearInterval(tickId); Sound.stop(); const my = run; await payout(); if (run !== my) return;
      const g = String(grade), bests = kept ? null : (P.best ||= {}), old = bests ? bests[g] || 0 : 0, newBest = !!bests && solvedN > old;
      if (newBest) { bests[g] = solvedN; save(); }
      const got1 = [won[0] && `ほしを <b>${won[0]}</b>こ`, won[1] && `キラキラの ほしを <b>${won[1]}</b>こ`].filter(Boolean).join('、');
      screen('result', `<div class="medal"><h2>3ぷん おしまい！</h2><p><b>${solvedN}</b>もん とけたね！</p>${kept ? '<p>保護者モードなので、記録は のこりません。</p>' : `<p>${grade}ねんの じぶんの ベスト: <b>${Math.max(old, solvedN)}</b>もん</p>${newBest ? '<p><b>あたらしい ベスト！</b></p>' : ''}`}${got1 ? `<p>${got1} あつめたよ！</p>` : ''}<button class="big go" id="more">もういちど！${ICON.play}</button><div class="btns"><button class="pill" id="map">ほしの ちずへ</button></div></div>${luna(solvedN ? PRAISE.end() : 'やって みたのが いいね。また ちょうせん しよう！')}`);
      if (newBest) confetti(60);
      on('#map', () => { Sound.sfx.tap(); home(); }); on('#more', () => { Sound.sfx.tap(); quiz(units, true); });
    }
    let k = 0; Sound.bgm('play');
    if (timed) { clearInterval(tickId); tickId = setInterval(tick, 250); }
    const told = new Set(); let shown = false; // きょうの ぶんで、説明アニメを見せた単元と、スペシャルの知らせを出したか
    ask(); if (!day && set[0].sp) appear();

    function choose(x) { // 好きなほうの単元を、子どもが選ぶ
      screen('result', `<div class="medal"><h2>どっちを やる？</h2><div class="two">${x.pair.map((u, i) => `<button data-two="${i}"><span>${u.icon}</span><b>${u.title}</b></button>`).join('')}</div></div>${luna('すきな ほうを えらんでね！')}`);
      line('choose', { bubble: 'すきな ほうを えらんでね！', mood: '' });
      on('[data-two]', (_, b) => { Sound.sfx.star(); set[k] = { ...GEN.set([x.pair[+b.dataset.two]], 1, P.recent)[0], kind: 'choose' }; ask(); });
    }

    function ask() {
      if (set[k].pair) return choose(set[k]);
      if (day && !rec(set[k].unit).ok && !told.has(set[k].unit) && (set[k].unit.video || set[k].unit.scenes)) { told.add(set[k].unit); return lesson(set[k].unit, () => { Sound.bgm('play'); ask(); }); } // 初めての単元は、説明アニメから
      const q = set[k], u = q.unit, sp = q.sp, slot = q.slot, last = one && !sp && set[k + 1]?.sp;
      const input = GEN.blanks(q), opts = input ? null : q.choices, long = opts ? Math.max(...opts.map((c) => [...c.replace(/<[^>]+>/g, '')].reduce((w, x) => w + (x > '\u2fff' ? 1.7 : 1), 0))) : 0;
      const my = screen(sp ? 'quiz special' : 'quiz', `<header><button class="round" id="home" aria-label="ほしの ちずへ">${ICON.home}</button>${day ? pips(DAY.SIZE, day.s.n % DAY.SIZE, `${day.s.goal}もんちゅう ${day.s.n + 1}もんめ`) : `<div class="steps" aria-label="${set.length}もんちゅう ${k + 1}もんめ">${five(u, slot)}${seen(u) ? three(u, slot) : ''}</div>`}${sp ? `<span class="tag">スペシャル</span>` : timed ? `<span class="tag" id="timer">${badge()}</span>` : day ? `<span class="tag">${{ review: 'ふくしゅう ', choose: 'えらんだ もんだい ' }[q.kind] || ''}${u.icon} ${u.title}</span>` : units.length > 1 ? `<span class="tag">${u.icon} ${u.title}　${k + 1}/${set.length}</span>` : ''}${counter()}</header>
        <div class="play ${input ? 'input' : opts ? '' : 'full'}"><section class="paper ${q.visual.type === 'text' ? 'textonly' : ''}"><div class="ask"><h2 class="${q.text.replace(/<[^>]+>/g, '').length > 54 ? 'long' : ''}">${K(q.text)}</h2>${'speechSynthesis' in window ? `<button class="read" id="read" aria-label="もんだいを よむ">${ICON.read}<span>よむ</span></button>` : ''}</div><div class="stage">${V.render(q.visual)}</div>${q.formula && !q.big ? `<p class="formula">${q.formula}</p>` : ''}</section>
        ${opts ? `<div class="choices ${opts.some((c) => c.includes('fr"')) ? 'mid' : long > 12 ? 'two' : long > 6 ? 'wide' : long > 4 ? 'mid' : ''}">${opts.map((c, j) => `<button data-pick="${j}" ${V.names[c] ? `aria-label="${V.names[c]}"` : ''}>${c}</button>`).join('')}</div>` : ''}${input ? answerBox(input, u.dot) : ''}${luna(input ? 'すうじを いれて、「こたえる」を おしてね！' : opts ? 'どれかな？' : 'えを タッチしてね！')}</div>`);
      fit(); let misses = 0, solved = false, n = 0;
      if (day && sp && !shown) { shown = true; appear(); }
      on('#home', () => { Sound.sfx.tap(); home(); });
      on('#read', () => { Sound.sfx.tap(); readAloud(K(q.text)); }); // 漢字に直した文を読ませる
      if (Sound.voiceOn) readAloud(K(q.text)); // 「つぎへ」などを押した流れの中で鳴らす（待ってから鳴らすと、iPad の Safari が止めることがある）
      // 紙の上は、いつでもペン。絵に初めて印を付けたときは、数える音も鳴らす
      pen($('.paper', app), (el) => { if (solved || el.dataset.n) return; el.dataset.n = ++n; Sound.sfx.count(n); }, () => { n = 0; $$('[data-n]', app).forEach((el) => delete el.dataset.n); });
      const wrong = async () => {
        misses++; stopReading(); Sound.sfx.oops(); await wait(350); if (run !== my || solved) return;
        const key = misses % 2 ? 'oops1' : 'oops2', good = `<b class="good">${PRAISE.tried()}</b>`; // まず、考えたことをほめる。それからヒント
        if (await line(key, { mood: 'think', bubble: good + words(key) }) && run === my && !solved) $('.bubble', app).innerHTML = good + K(input && misses >= 3 ? 'うすい すうじが こたえだよ。おなじ すうじを いれて みよう。' : q.hint);
      };
      const correct = async (b) => {
        solved = true; b.classList.add('right'); app.classList.add('solved'); Sound.stop(); stopReading(); Sound.sfx.good();
        reveal(q);
        const r = (P.units[u.id] ||= { ok: 0, first: 0 }), had = sp ? spDone(u)[q.t] : isClear(u), star = !had && (sp ? misses < 2 : !misses); // 星は、ふつうの問題は1回で正解したとき。スペシャルはまちがい1回までのとき
        const date = DAY.key(), retried = misses > 0 && misses < 3; P.gift = (P.gift || 0) + 1; r.at = date; if (!P.days.includes(date)) P.days = [...P.days, date].slice(-60); // おもちゃは、区切りの所でまとめて出す（payout）
        if (day) { const s = day.s; $$('.pips i', app)[s.n % DAY.SIZE]?.classList.add('on'); s.n++; s.did[u.id] = (s.did[u.id] || 0) + 1; s.retry += retried; s.sp += !!sp; s.stars += star; }
        if (star) { won[sp ? 1 : 0]++; if (!day) $$('.steps i', app)[slot]?.classList.add('on'); }
        if (!sp) { r.ok++; if (!misses) r.first++; } else if (star) (r.sp ||= [0, 0, 0])[q.t] = 1;
        if (timed) solvedN++;
        save(); if (star && !kept) flyStar(b, sp); confetti(star && sp ? 50 : 26);
        // ほめるのは、考え方と、考え直したこと。考え直して正解したときを、いちばん大きくほめる。声は録音済みの短いもの（praise2 は「ほしを ゲット」なので、星を取ったときだけ）
        const praise = PRAISE.right(u, { misses, sp }), key = misses ? 'retryok' : 'praise' + GEN.pick(star ? [1, 2, 3, 4, 5] : [1, 3, 4, 5]);
        line(key, { mood: 'happy', bubble: `${misses ? '' : words(key)}<b class="good">${praise}</b>${had || star ? '' : `<small>${sp ? 'キラキラの ほし' : 'ほし'}は、また つぎに あつめようね。</small>`}` });
        $('.bubble', app).classList.add('cheered'); if (retried && !timed) cheer(praise);
        await wait(retried && !timed ? 2400 : 1100); if (run !== my) return;
        if (last && !isClear(u)) set.length = k + 1; // 星が5つそろっていなければ、スペシャルは出さない（問題はここで終わり）
        if (last && isClear(u)) { // ふつうの5問が、ぜんぶ1回で正解できたら、空いた星の枠が3つ出てくる
          Sound.sfx.star(); r.sp ||= [0, 0, 0]; save();
          if (!$('.steps .kira', app)) $('.steps', app).insertAdjacentHTML('beforeend', three(u, -1, 'new'));
          $('.bubble', app).innerHTML = `<b class="good">${praise}</b>ほしが 5つ そろったね！`;
          appear(); await wait(1700); if (run !== my) return;
        }
        $('.play', app).insertAdjacentHTML('beforeend', `<button class="big go onward" id="next">${k + 1 < set.length || timed ? 'つぎへ' : 'できた！'}${ICON.play}</button>`);
        on('#next', () => { Sound.sfx.tap(); if (timed) return next(); if (++k < set.length) return ask(); payout().then((toys) => { if (run !== my) return; if (!day) clear(units, won); else if (day.s.n < day.s.goal) rest(day.s, toys); else dayEnd(day.s, toys); }); });
      };
      on('[data-pick]', (_, b) => {
        if (solved || b.disabled) return;
        if (+b.dataset.pick === q.answer) return correct(b);
        b.disabled = true; b.classList.add('miss'); wrong();
      });
      if (input) typing(input, () => solved, (ok) => {
        const box = $('.answer', app); if (ok) return correct(box);
        box.classList.remove('miss'); void box.offsetWidth; box.classList.add('miss'); wrong(); return misses >= 3; // 3回まちがえたら、うすく答えを見せる
      });
    }
  }
  /* 問題の紙に、指で印や線をかくペン。タップで点、なぞると線。けしゴムで全部消える。
     答えになる絵（data-pick）は、タップなら答え、なぞったときだけ線にする */
  function pen(paper, count, clear) {
    const c = document.createElement('canvas'), x = c.getContext('2d'), rub = document.createElement('button'), lines = [];
    c.className = 'ink'; rub.className = 'rub'; rub.hidden = true; rub.setAttribute('aria-label', 'かいた ものを ぜんぶ けす'); rub.innerHTML = `${ICON.rub}<b>けす</b>`; paper.append(c, rub);
    const draw = () => {
      const w = paper.clientWidth, h = paper.clientHeight, d = Math.min(devicePixelRatio || 1, 2); rub.hidden = !lines.length;
      if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
      x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); x.lineCap = x.lineJoin = 'round';
      for (const [color, line, dot] of [['#fff', 7, 8], ['#2f5bea', 3.5, 6]]) { // 白いふちを付けて、どんな絵の上でも見えるようにする
        x.strokeStyle = x.fillStyle = color; x.lineWidth = line;
        for (const l of lines) {
          const p = l.map(([a, b]) => [a * w, b * h]); x.beginPath();
          if (p.length < 2) { x.arc(p[0][0], p[0][1], dot, 0, 7); x.fill(); continue; }
          x.moveTo(...p[0]); for (let i = 1; i < p.length - 1; i++) x.quadraticCurveTo(...p[i], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
          x.lineTo(...p[p.length - 1]); x.stroke();
        }
      }
    };
    let wait = 0, dragged = false; const later = () => { wait ||= requestAnimationFrame(() => { wait = 0; draw(); }); };
    const at = (e) => { const r = paper.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    paper.addEventListener('pointerdown', (e) => {
      // ボタン（よむ、けす、ホームなど）には、ペンが当たらない。絵の答え（data-pick）は、なぞったときだけ線にする
      if (e.target.closest('button') && !e.target.closest('[data-pick]')) { dragged = false; return; }
      if (e.button) return;
      const id = e.pointerId, start = at(e), x0 = e.clientX, y0 = e.clientY; let line = null, far = false; dragged = false;
      const begin = () => { line = [start]; lines.push(line); later(); };
      if (!e.target.closest('[data-pick]')) { begin(); const el = e.target.closest('[data-count]'); if (el) count(el); }
      const move = (m) => {
        if (m.pointerId !== id) return; if (!far && Math.hypot(m.clientX - x0, m.clientY - y0) < 10) return; // 指の小さなぶれは点のまま
        far = dragged = true; if (!line) begin(); line.push(at(m)); later();
      };
      const end = (m) => { if (m.pointerId !== id) return; for (const [k, f] of [['pointermove', move], ['pointerup', end], ['pointercancel', end]]) removeEventListener(k, f); };
      addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', end);
    });
    paper.addEventListener('click', (e) => { if (dragged && !e.target.closest('.rub, .read')) { e.stopPropagation(); e.preventDefault(); } }, true); // なぞったあとを答えにしない
    rub.addEventListener('click', () => { Sound.sfx.tap(); lines.length = 0; clear(); draw(); });
    new ResizeObserver(draw).observe(paper);
  }
  /* 数字を打ちこむ欄と、その下の1列の数字ボタン */
  const answerBox = (b, dot) => { let i = 0; return `<div class="answer ${b.fr ? 'frac' : ''}"><div class="entry"><div class="fields">${b.parts.map((p) => (p.n ? `<button class="field" style="--w:${Math.max(2, p.n.length)}" data-f="${i++}" aria-label="すうじを いれる わく"></button>` : `<span>${p.t}</span>`)).join('')}</div><button class="big go" id="submit" disabled>こたえる</button></div>
    <div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0, ...(dot ? ['.'] : [])].map((n) => `<button data-key="${n}">${n}</button>`).join('')}<button data-key="back">1もじ<br>けす</button></div></div>`; };
  function typing(b, isSolved, submit) {
    const fields = $$('.field', app), go = $('#submit', app), want = b.parts.filter((p) => p.n).map((p) => p.n), val = want.map(() => ''); let cur = 0;
    const draw = () => {
      fields.forEach((f, i) => { f.textContent = val[i] || f.dataset.ghost || ''; f.classList.toggle('ghost', !val[i] && !!f.dataset.ghost); f.classList.toggle('on', i === cur); });
      go.disabled = !val.every((v) => v && v !== '.');
    };
    fields.forEach((f, i) => f.addEventListener('click', () => { if (isSolved()) return; Sound.sfx.tap(); cur = i; draw(); }));
    $$('.keys [data-key]', app).forEach((k) => k.addEventListener('click', () => {
      if (isSolved()) return; const c = k.dataset.key; Sound.sfx.tap();
      if (c === 'back') val[cur] = val[cur].slice(0, -1);
      else if (val[cur].length < Math.max(3, want[cur].length + 1) && !(c === '.' && (val[cur].includes('.') || !val[cur]))) val[cur] = val[cur] === '0' && c !== '.' ? c : val[cur] + c;
      draw();
    }));
    go.addEventListener('click', () => {
      if (isSolved()) return; const ok = GEN.right(b, val), show = submit(ok) === true; if (ok) { go.disabled = true; return; }
      val.fill(''); cur = 0; if (show) fields.forEach((f, i) => { f.dataset.ghost = want[i]; }); draw();
    });
    draw();
  }
  function fit() { // 絵が多くて入りきらないときは、場所に合わせて縮める
    const st = app.classList.contains('quiz') && $('.stage', app), el = st?.firstElementChild; if (!el) return;
    el.style.transform = ''; const a = st.getBoundingClientRect(), r = el.getBoundingClientRect(), k = Math.min(1, (a.height - 4) / r.height, (a.width - 4) / r.width);
    if (k < 1) { el.style.transformOrigin = '50% 0'; el.style.transform = `translateY(${a.top + (a.height - r.height * k) / 2 - r.top}px) scale(${k})`; }
  }
  addEventListener('resize', fit);
  function reveal(q) { // 正解したら、式の ? や □ に答えを入れて見せる
    const ans = q.choices?.[q.answer], src = q.formula || q.eq; if (!src) return;
    const full = src.replace(/[?□]/, `<mark class="ok">${ans}</mark>`), stage = $('.stage', app);
    if (q.big) { stage.querySelector('.eq').innerHTML = full; return; }
    let f = $('p.formula', app); if (!f) { f = document.createElement('p'); f.className = 'formula late'; $('.paper', app).append(f); }
    f.innerHTML = full;
  }
  function flyStar(from, kira) {
    const a = from.getBoundingClientRect(), to = ($(kira ? '.counter .sp .star' : '.counter .star', app) || $('.counter', app)).getBoundingClientRect(), s = document.createElement('div');
    s.className = kira ? 'fly-star kira on' : 'fly-star'; s.innerHTML = ICON.star; fx.append(s);
    const x0 = a.left + a.width / 2 - 45, y0 = a.top + a.height / 2 - 45, x1 = to.left + to.width / 2 - 45, y1 = to.top + to.height / 2 - 45;
    if (kira) sparkle(x0 + 45, y0 + 45, 22);
    const land = () => { s.remove(); if (kira) sparkle(x1 + 45, y1 + 45, 12); const c = $('.counter', app); if (c) { c.innerHTML = count(); c.classList.add('bump'); } Sound.sfx.star(); };
    s.animate([{ transform: `translate(${x0}px,${y0}px) scale(.2)` }, { transform: `translate(${x0}px,${y0 - 70}px) scale(1.7) rotate(72deg)`, offset: .35 }, { transform: `translate(${x1}px,${y1}px) scale(.4) rotate(360deg)` }], { duration: 1050, easing: 'ease-in-out' }).onfinish = land;
  }
  function cheer(text) { // 考え直して正解したとき。案内役が、画面のまんなかで大きくほめる
    const c = document.createElement('div'); c.className = 'appear cheer'; c.setAttribute('role', 'status');
    c.innerHTML = `${Luna.svg()}<b>${text}</b>`; fx.append(c); Luna.mood($('.luna', c), 'happy');
    confetti(60); sparkle(innerWidth / 2, innerHeight * .44, 26); setTimeout(() => Sound.sfx.star(), 500);
    setTimeout(() => c.classList.add('bye'), 2500); setTimeout(() => c.remove(), 2900);
  }
  function appear() { // 「スペシャル問題が出た」ことを、画面のまんなかに少しの間だけ出す
    const c = document.createElement('div'); c.className = 'appear'; c.setAttribute('role', 'status');
    c.innerHTML = `<div>${[1, 2, 3].map(() => kira(true)).join('')}</div><b>スペシャルもんだいが<br>あらわれた！</b><p>キラキラの ほしを あつめよう！</p>`; fx.append(c);
    $$('.steps .kira', app).forEach((e) => { const r = e.getBoundingClientRect(); sparkle(r.left + r.width / 2, r.top + r.height / 2, 8); }); sparkle(innerWidth / 2, innerHeight / 2, 26);
    setTimeout(() => c.classList.add('bye'), 3000); setTimeout(() => c.remove(), 3400);
  }
  function sparkle(x, y, n) { // 光のつぶが、まわりに飛びちる
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (let i = 0; i < n; i++) { const c = document.createElement('i'), a = i / n * Math.PI * 2, d = 70 + Math.random() * 150, w = 14 + Math.random() * 26; c.className = 'spark'; c.style.cssText = `left:${x - w / 2}px;top:${y - w / 2}px;width:${w}px;height:${w}px;background:${i % 2 ? '#fff' : '#ffe27a'}`; fx.append(c);
      c.animate([{ transform: 'scale(.2)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d * .8}px,${Math.sin(a) * d * .8}px) scale(1.2) rotate(60deg)`, opacity: 1, offset: .6 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(0) rotate(90deg)`, opacity: 0 }], { duration: 800 + Math.random() * 500, easing: 'ease-out' }).onfinish = () => c.remove(); }
  }
  function confetti(n) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (let i = 0; i < n; i++) { const c = document.createElement('i'); c.className = 'bit'; c.style.cssText = `left:${Math.random() * 100}%;background:${['#ffc93c', '#ff7a6b', '#5bb8ff', '#4ccb9f', '#b79bff'][i % 5]}`; fx.append(c);
      c.animate([{ transform: 'translateY(-30px)' }, { transform: `translate(${Math.random() * 160 - 80}px,105vh) rotate(${Math.random() * 900}deg)` }], { duration: 1700 + Math.random() * 1500, easing: 'cubic-bezier(.3,.2,.7,1)' }).onfinish = () => c.remove(); }
  }

  /* ---- クリア ---- */
  /* ---- おもちゃコレクション。6問正解するたびに1つ、区切りの所で出てくる。「あと何問」は出さない（保護者モードでは記録しない） ---- */
  async function payout() { // 区切りに来たら、たまっている分のおもちゃを出す
    const out = [];
    while (!kept && P.gift >= DAY.SIZE) { const t = GEN.pick(globalThis.TOYS), fresh = !P.toys[t.id]; P.gift -= DAY.SIZE; P.toys[t.id] = (P.toys[t.id] || 0) + 1; save(); out.push(t); await giftOpen(t, fresh); }
    return out;
  }
  function toysPage() {
    const TOYS = globalThis.TOYS, owned = (t) => P.toys?.[t.id] || 0, n = TOYS.filter(owned).length;
    return { html: `<header><div class="toyhead"><b>${n}</b>/${TOYS.length}しゅるい あつめたよ</div></header>
      <div class="toygrid">${TOYS.map((t) => owned(t) ? `<div class="toy got"><span>${t.e}</span><small>${t.n}</small>${owned(t) > 1 ? `<i>×${owned(t)}</i>` : ''}</div>` : `<div class="toy"><span>？</span><small>まだ</small></div>`).join('')}</div>` };
  }
  // 鍵が出て、その鍵で宝箱を開け、おもちゃが出てくる。「うけとる」でおわる
  function giftOpen(toy, fresh) {
    return new Promise((done) => {
      const o = document.createElement('div'); o.className = 'gift'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'たからばこ');
      o.innerHTML = `<button class="xbtn" aria-label="とじる">×</button><div class="giftbox"><div class="rays"></div><div class="keyin">🔑</div><div class="chest"><div class="lid"></div><div class="body"></div></div><div class="toyout">${toy.e}</div><i class="spk" style="--x:-120px;--y:-90px;--d:0s">✨</i><i class="spk" style="--x:120px;--y:-100px;--d:.15s">⭐</i><i class="spk" style="--x:-150px;--y:20px;--d:.3s">✨</i><i class="spk" style="--x:150px;--y:10px;--d:.45s">🌟</i><i class="spk" style="--x:0px;--y:-150px;--d:.6s">✨</i><i class="coin" style="--x:-90px;--d:.1s">🪙</i><i class="coin" style="--x:60px;--d:.25s">🪙</i><i class="coin" style="--x:-20px;--d:.4s">🪙</i></div><p>かぎで たからばこを あけたよ！</p><b class="gname">${fresh ? 'あたらしい' : 'おなじ'} ${toy.n}</b>`;
      document.body.append(o);
      // 音は、鍵が出る → 宝箱が開く → おもちゃが出る、の順。声は「こえ」がオンのときだけ
      const talk = (t) => { if (Sound.voiceOn) VoiceParts.say(t); };
      const at = [[0, () => { Sound.sfx.key(); talk('かぎを てにいれたよ'); }], [1800, () => { Sound.sfx.chest(); talk('たからばこが あいたよ'); o.classList.add('burst'); }], [2400, () => { Sound.sfx.toy(); talk(toy.n + 'が でてきたよ'); }]];
      const timers = at.map(([ms, f]) => setTimeout(() => { if (o.isConnected) f(); }, ms));
      let shut = false, auto = 0;
      // ×を押すか、しばらくすると閉じて、もとの問題の画面に戻る
      const close = () => { if (shut) return; shut = true; timers.forEach(clearTimeout); clearTimeout(auto); VoiceParts.stop(); o.remove(); done(); };
      o.querySelector('.xbtn').addEventListener('click', () => { Sound.sfx.tap(); close(); });
      auto = setTimeout(close, 7000);
    });
  }

  function clear(units, won) {
    const all = S.grades[grade], one = units.length === 1 ? units[0] : null, nx = one && all[all.indexOf(one) + 1], full = one && isClear(one) && spDone(one).every(Boolean);
    // ぜんぶ おわったら、次の未完のセクションへ。最後のセクションのときは、学年の最初の未完のセクションへ戻る
    const rest = one ? [...all.slice(all.indexOf(one) + 1), ...all.slice(0, all.indexOf(one))] : [], goNext = full ? rest.find((u) => !isDone(u)) : undefined;
    const got1 = [won[0] && `ほしを <b>${won[0]}</b>こ`, won[1] && `キラキラの ほしを <b>${won[1]}</b>こ`].filter(Boolean).join('、');
    const row = (a, d, cls) => `<div class="won-row ${cls}">${a.map((x, i) => `<i class="${cls && 'kira'} ${x ? 'on' : 'off'}" style="--d:${d + i * 200}ms">${ICON.star}</i>`).join('')}</div>`;
    screen('result', `<div class="medal"><h2>${one ? one.title : '🌈 おまかせ'}<br>${full ? 'ぜんぶ クリア！' : 'クリア！'}</h2>${one ? row(Array.from({ length: SET }, (_, i) => i < got(one)), 300, '') + row(spDone(one), 1400, 'plus') : ''}<p>${kept ? '保護者モードなので、記録は のこりません。' : got1 ? got1 + ' あつめたよ！' : full || !one ? 'たくさん れんしゅう できたね！' : 'のこりの ほしは、また ちょうせん しよう！'}</p>
      ${goNext ? `<button class="big go" id="nx">${goNext.icon} ${goNext.title}へ${ICON.play}</button><div class="btns"><button class="pill" id="map">ほしの ちずへ</button><button class="pill" id="more">もっと とく</button></div>` : `<button class="big go" id="more">もっと とく！${ICON.play}</button><div class="btns"><button class="pill" id="map">ほしの ちずへ</button>${nx ? `<button class="pill" id="nx">${nx.icon} ${nx.title}へ</button>` : ''}</div>`}</div>${luna(S.lines.clear.text)}`);
    Sound.sfx.clear(); confetti(full ? 110 : 70);
    setTimeout(((my) => () => { if (run !== my) return; line('clear', { mood: 'happy' }); $$('.kira.on', app).forEach((e) => { const r = e.getBoundingClientRect(); sparkle(r.left + r.width / 2, r.top + r.height / 2, 12); }); })(run), 2000);
    on('#map', () => { Sound.sfx.tap(); home(); }); on('#nx', () => { Sound.sfx.tap(); begin(goNext || nx); }); on('#more', () => { Sound.sfx.tap(); quiz(units); });
  }

  /* ---- おうちの方へ ---- */
  /* 保護者が決めた4けたのパスコード。子どもが設定を開かないための簡単な鍵で、記録とは別に保存する */
  const PASS = 'sansuu-pass', hash = (t) => [...'sansuu' + t].reduce((h, c) => (h * 33 ^ c.charCodeAt(0)) >>> 0, 5381);
  let pass = {}; try { pass = JSON.parse(localStorage.getItem(PASS) || '{}'); } catch {}
  const savePass = (p) => { pass = p; try { localStorage.setItem(PASS, JSON.stringify(p)); } catch {} };
  // 4けたを打つ画面。done(4けたの文字) が文字列を返したら、それを案内に出して打ちなおし
  function pin(head, note, done, links = '') {
    const my = screen('gate', `<div class="panel pin"><h2>${head}</h2><p class="note" aria-live="polite">${note}</p><div class="dots">${'<i></i>'.repeat(4)}</div><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => `<button data-key="${n}">${n}</button>`).join('')}<button data-key="back">1文字<br>消す</button></div><div class="links"><button class="pill" id="back">もどる</button>${links}</div></div>`);
    let v = ''; const draw = () => $$('.dots i', app).forEach((d, i) => d.classList.toggle('on', i < v.length));
    on('#back', () => home());
    on('[data-key]', async (_, b) => {
      if (v.length === 4) return; Sound.sfx.tap(); v = b.dataset.key === 'back' ? v.slice(0, -1) : v + b.dataset.key; draw(); if (v.length < 4) return;
      await wait(180); if (run !== my) return; const msg = done(v); if (run === my) { v = ''; draw(); if (msg) $('.note', app).textContent = msg; }
    });
  }
  // 5回まちがえたら30秒待つ
  const guard = (ok, msg, next) => (v) => {
    const left = Math.ceil(((pass.until || 0) - Date.now()) / 1000); if (left > 0) return `あと ${left} 秒待ってから入力してください。`;
    if (ok(v)) { savePass({ h: pass.h }); next(); return ''; }
    const n = (pass.n || 0) + 1, stop = n >= 5; savePass({ h: pass.h, n: stop ? 0 : n, until: stop ? Date.now() + 30000 : 0 });
    return stop ? '5回まちがえました。30秒待ってから入力してください。' : msg;
  };
  // next: 確かめたあとの行き先。must: パスコードを決めずには進めない
  function gate(next, must) {
    if (!pass.h) return adult(() => setPass(!must, next));
    pin('保護者の方へ', 'パスコードを入力してください。', guard((v) => hash(v) === pass.h, 'パスコードがちがいます。', next), '<button class="pill" id="forgot">パスコードを忘れた</button>');
    on('#forgot', () => adult(() => setPass(false, next)));
  }
  function adult(next) { // パスコードが無い・忘れたときの確認。答えはかならず4けた
    const a = 32 + Math.floor(Math.random() * 67), b = 32 + Math.floor(Math.random() * 67);
    pin('保護者の方の確認', `${a} × ${b} の答えを入力してください。（電卓を使ってもかまいません）`, guard((v) => +v === a * b, '答えがちがいます。', next));
  }
  function setPass(later, next = parents) {
    const first = (note) => {
      pin('パスコードを決める', note, (v) => { pin('パスコードを決める', '確認のため、もう一度入力してください。', (w) => { if (w !== v) { first('2回の入力がちがいました。もう一度、4けたの数字を決めてください。'); return ''; } savePass({ h: hash(v) }); next(); return ''; }); return ''; }, later ? '<button class="pill" id="later">あとで決める</button>' : '');
      on('#later', () => next());
    };
    first('保護者の方だけが知っている、4けたの数字を決めてください。');
  }
  function parents() {
    trial(false);
    const table = (g) => `<details ${g === '1' ? 'open' : ''}><summary><b>${g}年生（星 ${stars(g)}/${max(g)}・スペシャル ${reds(g)}/${open(g)}）</b></summary><div class="scroll"><table><thead><tr><th>単元</th><th>指導要領の内容</th><th>正解した数</th><th>1回で正解</th><th>スペシャル</th></tr></thead><tbody>${S.grades[g].map((u) => { const r = rec(u); return `<tr><th>${u.icon} ${u.title}</th><td>${u.area}<br><small>${u.mext}</small></td><td>${r.ok}</td><td>${r.ok ? Math.round(r.first / r.ok * 100) + '%' : '−'}</td><td>${spDone(u).filter(Boolean).length}/3</td></tr>`; }).join('')}</tbody></table></div></details>`;
    const sw = (k, name) => `<button class="switch" role="switch" aria-checked="${Sound[k + 'On']}" data-k="${k}"><span></span>${name}</button>`;
    screen('parents-page', `<div class="panel"><div class="top"><h2>おうちの方へ</h2><button class="pill" id="back">もどる</button></div>
      <div class="sw">${sw('music', '音楽')}${sw('voice', '音声ガイド')}</div>
      <h3>今日のようす</h3><p>${todayNote()}</p>
      <h3>案内役</h3>${whoButtons()}
      <h3>パスコード</h3><div class="links"><button class="pill" id="setpass">${pass.h ? 'パスコードを変える' : 'パスコードを決める'}</button>${pass.h ? '<button class="pill" id="nopass">パスコードをやめる</button>' : ''}</div>
      <h3>学習状況</h3>${Object.keys(S.grades).map(table).join('')}
      <p>「スペシャル」は、単元の理解を確かめる少し難しい3種類の問題のうち、まちがい1回以内で解けた種類の数です。単元の5問のあとに続けて出ます。スペシャルの全部の数は、いま挑戦できる単元の分だけです。星は1つの単元に5つと3つまでで、同じ単元を何度解いても増えません。「正解した数」は、練習した分も数えます。</p>
      <p>「きょうの ぶん」は、6問を1区切りとして、前に解いた単元の復習、新しい問題、子どもが選ぶ問題の順に出します。6・12・18問から選べ、区切りのたびに休めます。終わったあとも6問ずつ足せます。おもちゃは6問正解するたびに1つ、区切りの所で出ます。</p>
      <p>2年生から上は、前の学年までの全部の単元で、ふつうの星5つとスペシャルの星3つがそろうと開きます。ふつうの問題は何度でも答えられますが、星がもらえるのは1回で正解したときだけです。スペシャルは、まちがい1回以内で解けるまで何度でも挑戦できます。地図の画面の「保護者モード」を入れると、全学年の問題を試せます。保護者モードの間は、星も正解した数も記録しません。画面を読みこみ直すと切れます。</p>
      <p>単元は「小学校学習指導要領（平成29年告示）解説 算数編」（文部科学省）をもとに構成した独自教材です。問題は毎回自動で作られます。文部科学省の認定・監修を受けたものではありません。</p>
      <p>記録はこの端末のブラウザの中だけに保存されます。</p><p>バージョン ${VERSION}</p><button class="pill danger" id="reset">記録をすべて消す</button></div>`);
    on('#back', () => home());
    on('[data-who]', (_, b) => { Sound.sfx.tap(); setWho(b.dataset.who); $$('[data-who]', app).forEach((x) => x.setAttribute('aria-checked', x === b)); });
    on('#setpass', () => setPass(false)); on('#nopass', () => { savePass({}); parents(); });
    on('.switch', (_, b) => { const v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', v); Sound.set(b.dataset.k, v); $('.voice', app).setAttribute('aria-checked', Sound.voiceOn); });
    on('#reset', (_, b) => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '本当に消しますか？ もう一度押すと消えます'; return; } P = blank(); save(); parents(); });
  }

  title();
  if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => {});
})();

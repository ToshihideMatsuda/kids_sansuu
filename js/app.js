/* 画面の流れ: タイトル → 星の地図 → 説明アニメ → 問題 → クリア。ほかに「おうちの方へ」。 */
(function () {
  const S = globalThis.SANSUU, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $('#app'), fx = $('#fx'), SET = 5; // 1回に出す問題数
  const ICON = {
    home: '<svg viewBox="0 0 24 24"><path d="M12 3 2.5 11.5h3V20h5v-5.5h3V20h5v-8.5h3z"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg>', pause: '<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
    voice: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9z"/><path class="wave" d="M15 8.5a4.5 4.5 0 0 1 0 7M17.5 5.5a8.5 8.5 0 0 1 0 13"/><path class="cut" d="m15.5 9 6 6m0-6-6 6"/></svg>',
    star: '<svg class="star" viewBox="0 0 24 24"><path d="m12 2 3 6.5 7 .9-5.2 4.9 1.3 7L12 17.9 5.9 21.3l1.3-7L2 9.4l7-.9z"/></svg>',
  };

  /* ---- 記録（この端末の中だけに保存） ---- */
  const KEY = 'sansuu-progress';
  const blank = () => ({ stars: 0, units: {}, recent: {} }); // units[id] = { ok: 正解数, first: 1回で正解した数 }
  let P = blank();
  try { P = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch {}
  for (const [id, r] of Object.entries(P.solved || {})) { const u = (P.units[id.split('-')[0]] ||= { ok: 0, first: 0 }); u.ok++; if (r.first) u.first++; } // 前の版の記録を引きつぐ
  delete P.solved; delete P.seen;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch {} };
  const rec = (u) => P.units[u.id] || { ok: 0, first: 0 }, got = (u) => Math.min(SET, rec(u).ok), isClear = (u) => got(u) === SET;
  // スペシャル問題: 星が5つそろった単元で挑戦できる。red = 赤い星の数、sp = 3つの型のうち自分の力で解けたもの
  const spDone = (u) => [0, 1, 2].map((t) => !!rec(u).sp?.[t]), reds = (g = grade) => (S.grades[g] || []).reduce((a, u) => a + (rec(u).red || 0), 0);
  // 星は学年ごとに数える（1問正解 = 星1つ）。単元の記録に無い星は、1年生しか無かった前の版のもの
  const sum = (g) => (S.grades[g] || []).reduce((a, u) => a + rec(u).ok, 0), stars = (g = grade) => sum(g) + (+g === 1 ? Math.max(0, P.stars - Object.keys(S.grades).reduce((a, x) => a + sum(x), 0)) : 0);

  /* ---- 共通部品 ---- */
  let run = 0, grade = 1; // run: 画面が変わったら古い処理を止めるための番号
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const luna = (text = '', top = '') => `<div class="guide">${top}<p class="bubble" aria-live="polite">${text}</p>${Luna.svg()}</div>`;
  const speak = (key, text, { mood, bubble = text } = {}) => {
    const el = $('.luna', app), b = $('.bubble', app);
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
  const counter = (sp) => `<div class="counter" aria-label="${grade}ねんせいの ほし"><small>${grade}ねん</small>${ICON.star}<b>${stars()}</b>${reds() || sp ? `<span class="red">${ICON.star}<b>${reds()}</b></span>` : ''}</div>`;
  function screen(name, html) { run++; Sound.stop(); fx.replaceChildren(); app.className = name; app.innerHTML = html; app.scrollTop = 0; voiceButton(); paintSky(); return run; }
  function voiceButton() { // ルナの声のオン・オフ。どの画面でも上に出しておく
    const b = document.createElement('button'), draw = () => { b.setAttribute('aria-checked', Sound.voiceOn); b.innerHTML = `${ICON.voice}<span>こえ</span>`; const v = $('video', app); if (v) v.muted = !Sound.voiceOn; };
    b.className = 'voice'; b.setAttribute('role', 'switch'); b.setAttribute('aria-label', 'あんないの こえ');
    b.addEventListener('click', () => { Sound.unlock(); Sound.set('voice', !Sound.voiceOn); draw(); $('.switch[data-k=voice]', app)?.setAttribute('aria-checked', Sound.voiceOn); });
    draw(); ($('header', app) || app).append(b);
  }
  const on = (sel, fn) => $$(sel, app).forEach((b) => b.addEventListener('click', (e) => { Sound.unlock(); fn(e, b); }));

  function paintSky() { // 集めた星の数だけ、空に金色の星がふえる
    const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
    const dot = (i, cls, size) => `<i class="${cls}" style="left:${(rnd(i, 1) * 100).toFixed(1)}%;top:${(rnd(i, 2) * 100).toFixed(1)}%;--s:${size}px;animation-delay:-${(rnd(i, 3) * 4).toFixed(1)}s"></i>`;
    $('#sky').innerHTML = Array.from({ length: 46 }, (_, i) => dot(i + 900, 'dust', 2 + Math.round(rnd(i, 4) * 2))).join('') + Array.from({ length: Math.min(stars(), 200) }, (_, i) => dot(i + 1, 'won', 13 + Math.round(rnd(i, 5) * 12))).join('') + Array.from({ length: Math.min(reds(), 100) }, (_, i) => dot(i + 401, 'won red', 17 + Math.round(rnd(i, 6) * 12))).join('');
  }

  /* ---- タイトル ---- */
  function title() {
    screen('title', `<div class="hero"><h1><span>${Luna.names[Luna.who]}の</span>ほしの さんすう</h1><p class="ask-who">だれと いっしょに あそぶ？</p>${whoButtons()}<button class="big go" id="start">${ICON.play}はじめる</button><small>おとが でます</small></div>${Luna.svg()}`);
    on('[data-who]', (_, b) => { Sound.sfx.tap(); setWho(b.dataset.who); title(); });
    on('#start', () => { Sound.sfx.star(); home(true); });
  }

  /* ---- 星の地図 ---- */
  function home(first) {
    const units = S.grades[grade];
    const next = units.find((u) => !isClear(u));
    const my = screen('home', `<header><div class="grades" role="tablist">${S.curriculum.filter((c) => S.grades[c.grade]).map((c) => `<button role="tab" aria-selected="${c.grade === grade}" data-grade="${c.grade}"><span>${c.icon}</span>${c.grade}ねん<em>${ICON.star}${stars(c.grade)}</em></button>`).join('')}</div>${counter()}<button class="parents">おうちの方へ</button></header>
      <div class="mapwrap">${luna(words(first ? 'hello' : 'choose'), '<button class="pill mix">🌈 おまかせ</button>')}
      <div class="map"><svg class="lines" aria-hidden="true"></svg>${units.map((u) => `<div class="unit"><button class="planet ${isClear(u) ? 'clear' : ''} ${u === next ? 'next' : ''}" data-unit="${u.id}"><span class="orb">${u.icon}</span><b>${u.title}</b><span class="stars" aria-label="${got(u)}こ クリア">${Array.from({ length: SET }, (_, i) => `<i class="${i < got(u) ? 'on' : ''}">${ICON.star}</i>`).join('')}</span></button>${isClear(u) ? `<button class="sp" data-sp="${u.id}" aria-label="${u.title}の スペシャルに ちょうせん">${spDone(u).map((x) => `<i class="${x ? 'on' : ''}">${ICON.star}</i>`).join('')}<span>スペシャル</span></button>` : ''}</div>`).join('')}</div></div>`);
    Sound.bgm('home');
    on('[data-grade]', (_, b) => { Sound.sfx.tap(); grade = +b.dataset.grade; home(); });
    on('[data-unit]', (_, b) => { Sound.sfx.tap(); begin(units.find((u) => u.id === b.dataset.unit)); });
    on('.mix', () => { Sound.sfx.tap(); quiz(units); });
    on('[data-sp]', (_, b) => { Sound.sfx.star(); quiz([units.find((u) => u.id === b.dataset.sp)], true); });
    on('.parents', gate);
    drawLines();
    (async () => {
      if (first && !(await line('hello', { mood: 'happy' }))) return;
      if (run === my) line('choose', { mood: '' });
    })();
  }
  function drawLines() { // 単元を星座の線でつなぐ
    const map = $('.map', app); if (!map) return;
    const o = map.getBoundingClientRect(), svg = $('.lines', map);
    svg.setAttribute('viewBox', `0 0 ${o.width} ${map.scrollHeight}`); svg.style.height = map.scrollHeight + 'px';
    const pts = $$('.planet', map).map((p) => { const r = $('.orb', p).getBoundingClientRect(); return [r.left - o.left + r.width / 2, r.top - o.top + r.height / 2, p.classList.contains('clear')]; });
    svg.innerHTML = pts.slice(1).map((p, i) => `<line x1="${pts[i][0]}" y1="${pts[i][1]}" x2="${p[0]}" y2="${p[1]}" class="${pts[i][2] ? 'lit' : ''}"/>`).join('');
  }
  addEventListener('resize', drawLines);

  /* ---- 説明アニメ（動画があれば動画） ---- */
  const begin = (u) => (u.video || u.scenes ? lesson(u) : quiz([u])); // 説明がまだ無い単元は、すぐ問題へ
  function lesson(u) {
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
    on('#again', () => lesson(u));
    on('#home', () => { Sound.sfx.tap(); home(); });
    on('#skip, #toquiz', () => { Sound.sfx.tap(); quiz([u]); });
  }

  /* ---- 問題 ---- */
  // 3つの型を1問ずつ。id を変えて、ふつうの問題とは別に「最近出た問題」を覚える
  const spSet = (u) => GEN.set([{ id: u.id + 'x', make: SPECIAL[u.id].map((m, t) => () => ({ ...m(), t })) }], 3, P.recent).map((q) => ({ ...q, unit: u }));
  function quiz(units, sp = false) { // units が1つならその単元、複数なら「おまかせ」。sp ならスペシャル問題
    const set = sp ? spSet(units[0]) : GEN.set(units, SET, P.recent); save();
    let k = 0, earned = 0; const won = []; Sound.bgm('play'); ask();

    function ask() {
      const q = set[k], u = q.unit;
      const input = GEN.blanks(q), opts = input ? null : q.choices, long = opts ? Math.max(...opts.map((c) => [...c.replace(/<[^>]+>/g, '')].reduce((w, x) => w + (x > '\u2fff' ? 1.7 : 1), 0))) : 0;
      const my = screen(sp ? 'quiz special' : 'quiz', `<header><button class="round" id="home" aria-label="ほしの ちずへ">${ICON.home}</button><div class="steps" aria-label="${set.length}もんちゅう ${k + 1}もんめ">${set.map((_, j) => `<i class="${won[j] ? 'on' : j === k ? 'now' : ''}">${ICON.star}</i>`).join('')}</div>${sp ? `<span class="tag">スペシャル ${u.title}</span>` : units.length > 1 ? `<span class="tag">${u.icon} ${u.title}</span>` : ''}${counter(sp)}</header>
        <div class="play ${input ? 'input' : opts ? '' : 'full'}"><section class="paper ${q.visual.type === 'text' ? 'textonly' : ''}"><div class="ask"><h2 class="${q.text.replace(/<[^>]+>/g, '').length > 54 ? 'long' : ''}">${q.text}</h2></div><div class="stage">${V.render(q.visual)}</div>${q.formula && !q.big ? `<p class="formula">${q.formula}</p>` : ''}</section>
        ${opts ? `<div class="choices ${opts.some((c) => c.includes('fr"')) ? 'mid' : long > 12 ? 'two' : long > 6 ? 'wide' : long > 4 ? 'mid' : ''}">${opts.map((c, j) => `<button data-pick="${j}" ${V.names[c] ? `aria-label="${V.names[c]}"` : ''}>${c}</button>`).join('')}</div>` : ''}${input ? answerBox(input, u.dot) : ''}${luna(input ? 'すうじを いれて、「こたえる」を おしてね！' : opts ? 'どれかな？' : 'えを タッチしてね！')}</div>`);
      fit(); let misses = 0, solved = false, n = 0;
      on('#home', () => { Sound.sfx.tap(); home(); });
      // 絵をタップして数える
      $$('.stage [data-count]', app).forEach((el) => { if (!el.closest('[data-pick]')) el.addEventListener('click', () => {
        if (solved || el.dataset.n) return; el.dataset.n = ++n; Sound.sfx.count(n);
        const st = $('.stage', app), a = st.getBoundingClientRect(), r = el.getBoundingClientRect(), b = document.createElement('b');
        b.className = 'badge'; b.textContent = n; b.style.left = r.left - a.left + r.width / 2 + 'px'; b.style.top = r.top - a.top + Math.min(r.height / 2, 40) + 'px'; st.append(b);
      }); });
      const wrong = async () => {
        misses++; Sound.sfx.oops(); await wait(350); if (run !== my || solved) return;
        if (await line(misses % 2 ? 'oops1' : 'oops2', { mood: 'think' }) && run === my && !solved) $('.bubble', app).innerHTML = input && misses >= 3 ? 'うすい すうじが こたえだよ。おなじ すうじを いれて みよう。' : q.hint;
      };
      const correct = async (b) => {
        solved = true; b.classList.add('right'); app.classList.add('solved'); Sound.stop(); Sound.sfx.good();
        $$('.badge', app).forEach((x) => x.remove());
        reveal(q);
        const r = (P.units[u.id] ||= { ok: 0, first: 0 }), star = !sp || misses < 2; // 赤い星は、まちがいが1回までのとき
        won[k] = star; if (star) earned++;
        if (!sp) { P.stars++; r.ok++; if (!misses) r.first++; } else if (star) { r.red = (r.red || 0) + 1; (r.sp ||= [0, 0, 0])[q.t] = 1; }
        save(); if (star) { flyStar(b, sp); confetti(26); }
        line(misses ? 'retryok' : 'praise' + (1 + Math.floor(Math.random() * 5)), { mood: 'happy', ...(star ? {} : { bubble: 'できたね！ あかい ほしは、つぎの ちょうせんで ねらおう！' }) });
        await wait(1100); if (run !== my) return;
        $('.play', app).insertAdjacentHTML('beforeend', `<button class="big go onward" id="next">${k + 1 < set.length ? 'つぎへ' : 'できた！'}${ICON.play}</button>`);
        on('#next', () => { Sound.sfx.tap(); ++k < set.length ? ask() : clear(units, earned, sp); });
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
  function flyStar(from, red) {
    const a = from.getBoundingClientRect(), to = $(red ? '.counter .red .star' : '.counter .star', app).getBoundingClientRect(), s = document.createElement('div');
    s.className = red ? 'fly-star red' : 'fly-star'; s.innerHTML = ICON.star; fx.append(s);
    const x0 = a.left + a.width / 2 - 45, y0 = a.top + a.height / 2 - 45, x1 = to.left + to.width / 2 - 45, y1 = to.top + to.height / 2 - 45;
    const land = () => { s.remove(); const c = $('.counter', app); if (c) { $(red ? '.red b' : 'b', c).textContent = red ? reds() : stars(); c.classList.add('bump'); } Sound.sfx.star(); };
    s.animate([{ transform: `translate(${x0}px,${y0}px) scale(.2)` }, { transform: `translate(${x0}px,${y0 - 70}px) scale(1.7) rotate(72deg)`, offset: .35 }, { transform: `translate(${x1}px,${y1}px) scale(.4) rotate(360deg)` }], { duration: 1050, easing: 'ease-in-out' }).onfinish = land;
  }
  function confetti(n) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (let i = 0; i < n; i++) { const c = document.createElement('i'); c.className = 'bit'; c.style.cssText = `left:${Math.random() * 100}%;background:${['#ffc93c', '#ff7a6b', '#5bb8ff', '#4ccb9f', '#b79bff'][i % 5]}`; fx.append(c);
      c.animate([{ transform: 'translateY(-30px)' }, { transform: `translate(${Math.random() * 160 - 80}px,105vh) rotate(${Math.random() * 900}deg)` }], { duration: 1700 + Math.random() * 1500, easing: 'cubic-bezier(.3,.2,.7,1)' }).onfinish = () => c.remove(); }
  }

  /* ---- クリア ---- */
  function clear(units, earned, sp) {
    if (sp) return spClear(units[0], earned);
    const all = S.grades[grade], one = units.length === 1 ? units[0] : null, nx = one && all[all.indexOf(one) + 1];
    screen('result', `<div class="medal"><h2>${one ? one.title : '🌈 おまかせ'}<br>クリア！</h2><div class="won-row">${Array.from({ length: earned }, (_, i) => `<i style="--d:${300 + i * 250}ms">${ICON.star}</i>`).join('')}</div><p>ほしを <b>${earned}</b>こ あつめたよ（${grade}ねんせいの ほしは ${stars()}こ）</p>
      ${one ? `<button class="big sp" id="sp">${ICON.star}スペシャルに ちょうせん！</button>` : ''}<button class="${one ? 'pill' : 'big go'}" id="more">もっと とく！${one ? '' : ICON.play}</button><div class="btns"><button class="pill" id="map">ほしの ちずへ</button>${nx ? `<button class="pill" id="nx">${nx.icon} ${nx.title}へ</button>` : ''}</div></div>${luna(S.lines.clear.text)}`);
    Sound.sfx.clear(); confetti(70);
    setTimeout(((my) => () => run === my && line('clear', { mood: 'happy' }))(run), 1500);
    on('#map', () => { Sound.sfx.tap(); home(); }); on('#nx', () => { Sound.sfx.tap(); begin(nx); }); on('#more', () => { Sound.sfx.tap(); quiz(units); }); on('#sp', () => { Sound.sfx.star(); quiz(units, true); });
  }
  function spClear(u, earned) {
    const d = spDone(u), all = d.every(Boolean);
    screen('result special', `<div class="medal"><h2>${u.title}<br>${earned ? 'スペシャル クリア！' : 'スペシャル、がんばったね！'}</h2><div class="won-row">${Array.from({ length: 3 }, (_, i) => `<i class="${i < earned ? '' : 'off'}" style="--d:${300 + i * 250}ms">${ICON.star}</i>`).join('')}</div>
      <p>${earned ? `あかい ほしを <b>${earned}</b>こ ゲット！` : 'もういちど やって みよう！'}<br>${all ? 'この たんげんは ばっちり！' : earned ? '3しゅるい ぜんぶ とけたら かんぺき！' : 'まちがいが 1かいまでなら、あかい ほしが もらえるよ。'}</p>
      <button class="big sp" id="more">${ICON.star}もういちど ちょうせん</button><div class="btns"><button class="pill" id="map">ほしの ちずへ</button></div></div>${luna(S.lines[earned === 3 ? 'clear' : 'retryok'].text)}`);
    Sound.sfx.clear(); if (earned) confetti(earned === 3 ? 90 : 40);
    setTimeout(((my) => () => run === my && line(earned === 3 ? 'clear' : 'retryok', { mood: 'happy' }))(run), 1500);
    on('#map', () => { Sound.sfx.tap(); home(); }); on('#more', () => { Sound.sfx.tap(); quiz([u], true); });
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
  function gate() {
    if (!pass.h) return adult(() => setPass(true));
    pin('保護者の方へ', 'パスコードを入力してください。', guard((v) => hash(v) === pass.h, 'パスコードがちがいます。', parents), '<button class="pill" id="forgot">パスコードを忘れた</button>');
    on('#forgot', () => adult(() => setPass(false)));
  }
  function adult(next) { // パスコードが無い・忘れたときの確認。答えはかならず4けた
    const a = 32 + Math.floor(Math.random() * 67), b = 32 + Math.floor(Math.random() * 67);
    pin('保護者の方の確認', `${a} × ${b} の答えを入力してください。（電卓を使ってもかまいません）`, guard((v) => +v === a * b, '答えがちがいます。', next));
  }
  function setPass(later) {
    const first = (note) => {
      pin('パスコードを決める', note, (v) => { pin('パスコードを決める', '確認のため、もう一度入力してください。', (w) => { if (w !== v) { first('2回の入力がちがいました。もう一度、4けたの数字を決めてください。'); return ''; } savePass({ h: hash(v) }); parents(); return ''; }); return ''; }, later ? '<button class="pill" id="later">あとで決める</button>' : '');
      on('#later', () => parents());
    };
    first('保護者の方だけが知っている、4けたの数字を決めてください。');
  }
  function parents() {
    const table = (g) => `<details ${g === '1' ? 'open' : ''}><summary><b>${g}年生（星 ${stars(g)} 個・赤い星 ${reds(g)} 個）</b></summary><div class="scroll"><table><thead><tr><th>単元</th><th>指導要領の内容</th><th>正解した数</th><th>1回で正解</th><th>スペシャル</th></tr></thead><tbody>${S.grades[g].map((u) => { const r = rec(u); return `<tr><th>${u.icon} ${u.title}</th><td>${u.area}<br><small>${u.mext}</small></td><td>${r.ok}</td><td>${r.ok ? Math.round(r.first / r.ok * 100) + '%' : '−'}</td><td>${spDone(u).filter(Boolean).length}/3</td></tr>`; }).join('')}</tbody></table></div></details>`;
    const sw = (k, name) => `<button class="switch" role="switch" aria-checked="${Sound[k + 'On']}" data-k="${k}"><span></span>${name}</button>`;
    screen('parents-page', `<div class="panel"><div class="top"><h2>おうちの方へ</h2><button class="pill" id="back">もどる</button></div>
      <div class="sw">${sw('music', '音楽')}${sw('voice', '音声ガイド')}</div>
      <h3>案内役</h3>${whoButtons()}
      <h3>パスコード</h3><div class="links"><button class="pill" id="setpass">${pass.h ? 'パスコードを変える' : 'パスコードを決める'}</button>${pass.h ? '<button class="pill" id="nopass">パスコードをやめる</button>' : ''}</div>
      <h3>学習状況</h3>${Object.keys(S.grades).map(table).join('')}
      <p>「スペシャル」は、単元の理解を確かめる少し難しい3種類の問題のうち、まちがい1回以内で解けた種類の数です。</p>
      <p>単元は「小学校学習指導要領（平成29年告示）解説 算数編」（文部科学省）をもとに構成した独自教材です。問題は毎回自動で作られます。文部科学省の認定・監修を受けたものではありません。</p>
      <p>記録はこの端末のブラウザの中だけに保存されます。</p><button class="pill danger" id="reset">記録をすべて消す</button></div>`);
    on('#back', () => home());
    on('[data-who]', (_, b) => { Sound.sfx.tap(); setWho(b.dataset.who); $$('[data-who]', app).forEach((x) => x.setAttribute('aria-checked', x === b)); });
    on('#setpass', () => setPass(false)); on('#nopass', () => { savePass({}); parents(); });
    on('.switch', (_, b) => { const v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', v); Sound.set(b.dataset.k, v); $('.voice', app).setAttribute('aria-checked', Sound.voiceOn); });
    on('#reset', (_, b) => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '本当に消しますか？ もう一度押すと消えます'; return; } P = blank(); save(); parents(); });
  }

  title();
  if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => {});
})();

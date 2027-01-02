/* 音: BGM と効果音は Web Audio でその場で合成、声は録音済みの MP3 だけ（端末の読み上げは使わない）。 */
(function (root) {
  let ctx, master, music, timer, step = 0, nextAt = 0, tune = null, token = 0, cancel = null, hush = null;
  const pref = (k, dflt) => { try { return localStorage.getItem('sansuu-' + k) ?? dflt; } catch { return dflt; } };
  const A = { musicOn: pref('music', '1') === '1', voiceOn: pref('voice', '1') === '1' };
  const el = new Audio(); el.preload = 'auto'; el.setAttribute('playsinline', '');
  const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
  const hz = (n) => 440 * 2 ** ((n - 69) / 12);

  // iPad では最初のタップの中で必ず呼ぶ
  A.unlock = () => {
    if (!ctx) {
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
      ctx = new (root.AudioContext || root.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
      music = ctx.createGain(); music.gain.value = 0; music.connect(master);
      el.src = SILENT; el.play().catch(() => {});
    }
    if (ctx.state !== 'running') ctx.resume();
  };
  function note(midi, at, len, { type = 'triangle', vol = 0.2, out = master } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = hz(midi);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, at + len);
    o.connect(g).connect(out); o.start(at); o.stop(at + len + 0.03);
  }
  const play = (list, opt) => { if (!ctx || !A.voiceOn && !A.musicOn) return; const t = ctx.currentTime + 0.02; for (const [n, at, len] of list) note(n, t + at, len, opt); };
  A.sfx = {
    tap: () => play([[84, 0, 0.09]], { vol: 0.12, type: 'sine' }),
    count: (i) => play([[72 + [0, 2, 4, 5, 7, 9, 11, 12, 14, 16][(i - 1) % 10], 0, 0.3]], { vol: 0.22 }),
    good: () => play([[72, 0, 0.25], [76, 0.1, 0.25], [79, 0.2, 0.3], [84, 0.3, 0.7]], { vol: 0.24 }),
    star: () => play([[88, 0, 0.3], [95, 0.08, 0.6]], { vol: 0.16, type: 'sine' }),
    oops: () => play([[67, 0, 0.25], [64, 0.18, 0.4]], { vol: 0.14, type: 'sine' }),
    key: () => play([[84, 0, 0.1], [88, 0.09, 0.1], [91, 0.18, 0.1], [96, 0.27, 0.45]], { vol: 0.2, type: 'triangle' }), // かぎが出た
    chest: () => { play([[59, 0, 0.14], [55, 0.1, 0.14], [52, 0.2, 0.14], [43, 0.3, 0.5]], { vol: 0.26, type: 'square' }); play([[72, 0.55, 0.12], [76, 0.63, 0.12], [79, 0.71, 0.12], [84, 0.79, 0.12], [88, 0.87, 0.2], [91, 0.95, 0.9], [84, 0.95, 0.9], [79, 0.95, 0.9]], { vol: 0.2, type: 'triangle' }); play([[96, 1.05, 0.08], [100, 1.12, 0.08], [103, 1.19, 0.08], [108, 1.26, 0.6]], { vol: 0.1, type: 'sine' }); }, // たからばこが開く（きしむ→ドン→ファンファーレ→きらきら）
    toy: () => play([[79, 0, 0.1], [83, 0.07, 0.1], [86, 0.14, 0.1], [91, 0.21, 0.1], [96, 0.28, 0.5], [91, 0.28, 0.5], [100, 0.4, 0.7]], { vol: 0.17, type: 'sine' }), // おもちゃが出てきた（きらきら）
    clear: () => play([[72, 0, 0.2], [72, 0.15, 0.2], [72, 0.3, 0.2], [76, 0.45, 0.4], [74, 0.75, 0.2], [76, 0.9, 0.2], [79, 1.05, 1.1], [72, 1.05, 1.1], [84, 1.05, 1.3]], { vol: 0.22 }),
  };

  // BGM（オリジナル）: 8分音符単位。0 は休み。
  const TUNES = {
    home: { bpm: 96, mel: [76, 0, 79, 0, 84, 0, 83, 79, 81, 0, 79, 76, 77, 0, 0, 0, 74, 0, 77, 0, 81, 0, 79, 77, 76, 0, 74, 72, 74, 0, 0, 0, 76, 0, 79, 0, 84, 0, 83, 79, 81, 0, 84, 81, 79, 0, 0, 0, 77, 0, 76, 74, 79, 0, 74, 76, 72, 0, 0, 0, 0, 0, 0, 0], bass: [48, 52, 53, 53, 50, 50, 48, 55, 48, 52, 53, 48, 50, 55, 48, 48] },
    play: { bpm: 112, mel: [72, 0, 76, 79, 0, 76, 0, 0, 74, 0, 77, 81, 0, 77, 0, 0, 76, 0, 79, 84, 0, 79, 0, 76, 74, 0, 76, 74, 71, 0, 67, 0, 72, 0, 76, 79, 0, 76, 0, 0, 81, 0, 79, 77, 0, 74, 0, 0, 76, 74, 72, 0, 74, 0, 71, 0, 72, 0, 0, 0, 79, 0, 72, 0], bass: [48, 48, 50, 50, 52, 52, 55, 55, 48, 48, 53, 50, 48, 55, 48, 48] },
  };
  function schedule() {
    const T = TUNES[tune], len = 60 / T.bpm / 2;
    if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + 0.05;
    while (nextAt < ctx.currentTime + 0.35) {
      const i = step % T.mel.length, b = T.bass[Math.floor(i / 4)];
      if (T.mel[i]) note(T.mel[i], nextAt, len * 2.2, { vol: 0.2, type: 'sine', out: music });
      if (i % 4 === 0) note(b, nextAt, len * 3, { vol: 0.28, out: music });
      if (i % 4 === 2) { note(b + 12, nextAt, len * 1.5, { vol: 0.09, out: music }); note(b + 19, nextAt, len * 1.5, { vol: 0.07, out: music }); }
      step++; nextAt += len;
    }
  }
  const level = (speaking) => music && music.gain.setTargetAtTime(!A.musicOn ? 0 : speaking ? 0.09 : 0.32, ctx.currentTime, 0.15);
  A.bgm = (name) => { if (!ctx) return; if (name !== tune) { tune = name; step = 0; } clearInterval(timer); timer = name ? setInterval(schedule, 90) : 0; level(!el.paused); };

  A.duck = (on) => level(on); // 問題文を読んでいる間だけ、BGM を小さくする
  A.stop = () => { token++; cancel?.(); cancel = hush = null; el.pause(); level(false); };
  // 読み終わったら resolve(true)、途中で止められたら resolve(false)。声が出せなくても必ず終わる。
  A.say = (key, text, onTalk = () => {}) => {
    A.stop(); const my = token;
    return new Promise((res) => {
      let done = false, guard;
      const fin = () => { if (done) return; done = true; clearTimeout(guard); el.onended = el.onerror = el.onplaying = null; onTalk(false); if (my === token) level(false); res(my === token); };
      cancel = fin;
      const silentWait = Math.max(1600, (text || '').length * 130);
      const quiet = () => { clearTimeout(guard); guard = setTimeout(fin, silentWait); }; // 声が無いときは、字を読む時間だけ待つ
      hush = () => { if (done) return; el.onended = el.onerror = el.onplaying = null; el.pause(); onTalk(false); level(false); quiet(); }; // 声だけ消して、画面の流れは続ける
      if (!A.voiceOn || !(root.SANSUU_VOICE || {})[key]) return quiet();
      level(true);
      el.onended = fin; el.onerror = quiet;
      el.onplaying = () => { onTalk(true); clearTimeout(guard); guard = setTimeout(fin, ((el.duration || 12) + 2) * 1000); };
      guard = setTimeout(quiet, 5000);
      el.src = `audio/voice/${key}.mp3?v=${root.SANSUU_VOICE[key]}`;
      el.play().catch((e) => { if (e.name !== 'AbortError') quiet(); });
    });
  };
  A.set = (k, on) => { A[k + 'On'] = on; try { localStorage.setItem('sansuu-' + k, on ? '1' : '0'); } catch {} if (k === 'voice' && !on) hush?.(); if (ctx) level(false); };
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) { ctx.suspend(); el.pause(); } else { ctx.resume(); if (el.src && !el.ended && el.onended) el.play().catch(() => {}); } });
  root.Sound = A;
})(globalThis);

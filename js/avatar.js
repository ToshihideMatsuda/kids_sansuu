/* 案内役。女の子「ルナ」と男の子「ソラ」を選べる。class で表情とポーズを切り替える: talk / happy / think
   どちらも同じ骨組み（.body .head .arm .wand）なので、動きは css の .luna が共通で使われる。 */
const LUNA = `<svg class="luna" viewBox="0 0 240 330" role="img" aria-label="ルナ">
  <ellipse cx="120" cy="318" rx="62" ry="9" fill="#0b1640" opacity=".28"/>
  <g class="body">
    <path d="M62 92c-20 42-22 92-8 128 20 12 112 12 132 0 14-36 12-86-8-128z" fill="#5a3a7e"/>
    <path d="M98 262h16v42h-16zM126 262h16v42h-16z" fill="#ffe0cc"/>
    <path d="M92 300h24v12q0 5-5 5H88q-4 0-4-5 0-9 8-12zM148 300h-24v12q0 5 5 5h23q4 0 4-5 0-9-8-12z" fill="#ff7a6b"/>
    <path d="M94 182h52l22 84q-48 16-96 0z" fill="#3f7be0"/>
    <path d="M76 250q44 14 88 0l4 16q-48 16-96 0z" fill="#ffc93c"/>
    <path d="M94 182q26 18 52 0l3 13q-29 18-58 0z" fill="#fff3d6"/>
    <path d="m120 199 5 10 11 1.6-8 7.7 2 11-10-5.3-10 5.3 2-11-8-7.7 11-1.6z" fill="#ffc93c"/>
    <rect x="109" y="166" width="22" height="24" rx="9" fill="#f9cdb4"/>
  </g>
  <g class="head">
    <circle cx="54" cy="120" r="10" fill="#ffe0cc"/><circle cx="186" cy="120" r="10" fill="#ffe0cc"/>
    <path d="M54 104q0-62 66-62t66 62q2 68-66 72-68-4-66-72z" fill="#ffe7d6"/>
    <g class="eyes open"><ellipse cx="93" cy="120" rx="9.5" ry="13" fill="#2b2350"/><ellipse cx="147" cy="120" rx="9.5" ry="13" fill="#2b2350"/><circle cx="96.5" cy="114.5" r="4" fill="#fff"/><circle cx="150.5" cy="114.5" r="4" fill="#fff"/><circle cx="90" cy="126" r="2" fill="#fff"/><circle cx="144" cy="126" r="2" fill="#fff"/></g>
    <g class="eyes smile" fill="none" stroke="#2b2350" stroke-width="5.5" stroke-linecap="round"><path d="M82 123q11-15 22 0"/><path d="M136 123q11-15 22 0"/></g>
    <g class="brows" fill="none" stroke="#5a3a7e" stroke-width="4" stroke-linecap="round"><path d="M83 99q9-6 18-2"/><path d="M157 99q-9-6-18-2"/></g>
    <ellipse cx="76" cy="141" rx="10" ry="6" fill="#ff9d9d" opacity=".65"/><ellipse cx="164" cy="141" rx="10" ry="6" fill="#ff9d9d" opacity=".65"/>
    <path class="mouth shut" d="M110 146q10 9 20 0" fill="none" stroke="#b4434f" stroke-width="4.5" stroke-linecap="round"/>
    <path class="mouth wide" d="M105 143h30q-1 20-15 20t-15-20z" fill="#b4434f"/>
    <path d="M48 120q-8-88 72-88t72 88q-8-14-14-36-20 2-36-16-32 26-76 20-8 18-18 32z" fill="#6f4a99"/>
    <path d="M72 58q20-16 46-16" fill="none" stroke="#9a78c4" stroke-width="7" stroke-linecap="round"/>
    <path d="M50 74q66-46 140 0" fill="none" stroke="#ffc93c" stroke-width="9" stroke-linecap="round"/>
    <path d="M176 32a19 19 0 1 0 17 27 16 16 0 0 1-17-27z" fill="#ffe27a"/>
  </g>
    <g class="arm left"><path d="M90 196 C66 208 58 226 56 242" stroke="#fff3d6" stroke-width="19" fill="none" stroke-linecap="round"/><circle cx="55" cy="246" r="9.5" fill="#ffe0cc"/></g>
    <g class="arm right"><path d="M150 196 C174 208 182 226 184 242" stroke="#fff3d6" stroke-width="19" fill="none" stroke-linecap="round"/><circle cx="185" cy="246" r="9.5" fill="#ffe0cc"/>
      <g class="wand"><path d="M185 246 L204 206" stroke="#c98b4a" stroke-width="5" stroke-linecap="round"/><path d="m207 178 6.2 13 14.2 2-10.4 9.8 2.6 14.2-12.6-6.9-12.6 6.9 2.6-14.2-10.4-9.8 14.2-2z" fill="#ffc93c"/></g></g></svg>`;
const SORA = `<svg class="luna sora" viewBox="0 0 240 330" role="img" aria-label="ソラ">
  <ellipse cx="120" cy="318" rx="62" ry="9" fill="#0b1640" opacity=".28"/>
  <g class="body">
    <path d="M92 186q-34 50-40 98 30 14 68 6 38 8 68-6-6-48-40-98z" fill="#ff5d5d"/>
    <path d="M98 262h16v42h-16zM126 262h16v42h-16z" fill="#ffe0cc"/>
    <path d="M92 300h24v12q0 5-5 5H88q-4 0-4-5 0-9 8-12zM148 300h-24v12q0 5 5 5h23q4 0 4-5 0-9-8-12z" fill="#3f7be0"/>
    <path d="M90 236h60l3 42h-28l-5-22-5 22H87z" fill="#2f4a8f"/>
    <path d="M94 182h52l8 62q-34 10-68 0z" fill="#4ccb9f"/>
    <path d="M86 238q34 10 68 0l1 9q-35 10-70 0z" fill="#ffc93c"/>
    <path d="M92 182q28 20 56 0l2 11q-30 20-60 0z" fill="#ff5d5d"/>
    <path d="m120 205 5 10 11 1.6-8 7.7 2 11-10-5.3-10 5.3 2-11-8-7.7 11-1.6z" fill="#ffc93c"/>
    <rect x="109" y="166" width="22" height="22" rx="9" fill="#f9cdb4"/>
  </g>
  <g class="head">
    <circle cx="54" cy="120" r="11" fill="#ffe0cc"/><circle cx="186" cy="120" r="11" fill="#ffe0cc"/>
    <path d="M54 104q0-62 66-62t66 62q2 68-66 72-68-4-66-72z" fill="#ffe7d6"/>
    <g class="eyes open"><ellipse cx="93" cy="120" rx="9.5" ry="13" fill="#2b2350"/><ellipse cx="147" cy="120" rx="9.5" ry="13" fill="#2b2350"/><circle cx="96.5" cy="114.5" r="4" fill="#fff"/><circle cx="150.5" cy="114.5" r="4" fill="#fff"/><circle cx="90" cy="126" r="2" fill="#fff"/><circle cx="144" cy="126" r="2" fill="#fff"/></g>
    <g class="eyes smile" fill="none" stroke="#2b2350" stroke-width="5.5" stroke-linecap="round"><path d="M82 123q11-15 22 0"/><path d="M136 123q11-15 22 0"/></g>
    <g class="brows" fill="none" stroke="#3a2a22" stroke-width="4" stroke-linecap="round"><path d="M83 99q9-6 18-2"/><path d="M157 99q-9-6-18-2"/></g>
    <ellipse cx="76" cy="141" rx="10" ry="6" fill="#ff9d9d" opacity=".65"/><ellipse cx="164" cy="141" rx="10" ry="6" fill="#ff9d9d" opacity=".65"/>
    <path class="mouth shut" d="M110 146q10 9 20 0" fill="none" stroke="#b4434f" stroke-width="4.5" stroke-linecap="round"/>
    <path class="mouth wide" d="M105 143h30q-1 20-15 20t-15-20z" fill="#b4434f"/>
    <path d="M50 112q-10-50 22-70-2-8 4-14 10 8 20 4 6-14 22-16-2 8 4 10 18-8 34 2-6 4-4 8 24 4 30 24-6-2-8 2 20 20 14 50-10-10-12-30-14 2-26-12-4 14-22 16 4-6 2-14-16 16-40 14 6-4 6-10-18 12-26 8-14 10-20 28z" fill="#5b3a29"/>
    <path d="M78 46q14-10 30-11" fill="none" stroke="#8a5d43" stroke-width="7" stroke-linecap="round"/>
    <path d="m168 52 5.4 11 12 1.8-8.7 8.4 2 12L168 79.500l-10.700 5.700 2-12-8.700-8.400 12-1.800z" fill="#ffc93c" stroke="#fff3d6" stroke-width="2.500" stroke-linejoin="round"/>
  </g>
    <g class="arm left"><path d="M90 196 C66 208 58 226 56 242" stroke="#4ccb9f" stroke-width="19" fill="none" stroke-linecap="round"/><circle cx="55" cy="246" r="9.5" fill="#ffe0cc"/></g>
    <g class="arm right"><path d="M150 196 C174 208 182 226 184 242" stroke="#4ccb9f" stroke-width="19" fill="none" stroke-linecap="round"/><circle cx="185" cy="246" r="9.5" fill="#ffe0cc"/>
      <g class="wand"><path d="M185 246 L204 206" stroke="#c98b4a" stroke-width="5" stroke-linecap="round"/><path d="m207 178 6.2 13 14.2 2-10.4 9.8 2.6 14.2-12.6-6.9-12.6 6.9 2.6-14.2-10.4-9.8 14.2-2z" fill="#ffc93c"/></g></g></svg>`;
globalThis.Luna = {
  who: 'sora', // 'luna' | 'sora'。はじめはソラ
  names: { luna: 'ルナ', sora: 'ソラ' },
  svg: (who = Luna.who) => (who === 'sora' ? SORA : LUNA),
  mood(el, m) { el.classList.remove('happy', 'think'); if (m) el.classList.add(m); },
};

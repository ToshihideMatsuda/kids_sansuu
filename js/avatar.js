/* 案内役「ルナ」。class で表情とポーズを切り替える: talk / happy / think */
globalThis.Luna = {
  svg: () => `<svg class="luna" viewBox="0 0 240 330" role="img" aria-label="ルナ">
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
      <g class="wand"><path d="M185 246 L204 206" stroke="#c98b4a" stroke-width="5" stroke-linecap="round"/><path d="m207 178 6.2 13 14.2 2-10.4 9.8 2.6 14.2-12.6-6.9-12.6 6.9 2.6-14.2-10.4-9.8 14.2-2z" fill="#ffc93c"/></g></g></svg>`,
  mood(el, m) { el.classList.remove('happy', 'think'); if (m) el.classList.add(m); },
};

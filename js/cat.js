// Chú mèo đen pixel 32x32: vẽ từ các bộ phận để ghép thành nhiều động tác.
// Động tác: vẫy đuôi, chớp mắt, ngáp, rửa mặt liếm tai, nằm ngủ, cười.
const S = 32;
const COLORS = {
  '#': '#0e0c12', // lông đen
  W: '#f3efe6',   // tai trong
  Y: '#f7c96a',   // mắt
  p: '#3a2410',   // con ngươi
  y: '#c9963f',   // mắt nhắm
  M: '#7a1f2b',   // miệng
  P: '#ff8fa3',   // lưỡi
};
const blank = () => Array.from({ length: S }, () => Array(S).fill('.'));
const put = (g, x, y, c = '#') => { if (x >= 0 && x < S && y >= 0 && y < S) g[y][x] = c; };
const fill = (g, x0, x1, y, c = '#') => { for (let x = x0; x <= x1; x++) put(g, x, y, c); };

// ---------- Mèo ngồi ----------
const TAILS = [
  [[23, 26], [24, 26], [25, 25], [26, 24], [26, 23], [27, 22], [27, 21], [27, 20], [26, 19]],
  [[23, 26], [24, 26], [25, 25], [26, 24], [27, 23], [28, 22], [28, 21], [29, 20], [29, 19]],
  [[23, 26], [24, 26], [25, 26], [26, 25], [27, 24], [28, 23], [29, 22], [30, 21], [30, 20]],
];

function sitting({ tail = 0, eyes = 'open', mouth = null, paw = null } = {}) {
  const g = blank();
  // tai
  put(g, 9, 2); fill(g, 8, 10, 3); fill(g, 8, 11, 4); fill(g, 8, 12, 5); fill(g, 8, 13, 6);
  put(g, 24, 2); fill(g, 23, 25, 3); fill(g, 22, 25, 4); fill(g, 21, 25, 5); fill(g, 20, 25, 6);
  put(g, 9, 4, 'W'); put(g, 9, 5, 'W'); put(g, 10, 5, 'W'); put(g, 9, 6, 'W'); put(g, 10, 6, 'W');
  put(g, 24, 4, 'W'); put(g, 24, 5, 'W'); put(g, 23, 5, 'W'); put(g, 24, 6, 'W'); put(g, 23, 6, 'W');
  // đầu
  for (let y = 7; y <= 15; y++) fill(g, 8, 25, y);
  fill(g, 9, 24, 16);
  // ria
  fill(g, 4, 7, 13); fill(g, 26, 29, 13); fill(g, 5, 7, 15); fill(g, 26, 28, 15);
  // cổ và thân
  for (let y = 17; y <= 19; y++) fill(g, 13, 21, y);
  fill(g, 12, 22, 20);
  for (let y = 21; y <= 27; y++) fill(g, 11, 22, y);
  fill(g, 12, 22, 28); fill(g, 13, 21, 29);
  fill(g, 12, 15, 30); fill(g, 18, 21, 30);
  // đuôi dày 2 điểm ảnh
  for (const [x, y] of TAILS[tail]) { put(g, x, y); put(g, x + 1, y); }
  // mắt
  if (eyes === 'open') {
    fill(g, 10, 14, 11, 'Y'); fill(g, 11, 13, 12, 'Y'); put(g, 13, 11, 'p'); put(g, 13, 12, 'p');
    fill(g, 19, 23, 11, 'Y'); fill(g, 20, 22, 12, 'Y'); put(g, 20, 11, 'p'); put(g, 20, 12, 'p');
  } else if (eyes === 'closed') {
    fill(g, 10, 14, 12, 'y'); fill(g, 19, 23, 12, 'y');
  } else if (eyes === 'happy') {
    fill(g, 11, 13, 11, 'Y'); put(g, 10, 12, 'Y'); put(g, 14, 12, 'Y');
    fill(g, 20, 22, 11, 'Y'); put(g, 19, 12, 'Y'); put(g, 23, 12, 'Y');
  } else if (eyes === 'squeeze') {
    put(g, 10, 11, 'y'); fill(g, 11, 14, 12, 'y'); put(g, 23, 11, 'y'); fill(g, 19, 22, 12, 'y');
  }
  // miệng
  if (mouth === 'yawn') { fill(g, 15, 18, 13, 'M'); fill(g, 15, 18, 14, 'M'); fill(g, 16, 17, 15, 'P'); }
  if (mouth === 'tongue') { put(g, 16, 15, 'P'); put(g, 17, 15, 'P'); put(g, 16, 16, 'P'); }
  // chân trước giơ lên rửa mặt (lộ ra ngoài viền đầu bên trái)
  if (paw !== null) {
    const top = paw === 0 ? 9 : 11;
    for (let y = top; y <= top + 3; y++) fill(g, 5, 7, y);
    fill(g, 7, 10, top + 4); fill(g, 9, 11, top + 5);
    for (let y = top + 6; y <= 20; y++) put(g, 11, y);
  }
  return g;
}

// ---------- Mèo nằm ngủ ----------
function sleeping(breath = 0) {
  const g = blank();
  // tai
  put(g, 6, 14); fill(g, 5, 7, 15); fill(g, 5, 8, 16); fill(g, 5, 9, 17);
  put(g, 14, 14); fill(g, 13, 15, 15); fill(g, 12, 15, 16); fill(g, 11, 15, 17);
  put(g, 6, 16, 'W'); put(g, 6, 17, 'W'); put(g, 14, 16, 'W'); put(g, 14, 17, 'W');
  // đầu
  for (let y = 18; y <= 25; y++) fill(g, 4, 16, y);
  fill(g, 5, 15, 26);
  // mắt nhắm
  fill(g, 6, 8, 22, 'y'); fill(g, 11, 13, 22, 'y');
  // ria
  fill(g, 1, 3, 23); fill(g, 2, 3, 25);
  // thân, phập phồng khi thở
  const t = breath ? 20 : 21;
  fill(g, 15, 25, t); fill(g, 14, 26, t + 1);
  for (let y = t + 2; y <= 28; y++) fill(g, 13, 28, y);
  fill(g, 14, 27, 29);
  // đuôi quấn ra trước
  fill(g, 6, 27, 30); fill(g, 4, 6, 29); put(g, 3, 28); put(g, 4, 28);
  return g;
}

// ---------- Vẽ ra SVG (gộp các điểm liền nhau cùng màu) ----------
function toSvg(g, size, cls = '') {
  let rects = '';
  g.forEach((row, y) => {
    let x = 0;
    while (x < S) {
      const c = row[x];
      if (!COLORS[c]) { x++; continue; }
      let w = 1;
      while (x + w < S && row[x + w] === c) w++;
      rects += `<rect x="${x}" y="${y}" width="${w}" height="1.04" fill="${COLORS[c]}"/>`;
      x += w;
    }
  });
  return `<svg class="cat ${cls}" viewBox="0 0 ${S} ${S}" width="${size}" height="${size}" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
}

const FRAMES = {
  idle: sitting(),
  happy: sitting({ eyes: 'happy', tail: 2 }),
  sleep: sleeping(),
};
const cache = new Map();
const frame = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };

// Mèo tĩnh: dùng ở thanh trên, thông báo đúng sai, bảng xếp hạng
export const catSvg = (mood = 'idle', size = 64) => toSvg(FRAMES[mood] || FRAMES.idle, size);

// Mèo động: chèn vào trang, tự chạy khi xuất hiện
export const catLive = (size = 96, mode = 'idle') =>
  `<span class="cat-live ${mode}" data-size="${size}" data-mode="${mode}" role="img" aria-label="Chú mèo đen">${toSvg(FRAMES[mode === 'sleep' ? 'sleep' : mode] || FRAMES.idle, size)}</span>`;

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
let lastPoke = Date.now();
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { lastPoke = Date.now(); }, { passive: true }));

const TAIL_LOOP = [0, 1, 2, 1];

function animate(el) {
  if (el.dataset.on) return;
  el.dataset.on = '1';
  const size = Number(el.dataset.size) || 96;
  const happy = el.dataset.mode === 'happy';
  let state = el.dataset.mode === 'sleep' ? 'sleep' : 'idle';
  let t = 0, act = 0, nextAct = rand(25, 50), nextBlink = rand(12, 25), bored = 0, shown = '';

  const draw = (key, make) => {
    if (key === shown) return;
    shown = key;
    el.innerHTML = toSvg(frame(key, make), size) + (state === 'sleep' ? '<span class="zzz"><em>z</em><b>z</b><i>Z</i></span>' : '');
    el.classList.toggle('sleeping', state === 'sleep');
  };

  el.addEventListener('click', () => {
    if (state === 'sleep') { state = 'yawn'; act = 0; }
    else { state = 'pet'; act = 0; }
    bored = 0;
  });

  const tick = () => {
    if (!el.isConnected) { clearInterval(timer); return; }
    t++;
    const tail = TAIL_LOOP[Math.floor(t / (happy ? 1 : 2)) % 4];
    if (state === 'sleep') {
      draw(`sleep${Math.floor(t / 8) % 2}`, () => sleeping(Math.floor(t / 8) % 2));
      return;
    }
    if (state === 'yawn') {
      act++;
      const open = act > 2 && act < 9;
      draw(`yawn${open}${tail}`, () => sitting({ tail, eyes: 'squeeze', mouth: open ? 'yawn' : null }));
      if (act > 11) { state = bored >= 3 && Date.now() - lastPoke > 20000 ? 'sleep' : 'idle'; nextAct = t + rand(30, 60); }
      return;
    }
    if (state === 'lick') {
      act++;
      const paw = Math.floor(act / 3) % 2;
      draw(`lick${paw}${tail}`, () => sitting({ tail, eyes: 'closed', mouth: paw ? 'tongue' : null, paw }));
      if (act > 18) { state = 'idle'; nextAct = t + rand(30, 60); }
      return;
    }
    if (state === 'pet') {
      act++;
      draw(`happy${tail}`, () => sitting({ tail, eyes: 'happy' }));
      if (act > 8) state = 'idle';
      return;
    }
    // đứng yên: vẫy đuôi, thỉnh thoảng chớp mắt
    let eyes = happy ? 'happy' : 'open';
    if (!happy && t >= nextBlink) { eyes = 'closed'; if (t > nextBlink) nextBlink = t + rand(15, 30); }
    draw(`idle${eyes}${tail}`, () => sitting({ tail, eyes }));
    // chán thì ngáp, rửa mặt; chán lâu không ai chơi thì ngủ
    if (!happy && t >= nextAct) {
      bored++;
      act = 0;
      if (bored >= 3 && Date.now() - lastPoke > 20000) state = 'yawn';
      else state = Math.random() < 0.5 ? 'yawn' : 'lick';
    }
  };
  if (reduced()) return draw(state === 'sleep' ? 'sleep0' : happy ? 'happy' : 'idle', () => (state === 'sleep' ? sleeping() : sitting({ eyes: happy ? 'happy' : 'open' })));
  const timer = setInterval(tick, 160);
  tick();
}

// Tự bật mọi mèo động xuất hiện trong trang
export const startCats = (root = document.body) => {
  const scan = () => root.querySelectorAll('.cat-live:not([data-on])').forEach(animate);
  new MutationObserver(scan).observe(root, { childList: true, subtree: true });
  scan();
};

export const CAT_FRAMES = { sitting, sleeping, COLORS, S };

// Chú mèo đen pixel lấy từ ảnh mẫu (lưới 64x64), ghép thêm các động tác:
// vẫy đuôi, chớp mắt, ngáp, liếm chân rửa mặt, nằm ngủ, cười.
const S = 64;
const COLORS = {
  '#': '#0b0a0d', // lông đen
  W: '#fefefe',   // tai trong, ánh mắt
  w: '#fef5db',
  Y: '#fed883',   // mắt
  o: '#b39f67',   // viền mắt, mắt nhắm
  M: '#7a1f2b',   // miệng
  P: '#ff8fa3',   // lưỡi
};

// Lấy từ ảnh mẫu, mỗi ký tự là một điểm ảnh
const BASE = [
  '................................................................',
  '................................................................',
  '................................................................',
  '................................................................',
  '................................................................',
  '..................##.............................##.............',
  '.................#####..........................####............',
  '.................#####.........................#####............',
  '.................######.......................######............',
  '.................########....................#######............',
  '.................#WW#####....................####WW#............',
  '.................#WW######.................######WW#............',
  '.................#WW######...............########WW#............',
  '.................#WWW#######.............#######WWW#............',
  '.................#WWW###########################WWW#............',
  '.................#WWWW##########################WWW#............',
  '.................#WWWWW#######################WWWWW#............',
  '.................#WWWWW#######################WWWWW#............',
  '.................#WWWWW#######################WWWWW#............',
  '.................#WWW###########################WWW#............',
  '.................##.################################............',
  '.................###################################............',
  '.................###################################............',
  '.................###################################............',
  '.................###################################............',
  '.................###################################............',
  '.................###################################............',
  '.................###################################............',
  '.................######Yo###WYY#######oY###WwY######............',
  '.................######Yo##WWYY#######oY####wY######............',
  '.................####oYYo####YY#######oY#####YYY####............',
  '.................######YYYYYY###########YYYYYY######............',
  '.................######YYYYYY###########YYYYYY######............',
  '..................#################################.............',
  '..................#################################.............',
  '..............#########################################.........',
  '....................#############################...............',
  '....................#############################...............',
  '...............#####################################............',
  '.......................#######################..................',
  '.......................#######################..................',
  '..........................#################.....................',
  '..........................#################..............##.....',
  '..........................#################..............##.....',
  '.........................####################..........#####....',
  '........................#####################..........#####....',
  '........................#####################..........#####....',
  '.......................#######################........#####.....',
  '.......................#######################......######......',
  '.......................#######################......#####.......',
  '.......................#######################...######.........',
  '.......................#######################...######.........',
  '.......................###############################..........',
  '.......................#############################............',
  '.......................############################.............',
  '.......................##########################...............',
  '.....................###########################................',
  '.....................###########################................',
  '.....................###########################................',
  '......................#########################.................',
  '.......................#######################..................',
  '..........................#################.....................',
  '..........................#################.....................',
  '............................######.######.......................'
];

const grid = () => BASE.map(r => [...r]);
const put = (g, x, y, c = '#') => { if (x >= 0 && x < S && y >= 0 && y < S) g[y][x] = c; };
const fill = (g, x0, x1, y, c = '#') => { for (let x = x0; x <= x1; x++) put(g, x, y, c); };

// Vùng mắt trong ảnh: hàng 28–32, mắt trái cột 21–30, mắt phải cột 38–48
function clearEyes(g) {
  for (let y = 28; y <= 32; y++) for (let x = 21; x <= 48; x++) if (g[y][x] !== '.') g[y][x] = '#';
}
function setEyes(g, eyes) {
  if (eyes === 'open') return;
  clearEyes(g);
  if (eyes === 'closed') { fill(g, 23, 28, 32, 'o'); fill(g, 40, 45, 32, 'o'); }
  if (eyes === 'squeeze') { put(g, 23, 30, 'o'); fill(g, 24, 28, 31, 'o'); put(g, 45, 30, 'o'); fill(g, 40, 44, 31, 'o'); }
  if (eyes === 'happy') {
    fill(g, 24, 27, 30, 'Y'); put(g, 23, 31, 'Y'); put(g, 28, 31, 'Y'); put(g, 23, 32, 'Y'); put(g, 28, 32, 'Y');
    fill(g, 41, 44, 30, 'Y'); put(g, 40, 31, 'Y'); put(g, 45, 31, 'Y'); put(g, 40, 32, 'Y'); put(g, 45, 32, 'Y');
  }
}

// Đuôi: các điểm từ hàng 42 đến 51, cột từ 47 trở ra; vẫy bằng cách lệch ngọn đuôi
function wagTail(g, amp) {
  if (!amp) return;
  const cells = [];
  for (let y = 42; y <= 51; y++) for (let x = 47; x < S; x++) if (BASE[y][x] === '#') { cells.push([x, y]); g[y][x] = '.'; }
  for (const [x, y] of cells) put(g, x + Math.round(amp * (52 - y) / 10), y, '#');
}

function sitting({ tail = 0, eyes = 'open', mouth = null, paw = null } = {}) {
  const g = grid();
  wagTail(g, [0, 2, 4, 2, 0, -2][tail] ?? 0);
  setEyes(g, eyes);
  if (mouth === 'yawn') {
    fill(g, 33, 36, 33, 'M'); fill(g, 32, 37, 34, 'M'); fill(g, 32, 37, 35, 'M'); fill(g, 34, 35, 35, 'P');
    fill(g, 33, 36, 36, 'M'); fill(g, 34, 35, 36, 'P'); fill(g, 34, 35, 37, '#');
  }
  if (mouth === 'tongue') { fill(g, 34, 35, 34, 'P'); fill(g, 34, 35, 35, 'P'); put(g, 34, 36, 'P'); }
  if (paw !== null) {
    // chân trước giơ lên cạnh má, nối xuống thân
    const t = paw === 0 ? 24 : 28;
    fill(g, 12, 16, t); for (let y = t + 1; y <= t + 5; y++) fill(g, 11, 17, y); fill(g, 12, 17, t + 6);
    for (let k = 0; k <= 10; k++) { const x = 14 + Math.round(k * 0.9), y = t + 7 + k; fill(g, x, x + 3, y); }
  }
  return g;
}

// Nằm ngủ: đầu lấy từ ảnh, đặt lên thân nằm dài
function sleeping(breath = 0) {
  const g = Array.from({ length: S }, () => Array(S).fill('.'));
  const top = breath ? 43 : 44;
  for (let y = top; y <= 60; y++) {
    const inset = y === top ? 4 : y === top + 1 ? 2 : y === 60 ? 2 : 0;
    fill(g, 18 + inset, 60 - inset, y);
  }
  fill(g, 6, 52, 61); fill(g, 4, 8, 60); fill(g, 3, 5, 59); // đuôi quấn phía trước
  const head = grid();
  setEyes(head, 'closed');
  const dy = 22, dx = -12;
  for (let y = 5; y <= 38; y++) for (let x = 11; x < S; x++) {
    const c = head[y][x];
    if (c !== '.' && y + dy < S) put(g, x + dx, y + dy, c);
  }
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
  return `<svg class="cat ${cls}" viewBox="2 2 62 62" width="${size}" height="${size}" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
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

const TAIL_LOOP = [0, 1, 2, 3, 4, 5];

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
    const tail = TAIL_LOOP[Math.floor(t / (happy ? 1 : 2)) % TAIL_LOOP.length];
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

import { BREEDS, fromBlack, pawHit } from './breeds.js';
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

// Đuôi: xoá đuôi gốc rồi vẽ lại thành đường cong lượn sóng từ gốc lên ngọn.
// phase 0..TAIL_STEPS-1 là một vòng vẫy.
export const TAIL_STEPS = 24;
function wagTail(g, phase) {
  if (phase == null) return;
  for (let y = 40; y <= 51; y++) for (let x = 48; x < S; x++) if (g[y][x] === '#') g[y][x] = '.';
  const bx = 51.5, by = 51.5, dx = 6.5, dy = -10.5;          // gốc và hướng tới ngọn
  const len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len; // pháp tuyến để uốn
  const a = phase / TAIL_STEPS * Math.PI * 2;
  for (let k = 0; k <= 60; k++) {
    const t = k / 60;
    const bend = 3.6 * t * Math.sin(a - t * Math.PI * 1.3);   // sóng chạy dọc thân đuôi
    const cx = bx + dx * t + nx * bend, cy = by + dy * t + ny * bend;
    const r = 2.3 - 1.1 * t;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x + .5 - cx) ** 2 + (y + .5 - cy) ** 2 <= r * r) put(g, x, y, '#');
  }
}

function sitting({ tail = null, eyes = 'open', mouth = null, paw = null } = {}) {
  const g = grid();
  wagTail(g, tail);
  setEyes(g, eyes);
  if (mouth === 'yawn') {
    fill(g, 33, 36, 33, 'M'); fill(g, 32, 37, 34, 'M'); fill(g, 32, 37, 35, 'M'); fill(g, 34, 35, 35, 'P');
    fill(g, 33, 36, 36, 'M'); fill(g, 34, 35, 36, 'P'); fill(g, 34, 35, 37, '#');
  }
  if (mouth === 'tongue') { fill(g, 34, 35, 34, 'P'); fill(g, 34, 35, 35, 'P'); put(g, 34, 36, 'P'); }
  if (paw !== null) {
    // chân trước giơ lên cạnh má, nối xuống thân
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (pawHit(x, y, paw)) g[y][x] = '#';
    // chân trước bên trái đã giơ lên nên bỏ bàn chân dưới đất
    for (let y = 61; y <= 63; y++) for (let x = 20; x <= 34; x++) g[y][x] = '.';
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
  g.face = { dx, dy };
  return g;
}

// ---------- Vẽ ra SVG (gộp các điểm liền nhau cùng màu) ----------
// ---------- Bộ lông ----------
// Mèo đen lấy từ ảnh gốc; các giống mèo màu được vẽ riêng trong breeds.js
export const SKINS = { black: { name: 'Mèo đen' }, ...BREEDS };
let skin = 'black';
export const setSkin = id => { skin = SKINS[id] ? id : 'black'; };
export const getSkin = () => skin;

const sit = (opts = {}, id = skin) => (id === 'black' ? sitting(opts) : fromBlack(id, sitting(opts), BASE, opts));
const slp = (breath = 0, id = skin) => (id === 'black' ? sleeping(breath) : fromBlack(id, sleeping(breath), BASE, { sleep: true }));

function toSvg(g, size, cls = '') {
  const colorOf = g.colors ? c => c : c => COLORS[c];
  let rects = '';
  g.forEach((row, y) => {
    let x = 0;
    while (x < S) {
      const col = colorOf(row[x]);
      if (!col) { x++; continue; }
      let w = 1;
      while (x + w < S && colorOf(row[x + w]) === col) w++;
      rects += `<rect x="${x}" y="${y}" width="${w}" height="1.04" fill="${col}"/>`;
      x += w;
    }
  });
  return `<svg class="cat ${cls}" viewBox="2 2 62 62" width="${size}" height="${size}" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
}

// Ảnh xem trước của một bộ lông (dùng trong mục chọn mèo)
export const catPreview = (id, size = 64) => toSvg(sit({}, id), size);

const cache = new Map();
const frame = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };

// Mèo động: chèn vào trang, tự chạy khi xuất hiện
// id: bộ lông riêng (vd mèo của người khác trên bảng xếp hạng); bỏ trống thì theo mèo của mình
export const catLive = (size = 96, mode = 'idle', id = '') => {
  const own = SKINS[id] ? id : '';
  const k = own || skin;
  return `<span class="cat-live ${mode}" data-size="${size}" data-mode="${mode}" ${own ? `data-skin="${own}"` : ''} role="img" aria-label="${SKINS[k].name}">${toSvg(mode === 'sleep' ? slp(0, k) : sit({ eyes: mode === 'happy' ? 'happy' : 'open' }, k), size)}</span>`;
};

// Mọi chú mèo nhỏ (thanh trên, thông báo, bảng xếp hạng) cũng cử động
export const catSvg = (mood = 'idle', size = 64) => catLive(size, mood);

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
let lastPoke = Date.now();
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { lastPoke = Date.now(); }, { passive: true }));

const TAIL_LOOP = Array.from({ length: TAIL_STEPS }, (_, i) => i);

function animate(el) {
  if (el.dataset.on) return;
  el.dataset.on = '1';
  const size = Number(el.dataset.size) || 96;
  const own = el.dataset.skin || '';
  const who = () => own || skin;
  const happy = el.dataset.mode === 'happy';
  let state = el.dataset.mode === 'sleep' ? 'sleep' : 'idle';
  let f = 0, t = 0, redraw = null, act = 0, nextAct = rand(25, 50), nextBlink = rand(12, 25), bored = 0, shown = '';

  const draw = (key, make) => {
    key += '|' + who();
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
    // đuôi chạy mỗi 80ms (24 khung một vòng), các động tác khác mỗi 160ms
    f++;
    const tail = TAIL_LOOP[(happy ? f * 2 : f) % TAIL_LOOP.length];
    if (f % 2) { if (redraw && state !== 'sleep') redraw(tail); return; }
    t++;
    if (state === 'sleep') {
      draw(`sleep${Math.floor(t / 8) % 2}`, () => slp(Math.floor(t / 8) % 2, who()));
      return;
    }
    if (state === 'yawn') {
      act++;
      const open = act > 2 && act < 9;
      (redraw = tl => draw(`yawn${open}${tl}`, () => sit({ tail: tl, eyes: 'squeeze', mouth: open ? 'yawn' : null }, who())))(tail);
      if (act > 11) { state = bored >= 3 && Date.now() - lastPoke > 20000 ? 'sleep' : 'idle'; nextAct = t + rand(30, 60); }
      return;
    }
    if (state === 'lick') {
      act++;
      const paw = Math.floor(act / 3) % 2;
      (redraw = tl => draw(`lick${paw}${tl}`, () => sit({ tail: tl, eyes: 'closed', mouth: paw ? 'tongue' : null, paw }, who())))(tail);
      if (act > 18) { state = 'idle'; nextAct = t + rand(30, 60); }
      return;
    }
    if (state === 'pet') {
      act++;
      (redraw = tl => draw(`happy${tl}`, () => sit({ tail: tl, eyes: 'happy' }, who())))(tail);
      if (act > 8) state = 'idle';
      return;
    }
    // đứng yên: vẫy đuôi, thỉnh thoảng chớp mắt
    let eyes = happy ? 'happy' : 'open';
    if (!happy && t >= nextBlink) { eyes = 'closed'; if (t > nextBlink) nextBlink = t + rand(15, 30); }
    (redraw = tl => draw(`idle${eyes}${tl}`, () => sit({ tail: tl, eyes }, who())))(tail);
    // chán thì ngáp, rửa mặt; chán lâu không ai chơi thì ngủ
    if (!happy && t >= nextAct) {
      bored++;
      act = 0;
      if (bored >= 3 && Date.now() - lastPoke > 20000) state = 'yawn';
      else state = Math.random() < 0.5 ? 'yawn' : 'lick';
    }
  };
  if (reduced()) return draw(state === 'sleep' ? 'sleep0' : happy ? 'happy' : 'idle', () => (state === 'sleep' ? slp(0, who()) : sit({ eyes: happy ? 'happy' : 'open' }, who())));
  const timer = setInterval(tick, 80);
  tick();
}

// Tự bật mọi mèo động xuất hiện trong trang
export const startCats = (root = document.body) => {
  const scan = () => root.querySelectorAll('.cat-live:not([data-on])').forEach(animate);
  new MutationObserver(scan).observe(root, { childList: true, subtree: true });
  scan();
};

export const CAT_FRAMES = { sitting, sleeping, COLORS, S, toSvg, sit, slp };

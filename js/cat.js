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
    const t = paw === 0 ? 24 : 28;
    fill(g, 11, 17, t - 1); for (let y = t; y <= t + 6; y++) fill(g, 9, 19, y); fill(g, 10, 19, t + 7);
    for (let k = 0; k <= 10; k++) { const x = 11 + Math.round(k * 0.9), y = t + 8 + k; fill(g, x, x + 7, y); }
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
// Mỗi bộ lông tô lại các điểm '#' của mèo theo vùng (mặt, ngực, đuôi...) và đổi màu mắt, tai.
const CX = 34.5;
const isTail = (x, y) => x >= 47 && y >= 38 && y <= 53;
const isMuzzle = (x, y) => y >= 31 && y <= 39 && Math.abs(x - CX) <= Math.min(7, (y - 28) * 1.1);
// ngực bông: mép lởm chởm như lông
const isChest = (x, y) => y >= 38 && y <= 59 && ((x - CX) / (6.5 + (y % 2 ? .9 : 0))) ** 2 + ((y - 47) / 11) ** 2 <= 1;
const isPaws = (x, y) => y >= 60;
const isEarTip = (x, y) => y <= 13;
// vằn mướp: chữ M trên trán, vằn má, vằn cong hai bên thân, khoanh đuôi
const stripe = (x, y) => {
  if (isTail(x, y)) return y % 3 === 0;
  if (y < 27) return (y >= 14 && y <= 22 && (x === 34 || ((x === 30 || x === 38) && y >= 16)))
    || ((x < 23 || x > 46) && y >= 21 && y % 3 === 0);
  if (y <= 38) return (x < 22 || x > 47) && y >= 30 && y % 2 === 0;
  const d = Math.abs(x - CX);
  return d > 5 && (y + Math.round(d / 2.5)) % 4 === 0;
};
export const SKINS = {
  black:   { name: 'Mèo đen', fur: () => '#0b0a0d' },
  white:   { name: 'Mèo trắng', line: '#9c9488', blush: true, whisker: '#b9b1a5', ear: '#ffb3c1', eye: '#7cc3f0', eyeDark: '#3f84b8', fur: () => '#f7f4ee' },
  tabby:   { name: 'Mèo mướp', line: '#2b231a', ear: '#e9a8a0', nose: '#c9767a', fur: (x, y) => (stripe(x, y) ? '#4a3d2e' : isMuzzle(x, y) || isChest(x, y) ? '#c2b39b' : '#8d7b62') },
  orange:  { name: 'Mèo cam trắng', line: '#7a4417', ear: '#ffb3a1', blush: true,
    fur: (x, y) => (isMuzzle(x, y) || isChest(x, y) || isPaws(x, y) ? '#fbf6ec' : stripe(x, y) ? '#c96f26' : '#f0a04b') },
  calico:  { name: 'Mèo tam thể', line: '#5c534b', ear: '#ffb3c1', blush: true,
    fur: (x, y) => (isTail(x, y) || (x > 38 && y < 26 && !isMuzzle(x, y)) || (x < 29 && y > 50) ? '#1d1a1f'
      : (x < 31 && y < 27 && !isMuzzle(x, y)) || (x > 37 && y > 42 && y < 58) ? '#e8933f' : '#fbf6ec') },
  // Mèo thưởng: mở khoá theo tiến độ học
  british: { name: 'Mèo Anh lông ngắn', reward: true, line: '#3b434e', ear: '#c9a3a8', nose: '#8a6f78', whisker: '#cfd5dc', eye: '#f2a03d', eyeDark: '#b0651c', fur: (x, y) => (isMuzzle(x, y) ? '#909aa8' : '#7b8696') },
  russian: { name: 'Mèo Nga mắt xanh', reward: true, line: '#26394b', ear: '#b996a3', nose: '#6f5a6b', whisker: '#c9d6e2', eye: '#8be37a', eyeDark: '#3f9a3a', fur: (x, y) => (isMuzzle(x, y) || isChest(x, y) ? '#6d89a2' : '#5d7891') },
  mau:     { name: 'Mèo Ai Cập', reward: true, line: '#433b30', ear: '#f0b7a8', nose: '#c8747a', eye: '#a6dc5e', eyeDark: '#5f9a2c',
    fur: (x, y) => (y < 27 ? (y >= 15 && y <= 22 && [31, 34, 37].includes(x) ? '#433b30' : '#cfc6b3')
      : x % 5 < 2 && y % 5 < 2 && (Math.floor(x / 5) + Math.floor(y / 5)) % 2 && !isMuzzle(x, y) ? '#433b30'
      : isTail(x, y) && y % 3 === 0 ? '#433b30' : '#cfc6b3') },
  siamese: { name: 'Mèo Xiêm', reward: true, line: '#4a3426', ear: '#c99a8a', nose: '#5a3b2c', whisker: '#e9dcc6', eye: '#5fb0ee', eyeDark: '#2f72ad',
    fur: (x, y) => (isEarTip(x, y) || isTail(x, y) || isPaws(x, y) || ((x - CX) / 9.5) ** 2 + ((y - 32) / 7) ** 2 <= 1 ? '#4f3727' : '#f1e5cd') },
};
let skin = 'black';
export const setSkin = id => { skin = SKINS[id] ? id : 'black'; };
export const getSkin = () => skin;

// pha màu: t > 0 sáng hơn, t < 0 tối hơn
const shade = (hex, t) => {
  const n = parseInt(hex.slice(1), 16), to = t > 0 ? 255 : 0, k = Math.abs(t);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v + (to - v) * k));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
};
const NOSE = new Set(['33,33', '34,33', '35,33', '34,34']);
const MOUTH = new Set(['33,35', '35,35', '32,34', '36,34']);
const TOES = new Set(['30,62', '30,63', '32,62', '32,63', '37,62', '37,63', '39,62', '39,63']);

const colorAt = (g, x, y, sk) => {
  const c = g[y][x];
  const f = g.face || { dx: 0, dy: 0 };
  const fx = x - f.dx, fy = y - f.dy;           // toạ độ trên khuôn mặt gốc
  const isFace = fy >= 5 && fy <= 39;
  if (c !== '#') {
    if (c === 'W') return isFace && fy >= 27 ? '#ffffff' : sk.ear ? (fy >= 16 ? shade(sk.ear, -.12) : sk.ear) : COLORS.W;
    return c === 'Y' ? sk.eye || COLORS.Y : c === 'o' ? sk.eyeDark || COLORS.o : COLORS[c];
  }
  if (!sk.line) return sk.fur(x, y);              // mèo đen giữ nguyên ảnh gốc
  // râu
  if (isFace && fy >= 33 && fy <= 38 && (fx < 19 || fx > 50)) return sk.whisker || shade(sk.line, .35);
  const empty = (xx, yy) => !COLORS[(g[yy] || [])[xx]];
  if (empty(x - 1, y) || empty(x + 1, y) || empty(x, y - 1) || empty(x, y + 1)) return sk.line;
  // mũi, miệng, má hồng
  if (isFace && NOSE.has(`${fx},${fy}`)) return sk.nose || '#e9808f';
  if (isFace && MOUTH.has(`${fx},${fy}`)) return shade(sk.line, .15);
  if (!g.face && TOES.has(`${x},${y}`)) return shade(sk.line, .2);
  let col = sk.fur(x, y);
  if (sk.blush && isFace && ((fx - 23.5) ** 2 + (fy - 35) ** 2 <= 2.3 || (fx - 45.5) ** 2 + (fy - 35) ** 2 <= 2.3)) col = '#f6b8bf';
  // đổ bóng: sáng phía trên bên trái, tối phía dưới bên phải
  if (empty(x + 2, y) || empty(x, y + 2) || empty(x + 1, y + 1)) col = shade(col, -.24);
  else if (empty(x + 3, y) || empty(x, y + 3)) col = shade(col, -.1);
  else if (empty(x - 2, y) || empty(x, y - 2) || empty(x - 1, y - 1)) col = shade(col, .2);
  // bóng sáng trên đầu cho lông trông mượt
  if (isFace && (fx - 28) ** 2 / 9 + (fy - 19) ** 2 / 3 <= 1) col = shade(col, .14);
  return col;
};

function toSvg(g, size, cls = '', id = skin) {
  const sk = SKINS[id] || SKINS.black;
  let rects = '';
  g.forEach((row, y) => {
    let x = 0;
    while (x < S) {
      if (!COLORS[row[x]]) { x++; continue; }
      const col = colorAt(g, x, y, sk);
      let w = 1;
      while (x + w < S && COLORS[row[x + w]] && colorAt(g, x + w, y, sk) === col) w++;
      rects += `<rect x="${x}" y="${y}" width="${w}" height="1.04" fill="${col}"/>`;
      x += w;
    }
  });
  return `<svg class="cat ${cls}" viewBox="2 2 62 62" width="${size}" height="${size}" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
}

// Ảnh xem trước của một bộ lông (dùng trong mục chọn mèo)
export const catPreview = (id, size = 64) => toSvg(FRAMES.idle, size, '', id);

const FRAMES = {
  idle: sitting(),
  happy: sitting({ eyes: 'happy' }),
  sleep: sleeping(),
};
const cache = new Map();
const frame = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };

// Mèo động: chèn vào trang, tự chạy khi xuất hiện
export const catLive = (size = 96, mode = 'idle') =>
  `<span class="cat-live ${mode}" data-size="${size}" data-mode="${mode}" role="img" aria-label="Chú mèo đen">${toSvg(FRAMES[mode === 'sleep' ? 'sleep' : mode] || FRAMES.idle, size)}</span>`;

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
  const happy = el.dataset.mode === 'happy';
  let state = el.dataset.mode === 'sleep' ? 'sleep' : 'idle';
  let f = 0, t = 0, redraw = null, act = 0, nextAct = rand(25, 50), nextBlink = rand(12, 25), bored = 0, shown = '';

  const draw = (key, make) => {
    key += '|' + skin;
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
      draw(`sleep${Math.floor(t / 8) % 2}`, () => sleeping(Math.floor(t / 8) % 2));
      return;
    }
    if (state === 'yawn') {
      act++;
      const open = act > 2 && act < 9;
      (redraw = tl => draw(`yawn${open}${tl}`, () => sitting({ tail: tl, eyes: 'squeeze', mouth: open ? 'yawn' : null })))(tail);
      if (act > 11) { state = bored >= 3 && Date.now() - lastPoke > 20000 ? 'sleep' : 'idle'; nextAct = t + rand(30, 60); }
      return;
    }
    if (state === 'lick') {
      act++;
      const paw = Math.floor(act / 3) % 2;
      (redraw = tl => draw(`lick${paw}${tl}`, () => sitting({ tail: tl, eyes: 'closed', mouth: paw ? 'tongue' : null, paw })))(tail);
      if (act > 18) { state = 'idle'; nextAct = t + rand(30, 60); }
      return;
    }
    if (state === 'pet') {
      act++;
      (redraw = tl => draw(`happy${tl}`, () => sitting({ tail: tl, eyes: 'happy' })))(tail);
      if (act > 8) state = 'idle';
      return;
    }
    // đứng yên: vẫy đuôi, thỉnh thoảng chớp mắt
    let eyes = happy ? 'happy' : 'open';
    if (!happy && t >= nextBlink) { eyes = 'closed'; if (t > nextBlink) nextBlink = t + rand(15, 30); }
    (redraw = tl => draw(`idle${eyes}${tl}`, () => sitting({ tail: tl, eyes })))(tail);
    // chán thì ngáp, rửa mặt; chán lâu không ai chơi thì ngủ
    if (!happy && t >= nextAct) {
      bored++;
      act = 0;
      if (bored >= 3 && Date.now() - lastPoke > 20000) state = 'yawn';
      else state = Math.random() < 0.5 ? 'yawn' : 'lick';
    }
  };
  if (reduced()) return draw(state === 'sleep' ? 'sleep0' : happy ? 'happy' : 'idle', () => (state === 'sleep' ? sleeping() : sitting({ eyes: happy ? 'happy' : 'open' })));
  const timer = setInterval(tick, 80);
  tick();
}

// Tự bật mọi mèo động xuất hiện trong trang
export const startCats = (root = document.body) => {
  const scan = () => root.querySelectorAll('.cat-live:not([data-on])').forEach(animate);
  new MutationObserver(scan).observe(root, { childList: true, subtree: true });
  scan();
};

export const CAT_FRAMES = { sitting, sleeping, COLORS, S, toSvg };

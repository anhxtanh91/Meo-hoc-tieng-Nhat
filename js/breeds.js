// Vẽ các giống mèo màu bằng hình học trên lưới 64x64.
// Mỗi khung hình trả về lưới màu (chuỗi màu hoặc null), có đủ động tác như mèo đen.
const S = 64;

// ---------- Màu ----------
const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const toHex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, t) => { const x = hex(a), y = hex(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
const dark = (c, t) => mix(c, '#000000', t);
const light = (c, t) => mix(c, '#ffffff', t);

// ---------- Giống mèo ----------
// head: bán kính đầu; ear: độ cao, độ rộng tai; body: độ rộng thân
// fur(x, y, part): màu lông tại điểm (part: head, body, leg, tail, ear)
const tabbyFur = (base, light2, mark) => (x, y, part) => {
  if (part === 'muzzle' || part === 'chest') return light2;
  if (part === 'tail') return Math.floor(y / 2.6) % 2 ? mark : base;
  if (part === 'leg') return y % 4 === 0 && y < 58 ? mark : base;
  if (part === 'head') {
    if (y >= 13 && y <= 20 && (x === 32 || ((x === 29 || x === 35) && y >= 15) || ((x === 27 || x === 37) && y >= 17))) return mark;
    if ((x <= 21 || x >= 43) && y >= 23 && y <= 29 && y % 3 === 0) return mark;
    return base;
  }
  if (part === 'body') { const d = Math.abs(x - 32); return d > 4 && (y + Math.round(d / 2)) % 4 === 0 ? mark : base; }
  return base;
};

export const BREEDS = {
  white: {
    name: 'Mèo trắng', blush: true,
    fur: (x, y, part) => (part === 'muzzle' || part === 'chest' ? '#ffffff' : '#f6f3ee'),
    line: '#8e877d', ear: '#f7a9b8', eyeL: '#69b8f0', eyeR: '#f2c14e', whisker: '#c5bdb1',
  },
  tabby: {
    name: 'Mèo mướp', line: '#2c2218', ear: '#e3a196', eyeL: '#b8c34a', nose: '#c26f6f', whisker: '#efe6d6',
    fur: tabbyFur('#9b8566', '#ddd0b6', '#4a3a29'),
  },
  orange: {
    name: 'Mèo cam trắng', blush: true, line: '#6e3c12', ear: '#ffb0a0', eyeL: '#e9b02a', whisker: '#fff6e6',
    fur: (x, y, part) => (part === 'muzzle' || part === 'chest' || (part === 'leg' && y >= 56) ? '#fffaf0'
      : tabbyFur('#f2a046', '#fffaf0', '#d47a2c')(x, y, part)),
  },
  calico: {
    name: 'Mèo tam thể', blush: true, line: '#4d443d', ear: '#f7a9b8', eyeL: '#8fcf5a', whisker: '#bdb4aa',
    fur: (x, y, part) => {
      if (part === 'muzzle' || part === 'chest') return '#fffdf8';
      if (part === 'tail') return '#2b2428';
      if (part === 'head' || part === 'ear') return x < 30 && y < 25 ? '#ef9645' : x > 35 && y < 24 ? '#2b2428' : '#fffdf8';
      if (part === 'body' && x > 36 && y < 54) return '#ef9645';
      if ((part === 'body' || part === 'leg') && x < 28 && y > 48 && y < 58) return '#2b2428';
      return '#fffdf8';
    },
  },
  british: {
    name: 'Mèo Anh lông ngắn', reward: true, head: [17, 13], ears: [6, 6], body: 14,
    line: '#343c47', ear2: '#b99aa2', eyeL: '#f19a2c', nose: '#7d6670', whisker: '#d5dbe2',
    fur: (x, y, part) => (part === 'muzzle' ? '#9aa4b2' : part === 'chest' ? '#8d98a7' : '#7f8a9a'),
  },
  russian: {
    name: 'Mèo Nga mắt xanh', reward: true, head: [14, 12], ears: [11, 7], body: 11,
    line: '#22344a', ear2: '#a993a6', eyeL: '#5dd36a', nose: '#5e4f63', whisker: '#d5e0ea',
    fur: (x, y, part) => (part === 'muzzle' || part === 'chest' ? '#7792aa' : '#68829b'),
  },
  mau: {
    name: 'Mèo Ai Cập', reward: true, head: [14, 12], ears: [10, 7], body: 11,
    line: '#3b332a', ear: '#efb3a4', eyeL: '#a8d64a', nose: '#c0706f', whisker: '#f2ede2', liner: true,
    fur: (x, y, part) => {
      const M = '#3d352c', base = '#d9d1bf';
      if (part === 'muzzle') return '#ece6d8';
      if (part === 'tail') return Math.floor(y / 2.6) % 2 ? M : base;
      if (part === 'leg') return y % 4 === 0 && y < 58 ? M : base;
      if (part === 'head') return y >= 13 && y <= 20 && (x === 32 || ((x === 29 || x === 35) && y >= 15)) ? M : base;
      // đốm nhỏ so le
      return (x + (Math.floor(y / 3) % 2) * 2) % 4 < 2 && y % 3 === 0 ? M : base;
    },
  },
  siamese: {
    name: 'Mèo Xiêm', reward: true, head: [14, 12], ears: [12, 8], body: 11,
    line: '#3a281d', ear2: '#8c6a5a', eyeL: '#3f8fe6', nose: '#3b2a20', whisker: '#efe4d0',
    fur: (x, y, part) => {
      const P = '#4f3627', base = '#f3e8d3';
      if (part === 'ear' || part === 'tail') return P;
      if (part === 'leg') return y >= 52 ? P : mix(base, P, Math.max(0, (y - 46) / 8));
      if (part === 'head' || part === 'muzzle') {
        const d = ((x - 32) / 9) ** 2 + ((y - 27) / 7.5) ** 2;
        return d <= 1 ? P : d <= 1.6 ? mix(P, base, (d - 1) / .6) : base;
      }
      return y > 50 ? mix(base, '#e2d2b5', (y - 50) / 10) : base;
    },
  },
};

// ---------- Hình học ----------
const inEll = (x, y, cx, cy, rx, ry) => ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1;
const inTri = (x, y, a, b, c) => {
  const px = x + .5, py = y + .5;
  const s = (p, q, r) => (p[0] - r[0]) * (q[1] - r[1]) - (q[0] - r[0]) * (p[1] - r[1]);
  const d1 = s([px, py], a, b), d2 = s([px, py], b, c), d3 = s([px, py], c, a);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
};
const nearSeg = (x, y, ax, ay, bx, by, r) => {
  const px = x + .5, py = y + .5, dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return (px - ax - t * dx) ** 2 + (py - ay - t * dy) ** 2 <= r * r;
};

// part map: tên vùng cho từng điểm, vẽ theo thứ tự sau đè trước
const blank = () => Array.from({ length: S }, () => Array(S).fill(null));
const paint = (map, test, part) => { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (test(x, y)) map[y][x] = part; };

export const TAIL_STEPS = 24;

function shapeSitting(b, { tail = 0, paw = null }) {
  const [hrx, hry] = b.head || [15, 12];
  const [eh, ew] = b.ears || [9, 7];
  const brx = b.body || 12;
  const hx = 32, hy = 25;
  const m = blank();
  // đuôi (sau thân): đường cong lượn sóng
  const a = tail / TAIL_STEPS * Math.PI * 2;
  for (let k = 0; k <= 80; k++) {
    const t = k / 80, bend = 3.4 * t * Math.sin(a - t * Math.PI * 1.3);
    const cx = 42 + 12 * t + bend * .8, cy = 59 - 19 * t + bend * .5, r = 2.4 - .6 * t;
    paint(m, (x, y) => (x + .5 - cx) ** 2 + (y + .5 - cy) ** 2 <= r * r, 'tail');
  }
  // thân
  paint(m, (x, y) => y <= 61 && inEll(x, y, 32, 49, brx, 13), 'body');
  paint(m, (x, y) => inEll(x, y, 32, 45, brx * .5, 9), 'chest');
  // chân trước
  for (const lx of [27, 37]) {
    if (paw !== null && lx === 27) continue;
    paint(m, (x, y) => x >= lx - 3 && x <= lx + 2 && y >= 48 && y <= 59, 'leg');
    paint(m, (x, y) => inEll(x, y, lx, 60, 4, 2.6), 'leg');
  }
  // tai
  const earL = [[hx - hrx + 1, hy - 4], [hx - hrx + 3, hy - hry - eh + 3], [hx - hrx + 3 + ew + 2, hy - hry + 2]];
  const earR = earL.map(([x, y]) => [64 - x, y]);
  paint(m, (x, y) => inTri(x, y, ...earL) || inTri(x, y, ...earR), 'ear');
  // đầu và má phúng phính
  paint(m, (x, y) => inEll(x, y, hx, hy, hrx, hry) || inEll(x, y, hx, hy + 3, hrx + 1, hry - 3), 'head');
  paint(m, (x, y) => inEll(x, y, hx, hy + 5, 6.2, 4.2), 'muzzle');
  // tai trong
  const inner = t => [[t[0][0] + 2, t[0][1] - 1], [t[1][0] + (t === earL ? 1 : -1), t[1][1] + 4], [t[2][0] - 2, t[2][1] + 1]];
  const iL = [[earL[0][0] + 2.5, earL[0][1] - 1], [earL[1][0] + .8, earL[1][1] + 4], [earL[2][0] - 2.5, earL[2][1] + .5]];
  const iR = iL.map(([x, y]) => [64 - x, y]);
  paint(m, (x, y) => m[y][x] === 'ear' && (inTri(x, y, ...iL) || inTri(x, y, ...iR)), 'earIn');
  void inner;
  // chân giơ lên rửa mặt
  if (paw !== null) {
    const py = paw ? 29 : 32;
    paint(m, (x, y) => nearSeg(x, y, 26, 50, 21, py + 2, 3.2), 'leg');
    paint(m, (x, y) => inEll(x, y, 20.5, py, 4.2, 3.6), 'leg');
  }
  return { m, hx, hy, hy0: hy, hrx, hry };
}

function shapeSleeping(b, breath) {
  const [hrx, hry] = b.head || [15, 12];
  const [eh, ew] = b.ears || [9, 7];
  const m = blank();
  const hx = 22, hy = 45;
  paint(m, (x, y) => y <= 61 && inEll(x, y, 38, 53, 21, 9 + breath * .6), 'body');
  // đuôi quấn phía trước
  for (let k = 0; k <= 80; k++) {
    const t = k / 80, cx = 57 - 44 * t, cy = 59 + Math.sin(t * Math.PI) * 1.2, r = 2.3 - .5 * t;
    paint(m, (x, y) => (x + .5 - cx) ** 2 + (y + .5 - cy) ** 2 <= r * r, 'tail');
  }
  const k = .85;
  const earL = [[hx - hrx * k + 1, hy - 3], [hx - hrx * k + 3, hy - hry * k - eh * k + 3], [hx - hrx * k + 4 + ew, hy - hry * k + 2]];
  const earR = [[hx + hrx * k - 1, hy - 3], [hx + hrx * k - 3, hy - hry * k - eh * k + 3], [hx + hrx * k - 4 - ew, hy - hry * k + 2]];
  paint(m, (x, y) => inTri(x, y, ...earL) || inTri(x, y, ...earR), 'ear');
  paint(m, (x, y) => inEll(x, y, hx, hy, hrx * k, hry * k) || inEll(x, y, hx, hy + 2.5, hrx * k + 1, hry * k - 2.5), 'head');
  paint(m, (x, y) => inEll(x, y, hx, hy + 4.5, 5.4, 3.6), 'muzzle');
  // chân trước gối dưới cằm
  paint(m, (x, y) => inEll(x, y, hx + 4, 57, 7, 3.2), 'leg');
  return { m, hx, hy: hy - 1, hy0: hy, hrx: hrx * k, hry: hry * k, sleep: true };
}

// ---------- Tô màu và chi tiết ----------
export function drawBreed(id, opts = {}) {
  const b = BREEDS[id];
  const shp = opts.sleep ? shapeSleeping(b, opts.breath || 0) : shapeSitting(b, opts);
  const { m, hx, hy } = shp;
  const g = blank();
  const filled = (x, y) => x >= 0 && y >= 0 && x < S && y < S && m[y][x];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const p = m[y][x];
    if (!p) continue;
    const onHead = ['head', 'muzzle', 'ear', 'earIn'].includes(p);
    const fx = onHead ? x - hx + 32 : x, fy = onHead ? y - shp.hy0 + 25 : y;   // toạ độ quy về đầu khi ngồi
    let c = p === 'earIn' ? (b.ear || b.ear2) : b.fur(fx, fy, p === 'chest' && opts.sleep ? 'body' : p);
    if (p === 'earIn') c = mix(c, b.fur(fx, fy, 'ear'), fy > 17 ? .25 : 0);
    // đổ bóng: sáng trên trái, tối dưới phải
    if (!filled(x + 2, y) || !filled(x, y + 2) || !filled(x + 1, y + 1)) c = dark(c, .18);
    else if (!filled(x - 2, y) || !filled(x, y - 2)) c = light(c, .18);
    // bóng của đầu đổ xuống thân
    if ((p === 'body' || p === 'chest' || p === 'leg') && filled(x, y - 1) && ['head', 'muzzle'].includes(m[Math.max(0, y - 2)][x])) c = dark(c, .15);
    // viền
    if (!filled(x - 1, y) || !filled(x + 1, y) || !filled(x, y - 1) || !filled(x, y + 1)) c = b.line;
    // viền phân tách giữa các phần (chân, đuôi, đầu)
    else if ((p === 'leg' || p === 'tail') && ['body', 'chest', 'head', 'muzzle'].some(q => [m[y][x - 1], m[y][x + 1], m[y - 1]?.[x], m[y + 1]?.[x]].includes(q))) c = mix(c, b.line, .35);
    else if ((p === 'head' || p === 'muzzle') && ['body', 'chest'].includes(m[y + 1]?.[x])) c = mix(c, b.line, .5);
    g[y][x] = c;
  }
  const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c; };
  const line = b.line;

  // mặt
  const ex = shp.sleep ? 5.2 : 6.5, ey = hy - (shp.sleep ? 0 : 1);
  const eyes = opts.sleep ? 'closed' : opts.eyes || 'open';
  for (const side of [-1, 1]) {
    const cx = hx + side * ex;
    const iris = side < 0 ? b.eyeL : (b.eyeR || b.eyeL);
    if (eyes === 'open') {
      for (let y = Math.floor(ey - 4); y <= ey + 3; y++) for (let x = Math.floor(cx - 4); x <= cx + 3; x++) {
        if (!inEll(x, y, cx, ey, 3.3, 3.7)) continue;
        const edge = !inEll(x, y, cx, ey, 2.4, 2.8);
        const top = y + .5 < ey - 1;
        g[y][x] = edge ? line : inEll(x, y, cx + .2, ey + .3, 1, 2.4) ? '#14100e' : top ? dark(iris, .2) : light(iris, (y + .5 - ey) / 9);
      }
      set(cx - 1.6, ey - 2.2, '#ffffff'); set(cx - .6, ey - 2.2, '#ffffff'); set(cx + 1.2, ey + 1.2, '#ffffff');
      if (b.liner) { set(cx + side * 3.4, ey + 1, line); set(cx + side * 4.2, ey + 2, line); }
    } else if (eyes === 'closed') {
      for (let k = -3; k <= 3; k++) set(cx + k, ey + (Math.abs(k) === 3 ? -.4 : .6), line);
    } else if (eyes === 'happy') {
      for (let k = -3; k <= 3; k++) set(cx + k, ey - 1 + Math.abs(k) * .5 - (Math.abs(k) < 1 ? 1 : 0), line);
    } else if (eyes === 'squeeze') {
      for (let k = 0; k <= 3; k++) { set(cx - side * (k - 1.5), ey - 1.5 + k * .8, line); set(cx - side * (k - 1.5), ey + 1.5 - k * .8, line); }
    }
  }
  // má hồng
  if (b.blush && !shp.sleep) for (const side of [-1, 1]) for (let k = -1; k <= 1; k++) set(hx + side * 10 + k, hy + 4, mix(g[hy + 4][Math.round(hx + side * 10 + k)] || '#ffffff', '#f48fa0', .55));
  // mũi và miệng
  const ny = hy + (shp.sleep ? 3 : 3);
  const nose = b.nose || '#e57f90';
  set(hx - 1, ny, nose); set(hx, ny, nose); set(hx + 1, ny, nose); set(hx, ny + 1, dark(nose, .2));
  if (opts.mouth === 'yawn') {
    for (let y = ny + 2; y <= ny + 6; y++) for (let x = hx - 3; x <= hx + 3; x++) if (inEll(x, y, hx + .5, ny + 4.5, 3, 2.6)) g[y][x] = inEll(x, y, hx + .5, ny + 5.4, 1.9, 1.2) ? '#ff8fa3' : '#6e1c28';
  } else {
    set(hx, ny + 2, line); set(hx - 1, ny + 3, line); set(hx - 2, ny + 2, line); set(hx + 1, ny + 3, line); set(hx + 2, ny + 2, line);
    if (opts.mouth === 'tongue') { set(hx, ny + 3, '#ff8fa3'); set(hx, ny + 4, '#ff8fa3'); set(hx - 1, ny + 4, '#ff6f88'); }
  }
  // râu
  const w0 = b.whisker || light(line, .5);
  const setW = (x, y) => { x = Math.round(x); y = Math.round(y); const p = m[y]?.[x]; if (!p || p === 'head' || p === 'muzzle') set(x, y, w0); };
  if (!(opts.paw !== null && opts.paw !== undefined))
    for (const [dy, ty] of [[0, -1.6], [2, 1]]) { for (let k = 0; k <= 7; k++) setW(hx - 11 - k, ny + dy + ty * k / 7); }
  else for (const [dy, ty] of [[0, -1.6], [2, 1]]) { for (let k = 0; k <= 2; k++) setW(hx - 11 - k, ny + dy + ty * k / 7); }
  for (const [dy, ty] of [[0, -1.6], [2, 1]]) for (let k = 0; k <= 7; k++) setW(hx + 11 + k, ny + dy + ty * k / 7);
  // ngón chân
  if (!shp.sleep) for (const lx of [27, 37]) if (!(opts.paw != null && lx === 27)) { set(lx - 1, 61, dark(b.line, -.1)); set(lx + 1, 61, dark(b.line, -.1)); }
  if (opts.paw != null) { const py = opts.paw ? 29 : 32; set(19.5, py + 2, line); set(21.5, py + 2, line); }
  g.colors = true;
  return g;
}

// ---------- Mèo màu theo đúng dáng mèo đen ----------
// g: lưới ký tự của mèo đen (đã có đuôi vẫy, tay giơ, tư thế ngủ); base: ảnh gốc mèo đen.
// Chia từng điểm thành vùng (tai, đầu, mõm, thân, ngực, chân, đuôi, râu) rồi tô theo giống mèo.
const EYE_L = [25.5, 30.5], EYE_R = [43, 30.5], NOSE_X = 34, NOSE_Y = 33;
export function fromBlack(id, g, base, opts = {}) {
  const b = BREEDS[id];
  const f = g.face || { dx: 0, dy: 0 };
  const sleep = !!opts.sleep, paw = opts.paw ?? null;
  const solid = c => c && c !== '.';
  const m = blank();
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const c = g[y][x];
    if (!solid(c)) continue;
    const fx = x - f.dx, fy = y - f.dy;
    const inBaseHead = fy >= 0 && fy <= 38 && fx >= 0 && fx < S && solid(base[fy][fx]);
    let p;
    if (sleep) {
      if (inBaseHead && !(y >= 61 || (x <= 8 && y >= 59))) p = 'head';
      else p = y >= 61 || (x <= 8 && y >= 59) ? 'tail' : 'body';
    } else if (paw !== null && ((x <= 19 && y >= 21 && y <= 48) || (x <= 27 && y >= 36 && y <= 48))) p = 'leg';
    else if (y <= 38) p = 'head';
    else if (x >= 47 && y <= 56) p = 'tail';
    else if (y >= 51 && ((x >= 25 && x <= 32) || (x >= 35 && x <= 42))) p = 'leg';
    else p = 'body';
    if (p === 'head') {
      if (c === 'W' && fy < 27) p = 'earIn';
      else if (fy <= 13 || (fy <= 19 && (fx <= 22 || fx >= 47))) p = 'ear';
      else if (fy >= 33 && fy <= 38 && (fx < 18 || fx > 50 || (fy === 38 && (fx < 20 || fx > 48)))) p = 'whisker';
      else if (((fx + .5 - 34.5) / 6.8) ** 2 + ((fy + .5 - 35) / 4) ** 2 <= 1) p = 'muzzle';
    } else if (p === 'body' && !sleep && ((x + .5 - 34) / 6.3) ** 2 + ((y + .5 - 46) / 8.5) ** 2 <= 1) p = 'chest';
    m[y][x] = p;
  }
  // lấp lỗ nhỏ trong hình (ảnh gốc có vài điểm trống)
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++)
    if (!m[y][x] && m[y][x - 1] && m[y][x + 1] && m[y - 1][x] && m[y + 1][x]) m[y][x] = m[y - 1][x] === 'whisker' ? m[y][x - 1] : m[y - 1][x];
  // khoảng tách giữa hai chân trước
  if (!sleep) for (let y = 53; y <= 63; y++) if (m[y][33] === 'leg' || m[y][33] === 'body') m[y][33] = m[y][33] && 'gap';

  const out = blank();
  const filled = (x, y) => x >= 0 && y >= 0 && x < S && y < S && m[y][x] && m[y][x] !== 'whisker';
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let p = m[y][x];
    if (!p || p === 'whisker') continue;
    if (p === 'gap') { out[y][x] = mix(b.fur(x, y, 'leg'), b.line, .6); continue; }
    const onHead = ['head', 'muzzle', 'ear', 'earIn'].includes(p);
    // quy về toạ độ của bộ hoa văn (đầu ở giữa 32, mắt ở hàng 24)
    const px = onHead ? x - f.dx - 2 : x - 1, py = onHead ? y - f.dy - 6 : y - 2;
    let c = p === 'earIn' ? (b.ear || b.ear2) : b.fur(px, py, p);
    if (p === 'earIn') c = mix(c, b.fur(px, py, 'ear'), py > 11 ? .25 : 0);
    if (!filled(x + 2, y) || !filled(x, y + 2) || !filled(x + 1, y + 1)) c = dark(c, .18);
    else if (!filled(x - 2, y) || !filled(x, y - 2)) c = light(c, .18);
    if (!onHead && filled(x, y - 1) && ['head', 'muzzle'].includes(m[Math.max(0, y - 2)][x])) c = dark(c, .15);
    if (!filled(x - 1, y) || !filled(x + 1, y) || !filled(x, y - 1) || !filled(x, y + 1)) c = b.line;
    else if ((p === 'leg' || p === 'tail') && ['body', 'chest', 'head', 'muzzle'].some(q => [m[y][x - 1], m[y][x + 1], m[y - 1]?.[x], m[y + 1]?.[x]].includes(q))) c = mix(c, b.line, .35);
    out[y][x] = c;
  }
  const set = (x, y, c) => { x = Math.round(x + f.dx); y = Math.round(y + f.dy); if (x >= 0 && y >= 0 && x < S && y < S) out[y][x] = c; };
  const line = b.line;
  // râu: giữ đúng nét râu của mèo đen
  const w = b.whisker || light(line, .5);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (m[y][x] === 'whisker') out[y][x] = w;

  // mắt
  const eyes = sleep ? 'closed' : opts.eyes || 'open';
  for (const [side, [cx, ey]] of [[-1, EYE_L], [1, EYE_R]]) {
    const iris = side < 0 ? b.eyeL : (b.eyeR || b.eyeL);
    if (eyes === 'open') {
      for (let y = Math.floor(ey - 4); y <= ey + 3; y++) for (let x = Math.floor(cx - 4); x <= cx + 3; x++) {
        if (!inEll(x, y, cx, ey, 3.3, 3.4)) continue;
        const edge = !inEll(x, y, cx, ey, 2.4, 2.5);
        set(x, y, edge ? line : inEll(x, y, cx + .2, ey + .3, 1, 2.2) ? '#14100e' : y + .5 < ey - 1 ? dark(iris, .2) : light(iris, (y + .5 - ey) / 9));
      }
      set(cx - 1.6, ey - 2, '#ffffff'); set(cx - .6, ey - 2, '#ffffff'); set(cx + 1.2, ey + 1, '#ffffff');
      if (b.liner) { set(cx + side * 3.4, ey + 1, line); set(cx + side * 4.2, ey + 2, line); }
    } else if (eyes === 'closed') {
      for (let k = -3; k <= 3; k++) set(cx + k, ey + (Math.abs(k) === 3 ? -.4 : .6), line);
    } else if (eyes === 'happy') {
      for (let k = -3; k <= 3; k++) set(cx + k, ey - 1 + Math.abs(k) * .5 - (Math.abs(k) < 1 ? 1 : 0), line);
    } else if (eyes === 'squeeze') {
      for (let k = 0; k <= 3; k++) { set(cx - side * (k - 1.5), ey - 1.5 + k * .8, line); set(cx - side * (k - 1.5), ey + 1.5 - k * .8, line); }
    }
  }
  // má hồng
  if (b.blush && !sleep) for (const bx of [24, 45]) for (let k = -1; k <= 1; k++) set(bx + k, 35, mix(out[35][bx + k] || '#ffffff', '#f48fa0', .55));
  // mũi, miệng
  const nose = b.nose || '#e57f90', hx = NOSE_X, ny = NOSE_Y;
  set(hx - 1, ny, nose); set(hx, ny, nose); set(hx + 1, ny, nose); set(hx, ny + 1, dark(nose, .2));
  if (opts.mouth === 'yawn') {
    for (let y = ny + 1; y <= ny + 5; y++) for (let x = hx - 3; x <= hx + 4; x++) if (inEll(x, y, hx + .5, ny + 3.5, 3, 2.4)) set(x, y, inEll(x, y, hx + .5, ny + 4.3, 1.9, 1.1) ? '#ff8fa3' : '#6e1c28');
  } else {
    set(hx, ny + 2, line); set(hx - 1, ny + 3, line); set(hx - 2, ny + 2, line); set(hx + 1, ny + 3, line); set(hx + 2, ny + 2, line);
    if (opts.mouth === 'tongue') { set(hx, ny + 3, '#ff8fa3'); set(hx, ny + 4, '#ff8fa3'); set(hx - 1, ny + 4, '#ff6f88'); }
  }
  // ngón chân
  if (!sleep) for (const tx of [27, 30, 37, 40]) if (!(paw !== null && tx < 33) && out[62]?.[tx]) { out[62][tx] = mix(out[62][tx], line, .6); }
  out.colors = true;
  return out;
}

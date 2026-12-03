// Dạy cách viết kana: hoạt hình từng nét theo đúng thứ tự + ô tập viết bằng ngón tay.
// Dữ liệu nét: data/strokes.js (KanjiVG, CC BY-SA 3.0), chỉ tải khi cần.

let data = null;
const load = async () => data ??= (await import('../data/strokes.js')).strokes;

const NS = 'http://www.w3.org/2000/svg';
const STROKE_MS = 700, GAP_MS = 250;

// Một chữ: lưới ô vuông, nét mờ làm nền, các nét đậm lần lượt hiện ra, số thứ tự nét.
function charSvg(ch, { anim = true, numbers = true, ink: showInk = true } = {}) {
  const s = data[ch];
  if (!s) return `<svg viewBox="0 0 109 109"><text x="54.5" y="80" text-anchor="middle" font-size="80">${ch}</text></svg>`;
  const grid = `<rect x="1" y="1" width="107" height="107" rx="8" class="sg-box"/>
    <path d="M54.5 4V105M4 54.5H105" class="sg-grid"/>`;
  const ghost = s.d.map(d => `<path d="${d}" class="sg-ghost"/>`).join('');
  const ink = !showInk ? '' : s.d.map((d, i) => `<path d="${d}" pathLength="1" class="sg-ink ${anim ? 'anim' : ''}"
    style="animation-delay:${i * (STROKE_MS + GAP_MS)}ms;animation-duration:${STROKE_MS}ms"/>`).join('');
  const nums = numbers ? s.n.map(([x, y], i) => `<text x="${x}" y="${y}" class="sg-num ${anim ? 'anim' : ''}"
    style="animation-delay:${i * (STROKE_MS + GAP_MS)}ms">${i + 1}</text>`).join('') : '';
  return `<svg viewBox="0 0 109 109" xmlns="${NS}">${grid}${ghost}${ink}${nums}</svg>`;
}

// Chữ nhỏ ゃゅょ đi kèm (きゃ...) cũng có nét riêng, nên một âm có thể gồm 2 chữ.
const charsOf = k => [...k];
const totalStrokes = k => charsOf(k).reduce((a, c) => a + (data[c]?.d.length || 0), 0);

// Mở bảng xem cách viết cho một âm (ví dụ 'あ' hoặc 'きゃ').
export async function showStrokes(kana, romaji = '') {
  await load();
  document.querySelector('.stroke-sheet')?.remove();
  const el = document.createElement('div');
  el.className = 'stroke-sheet';
  el.innerHTML = `<div class="ss-card" role="dialog" aria-label="Cách viết ${kana}">
    <button class="ss-x" aria-label="Đóng">✕</button>
    <h2><span class="jp">${kana}</span> <small>${romaji}</small></h2>
    <p class="muted small">${totalStrokes(kana)} nét. Xem mèo viết mẫu, rồi tự tô theo ở ô bên dưới.</p>
    <div class="ss-demo">${charsOf(kana).map(c => `<div class="ss-char">${charSvg(c)}</div>`).join('')}</div>
    <div class="ss-btns"><button class="btn" data-a="replay">↻ Xem lại</button><button class="btn" data-say="${kana}">🔊 Nghe</button></div>
    <div class="ss-practice">${charsOf(kana).map(c => `<div class="ss-pad"><div class="ss-bg">${charSvg(c, { anim: false, ink: false })}</div><canvas></canvas></div>`).join('')}</div>
    <div class="ss-btns"><button class="btn" data-a="clear">🧽 Xoá nét tập</button><button class="btn" data-a="hint">👁 Ẩn/hiện chữ mờ</button></div>
  </div>`;
  document.body.append(el);
  const close = () => el.remove();
  el.onclick = e => {
    if (e.target === el || e.target.closest('.ss-x')) return close();
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'replay') el.querySelector('.ss-demo').innerHTML = charsOf(kana).map(c => `<div class="ss-char">${charSvg(c)}</div>`).join('');
    if (a === 'clear') el.querySelectorAll('canvas').forEach(cv => cv.getContext('2d').clearRect(0, 0, cv.width, cv.height));
    if (a === 'hint') el.querySelector('.ss-practice').classList.toggle('nohint');
  };
  el.querySelectorAll('.ss-pad canvas').forEach(pad);
}

// Ô tập viết: vẽ bằng ngón tay hoặc chuột.
function pad(cv) {
  const r = cv.getBoundingClientRect(), dpr = devicePixelRatio || 1;
  cv.width = r.width * dpr; cv.height = r.height * dpr;
  const g = cv.getContext('2d');
  g.scale(dpr, dpr); g.lineCap = g.lineJoin = 'round'; g.lineWidth = r.width / 22; g.strokeStyle = '#2b2622';
  let last = null;
  const pt = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); last = pt(e); g.beginPath(); g.arc(...last, g.lineWidth / 2, 0, 7); g.fillStyle = g.strokeStyle; g.fill(); };
  cv.onpointermove = e => { if (!last) return; const p = pt(e); g.beginPath(); g.moveTo(...last); g.lineTo(...p); g.stroke(); last = p; };
  cv.onpointerup = cv.onpointercancel = () => { last = null; };
}

// Chuyển màn hình thì đóng bảng cách viết.
addEventListener('hashchange', () => document.querySelector('.stroke-sheet')?.remove());

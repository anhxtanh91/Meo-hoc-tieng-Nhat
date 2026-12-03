// Màn chúc mừng khi làm bài kiểm tra tốt: bóng bay bay lên, mèo nhảy lên bắt một quả bóng.
import { catLive } from './cat.js';

const COLORS = ['#ff6b6b', '#ffb347', '#ffd93d', '#6bcb77', '#4d96ff', '#b983ff', '#ff8fc7', '#3ed1c4'];
const rnd = (a, b) => a + Math.random() * (b - a);

export function celebrate(pct) {
  document.querySelector('.cele')?.remove();
  const el = document.createElement('div');
  el.className = 'cele';
  el.setAttribute('role', 'status');
  const balloons = Array.from({ length: 16 }, (_, i) => {
    const c = COLORS[i % COLORS.length];
    return `<span class="bl" style="--x:${rnd(2, 94).toFixed(1)}%;--d:${rnd(0, 1.6).toFixed(2)}s;--t:${rnd(4.2, 6.4).toFixed(2)}s;--s:${rnd(.75, 1.15).toFixed(2)};--w:${rnd(10, 26).toFixed(0)}px">
      <i style="--c:${c}"></i></span>`;
  }).join('');
  el.innerHTML = `${balloons}
    <div class="cele-msg"><b>Chúc mừng!</b><span>Bạn đạt ${pct}%. Giỏi quá!</span></div>
    <div class="cele-cat">
      <span class="cb"><i style="--c:#ff4d6d;--s:1.4"></i></span>
      <span class="cc">${catLive(96, 'happy')}</span>
      <span class="spark">✨</span>
    </div>`;
  document.body.appendChild(el);
  const close = () => { el.classList.add('out'); setTimeout(() => el.remove(), 500); };
  el.addEventListener('click', close);
  setTimeout(close, 6500);
}

export const $ = (sel, root = document) => root.querySelector(sel);

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const shuffle = arr => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const sample = (arr, n) => shuffle(arr).slice(0, n);

// Lấy n phương án sai khác đáp án đúng
export const distractors = (pool, correct, n = 3) =>
  sample([...new Set(pool.filter(x => x !== correct))], n);

export const options = (pool, correct, n = 4) => shuffle([correct, ...distractors(pool, correct, n - 1)]);

// Ngày theo giờ máy người dùng, dạng YYYY-MM-DD
export const dayKey = (d = new Date()) => {
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

export const addDays = (key, n) => {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + n));
};

// Tuần bắt đầu từ thứ Hai; khóa tuần = ngày thứ Hai
export const weekStart = (key = dayKey()) => {
  const [y, m, d] = key.split('-').map(Number);
  const dow = (new Date(y, m - 1, d).getDay() + 6) % 7;
  return addDays(key, -dow);
};

export const toast = (msg, ms = 2200) => {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.append(t);
  setTimeout(() => t.remove(), ms);
};

// Chấm câu luyện nói: so câu máy nghe được (thường có chữ Hán) với câu mẫu (thường viết kana).
// Đổi chữ Hán sang cách đọc nhờ từ vựng trong bài học, rồi so gần đúng.
import { lessons } from '../data/lessons.js';

const KANJI = /[一-鿿々]/;
const toHira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const clean = s => toHira(String(s || '')).replace(/[\s、。！？!?「」『』.,・ー〜~]/g, '');

let stems = null;
const addPair = (k, kana) => {
  if (!k || !kana || !KANJI.test(k)) return;
  k = clean(k); kana = clean(kana);
  // Bỏ phần đuôi kana giống nhau: 食べる/たべる → 食べ/たべ (để khớp mọi cách chia)
  let i = 0;
  while (i < k.length && i < kana.length && k[k.length - 1 - i] === kana[kana.length - 1 - i] && !KANJI.test(k[k.length - 1 - i])) i++;
  const a = k.slice(0, k.length - i), b = kana.slice(0, kana.length - i);
  if (a && b && !stems.has(a)) stems.set(a, b);
};
const build = () => {
  stems = new Map();
  for (const l of lessons) {
    for (const v of l.vocab || []) if (v.k) addPair(v.k, v.jp);
    for (const kj of l.kanji || []) for (const [k, kana] of kj.words || []) addPair(k, kana);
  }
  stems = [...stems].sort((x, y) => y[0].length - x[0].length);
};

// Đổi chữ Hán sang kana theo từ dài nhất khớp được
const reading = s => {
  if (!stems) build();
  s = clean(s);
  let out = '';
  for (let i = 0; i < s.length;) {
    if (!KANJI.test(s[i])) { out += s[i++]; continue; }
    const hit = stems.find(([k]) => s.startsWith(k, i));
    if (hit) { out += hit[1]; i += hit[0].length; } else out += s[i++];
  }
  return out;
};

const dist = (a, b) => {
  const d = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0]; d[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const t = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = t;
    }
  }
  return d[b.length];
};

// true nếu đọc đúng (cho sai lệch nhỏ của máy nghe, khoảng 15%)
export const saidRight = (heard, target) => {
  if (!heard) return false;
  const a = reading(heard), b = reading(target);
  if (a === b || clean(heard) === clean(target)) return true;
  // Chữ Hán chưa có trong từ điển bài học: cho mỗi chữ khớp 1–4 kana, phần kana còn lại phải giống
  const h = clean(heard);
  if (KANJI.test(h)) {
    const re = new RegExp('^' + [...h].map(c => KANJI.test(c) ? '.{1,4}?' : c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('') + '$');
    if (re.test(b)) return true;
  }
  return dist(a, b) <= Math.max(1, Math.floor(b.length * 0.15));
};

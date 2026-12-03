// Liệt kê mọi câu tiếng Nhật app có thể đọc, để tạo sẵn file âm thanh.
// Kết quả: tools/voice/texts.json = [{ key, who, text }]; text là chữ đưa vào máy đọc
// (dùng chữ Hán nếu có, để ngữ điệu chuẩn hơn), key là tên file theo chữ app hiển thị.
import { writeFileSync } from 'node:fs';
import { lessons } from '../../data/lessons.js';
import { kanaLessons } from '../../data/kana.js';
import { audioKey, normSay } from '../../js/audiokey.js';

const JP = /[぀-ヿ一-鿿]/;
const NOT_SPOKEN = /[+＋＿_]|\bV\b|\bN\b/;
const out = new Map();
// kana: cách đọc đúng (nếu biết) để máy kiểm tra, tránh đọc sai chữ Hán (vd 日本人 thành にっぽんじん)
const add = (say, who = 'A', synth = say, kana = '') => {
  if (!say || !JP.test(say)) return;
  const key = audioKey(say, who);
  const text = normSay(synth).replace(/[ 　]/g, '');
  if (!out.has(key)) out.set(key, kana && kana !== text ? { key, who, text, kana: normSay(kana).replace(/[ 　]/g, '') } : { key, who, text });
};

for (const l of kanaLessons) {
  for (const [k] of l.chars) add(k);
  for (const [w] of l.words || []) add(w);
}

// Đi qua mọi chuỗi trong dữ liệu bài học
const walk = (v, skip) => {
  if (typeof v === 'string') { if (!skip && !NOT_SPOKEN.test(v)) add(v); return; }
  if (Array.isArray(v)) return v.forEach(x => walk(x, skip));
  if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, skip || ['p', 'title', 'goal', 'vi', 'o', 'q', 'a', 'kun', 'on', 'k', 'words'].includes(k));
};

for (const l of lessons) {
  for (const v of l.vocab || []) add(v.jp, 'A', v.k || v.jp, v.k ? v.jp : '');
  for (const k of l.kanji || []) for (const [w, r] of k.words || []) add(r, 'A', w, r);
  for (const d of l.drills || []) {
    if (d.t === 'order') add(d.a.join(''));
    if (d.t === 'tr') add(d.q);
  }
  for (const q of l.listening || []) for (const [who, text] of q.lines || []) add(text, who === 'A' ? 'A' : 'B');
  walk(l);
}

const list = [...out.values()];
writeFileSync(new URL('./texts.json', import.meta.url), JSON.stringify(list));
const chars = list.reduce((n, x) => n + x.text.length, 0);
console.log('texts', list.length, 'chars', chars);

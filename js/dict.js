// Tra từ: tìm trong từ vựng, kanji và bảng chữ của các bài đã có.
// Gõ được tiếng Việt (có dấu hoặc không), hiragana, katakana, romaji hoặc kanji.
import { kanaLessons } from '../data/kana.js';
import { lessons } from '../data/lessons.js';

// Bảng kana -> romaji, ưu tiên âm ghép 2 ký tự
const ROMA = new Map();
for (const l of kanaLessons) for (const [k, r] of l.chars) if (!ROMA.has(k)) ROMA.set(k, r);

export const toRomaji = s => {
  let out = '';
  const a = [...s];
  for (let i = 0; i < a.length; i++) {
    const two = a[i] + (a[i + 1] || '');
    if (ROMA.has(two)) { out += ROMA.get(two); i++; continue; }
    const c = a[i];
    if (c === 'っ' || c === 'ッ') { const nx = ROMA.get(a[i + 1]) || ''; out += nx[0] || ''; continue; }
    if (c === 'ー') { out += out.slice(-1); continue; }
    out += ROMA.get(c) ?? (/[\s〜]/.test(c) ? '' : c);
  }
  return out;
};

// Bỏ dấu tiếng Việt, chữ thường, bỏ khoảng trắng thừa
export const fold = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();

// Đổi katakana sang hiragana để tìm không phân biệt
const toHira = s => [...s].map(c => { const n = c.charCodeAt(0); return n >= 0x30a1 && n <= 0x30f6 ? String.fromCharCode(n - 0x60) : c; }).join('');

const ENTRIES = [];
for (const l of lessons) {
  for (const v of l.vocab) ENTRIES.push({ type: 'Từ', jp: v.jp, k: v.k || '', vi: v.vi, src: `Bài ${l.id}`, lesson: l.id });
  for (const k of l.kanji) {
    ENTRIES.push({ type: 'Kanji', jp: k.k, k: '', vi: k.vi, extra: `On: ${k.on || '—'} · Kun: ${k.kun || '—'}`, src: `Bài ${l.id}`, lesson: l.id, words: k.words });
  }
}
for (const l of kanaLessons) for (const [w, m] of l.words) {
  if (!ENTRIES.some(e => e.jp === w)) ENTRIES.push({ type: 'Từ', jp: w, k: '', vi: m, src: l.title, lesson: l.id });
}
for (const e of ENTRIES) {
  const reading = e.type === 'Kanji' ? `${e.extra} ${(e.words || []).map(w => w[1]).join(' ')}` : e.jp;
  e.keys = {
    vi: fold(e.vi),
    jp: toHira(`${e.jp} ${e.k} ${reading}`),
    roma: toRomaji(toHira(e.type === 'Kanji' ? (e.words || []).map(w => w[1]).join(' ') : e.jp)),
  };
}

export const entryCount = () => ENTRIES.length;

export const search = q => {
  const raw = q.trim();
  if (!raw) return [];
  const f = fold(raw);
  const h = toHira(raw);
  const isLatin = /^[a-z\s-]+$/i.test(raw);
  const scored = [];
  for (const e of ENTRIES) {
    let score = 0;
    if (e.keys.jp.includes(h) && /[぀-ヿ一-龯]/.test(raw)) score = e.keys.jp.startsWith(h) ? 3 : 2;
    if (!score && isLatin && e.keys.roma && e.keys.roma.replace(/\s/g, '').includes(f.replace(/[\s-]/g, ''))) score = e.keys.roma.startsWith(f) ? 3 : 1.5;
    if (e.keys.vi.split(/[,()]/).some(p => p.trim() === f)) score = Math.max(score, 4);
    else if (e.keys.vi.includes(f)) score = Math.max(score, 1);
    if (score) scored.push([score + (e.type === 'Từ' ? 0.1 : 0), e]);
  }
  return scored.sort((a, b) => b[0] - a[0]).slice(0, 40).map(x => x[1]);
};

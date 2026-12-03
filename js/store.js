// Trạng thái học của một người: lưu trên máy, đồng bộ lên máy chủ khi có tài khoản.
import { dayKey, addDays, weekStart } from './util.js';

const KEY = 'meo-hoc-tieng-nhat:v1';

const fresh = () => ({
  version: 1,
  name: '',
  goal: 20,            // điểm kinh nghiệm cần đạt mỗi ngày
  reminder: '20:00',
  cat: 'black',        // bộ lông mèo đại diện
  xp: 0,
  fish: 0,             // cá khô: tiền trong app, dùng mua "đông lạnh chuỗi"
  freezes: 0,
  days: {},            // { 'YYYY-MM-DD': xp kiếm được trong ngày }
  frozen: {},          // ngày được giữ chuỗi bằng đông lạnh
  done: {},            // { 'H1:learn': 100, '1:vocab': 90, '1:test': 85 } điểm cao nhất
  srs: {},             // { key: { box, due, item } } hàng ôn tập
  updatedAt: 0,
});

let state = load();
const listeners = new Set();
let syncHook = null;

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...fresh(), ...JSON.parse(raw) };
  } catch { /* bộ nhớ trình duyệt bị chặn: dùng trạng thái mới */ }
  return fresh();
}

function save(bump = true) {
  if (bump) state.updatedAt = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* bỏ qua */ }
  listeners.forEach(fn => fn(state));
  if (syncHook) syncHook(state);
}

export const get = () => state;
export const subscribe = fn => { listeners.add(fn); return () => listeners.delete(fn); };
export const onChange = fn => { syncHook = fn; };
export const update = fn => { fn(state); save(); };
// Xoá trên máy (vd khi đăng xuất): để mốc thời gian 0 để lần đăng nhập sau lấy dữ liệu trên máy chủ
export const reset = () => { state = fresh(); save(false); };
export const replace = s => { state = { ...fresh(), ...s }; save(); };

// ---- Điểm, cá, chuỗi ngày ----
export const addXp = (n, fish = 0) => update(s => {
  const k = dayKey();
  s.xp += n;
  s.fish += fish;
  s.days[k] = (s.days[k] || 0) + n;
});

const met = (s, k) => (s.days[k] || 0) >= s.goal || !!s.frozen[k];

export const todayXp = () => state.days[dayKey()] || 0;

export const streak = (s = state) => {
  let k = dayKey();
  if (!met(s, k)) k = addDays(k, -1); // hôm nay chưa học xong vẫn giữ chuỗi đến hết ngày
  let n = 0;
  while (met(s, k)) { n++; k = addDays(k, -1); }
  return n;
};

// Gọi khi mở app: nếu hôm qua lỡ học mà còn đông lạnh, dùng để giữ chuỗi
export const applyFreezes = () => {
  const y = addDays(dayKey(), -1);
  if (met(state, y) || state.freezes <= 0) return false;
  if (!met(state, addDays(y, -1))) return false; // không có chuỗi để giữ
  update(s => { s.frozen[y] = true; s.freezes -= 1; });
  return true;
};

export const FREEZE_PRICE = 30;
export const buyFreeze = () => {
  if (state.fish < FREEZE_PRICE || state.freezes >= 3) return false;
  update(s => { s.fish -= FREEZE_PRICE; s.freezes += 1; });
  return true;
};

export const weekXp = (s = state) => {
  const start = weekStart();
  let sum = 0;
  for (let i = 0; i < 7; i++) sum += s.days[addDays(start, i)] || 0;
  return sum;
};

// ---- Tiến độ bài học ----
export const score = key => state.done[key];
export const isDone = key => state.done[key] !== undefined;
export const passed = (key, need) => (state.done[key] ?? -1) >= need;
export const record = (key, pct) => update(s => {
  s.done[key] = Math.max(s.done[key] ?? 0, pct);
});

// ---- Ôn tập lặp lại ngắt quãng (hộp Leitner) ----
const GAPS = [0, 1, 3, 7, 14, 30]; // số ngày chờ theo hộp

export const srsWrong = (key, item) => update(s => {
  s.srs[key] = { box: 1, due: addDays(dayKey(), 1), item };
});

export const srsRight = key => update(s => {
  const e = s.srs[key];
  if (!e) return;
  e.box = Math.min(e.box + 1, GAPS.length - 1);
  if (e.box >= GAPS.length - 1) delete s.srs[key]; // đã nhớ chắc
  else e.due = addDays(dayKey(), GAPS[e.box]);
});

export const dueItems = () => Object.entries(state.srs)
  .filter(([, e]) => e.due <= dayKey())
  .map(([key, e]) => ({ key, ...e.item }));

// ---- Gộp hai trạng thái (máy này và máy chủ) ----
export const merge = (a, b) => {
  const m = { ...fresh(), ...a, ...b };
  m.xp = Math.max(a.xp || 0, b.xp || 0);
  m.fish = (a.updatedAt || 0) > (b.updatedAt || 0) ? a.fish : b.fish;
  m.freezes = (a.updatedAt || 0) > (b.updatedAt || 0) ? a.freezes : b.freezes;
  m.days = { ...a.days };
  for (const [k, v] of Object.entries(b.days || {})) m.days[k] = Math.max(m.days[k] || 0, v);
  m.frozen = { ...a.frozen, ...b.frozen };
  m.done = { ...a.done };
  for (const [k, v] of Object.entries(b.done || {})) m.done[k] = Math.max(m.done[k] ?? 0, v);
  m.srs = { ...(a.srs || {}), ...(b.srs || {}) };
  const newer = (a.updatedAt || 0) > (b.updatedAt || 0) ? a : b;
  m.name = newer.name || a.name || b.name;
  m.goal = newer.goal;
  m.reminder = newer.reminder;
  m.cat = newer.cat || a.cat || b.cat || 'black';
  m.updatedAt = Math.max(a.updatedAt || 0, b.updatedAt || 0);
  return m;
};

export const summary = () => ({
  xp: state.xp,
  week_key: weekStart(),
  week_xp: weekXp(),
  streak: streak(),
  last_study: Object.keys(state.days).sort().at(-1) || null,
});

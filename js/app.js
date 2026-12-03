import * as store from './store.js';
import * as backend from './backend.js';
import { kanaLessons } from '../data/kana.js';
import { lessons, stages, levels, levelRange } from '../data/lessons.js';
import { PARTS, PASS, buildSession, findLesson, isKana, reviewQuestion } from './exercises.js';
import { speak, speakLines, stopSpeaking, canListen, listenOnce, stopListening, endListening, lastListenError, hasJapaneseVoice, canSpeak, voiceCredit, audioReady } from './speech.js';
import { catSvg, catLive, startCats, SKINS, setSkin, catPreview } from './cat.js';
import { $, esc, toast, dayKey, addDays, weekStart, sample } from './util.js';
import { search, toRomaji, entryCount } from './dict.js';
import { showStrokes } from './stroke.js';
import { celebrate } from './celebrate.js';
import { saidRight } from './saycheck.js';

const app = $('#app');
const ver = $('.ver'); if (ver) ver.textContent = 'v' + (self.APP_VERSION || '?');
const GUEST_KEY = 'meo-hoc-tieng-nhat:guest';
const isGuest = () => { try { return localStorage.getItem(GUEST_KEY) === '1'; } catch { return false; } };
const setGuest = v => { try { v ? localStorage.setItem(GUEST_KEY, '1') : localStorage.removeItem(GUEST_KEY); } catch { /* bỏ qua */ } };

// ---------- Lộ trình ----------
// Chặng đã có bài (chặng chưa soạn thì ẩn)
const STAGES = stages.filter(st => st.id === 0 || lessons.some(l => l.stage === st.id))
  .map(st => ({ ...st, name: `Chặng ${st.id}` }));
const stageInfo = id => stages.find(st => st.id === id) || {};
const PATH = [
  ...kanaLessons.map(l => ({ id: l.id, title: l.title, sub: l.sub, stage: 0, kana: true })),
  { id: 'S0', title: 'Kiểm tra chặng 0', sub: 'Đã biết chữ? Làm bài này để vào thẳng bài 1', stage: 0, test: true },
  ...STAGES.filter(st => st.id > 0).flatMap(st => [
    ...lessons.filter(l => l.stage === st.id).map(l => ({ id: String(l.id), title: l.title, sub: l.goal, stage: st.id })),
    { id: `S${st.id}`, title: `Kiểm tra chặng ${st.id}`, sub: '40 câu, có phần nghe', stage: st.id, test: true },
  ]),
];

const needFor = n => n.test ? PASS.stageTest : n.kana ? PASS.kanaTest : PASS.lessonTest;
// Mèo thưởng: mở khoá khi đạt mốc học
const stagePassed = id => store.passed(`${id}:test`, PASS.stageTest);
const CAT_UNLOCK = {
  british: ['Qua kiểm tra Bảng chữ cái', () => stagePassed('S0')],
  russian: ['Qua kiểm tra chặng 1 (Bài 1–5)', () => stagePassed('S1')],
  mau: ['Qua kiểm tra chặng 2 (Bài 6–10)', () => stagePassed('S2')],
  siamese: ['Học đủ 30 ngày', () => Object.keys(store.get().days || {}).length >= 30],
};
const catOpen = id => !CAT_UNLOCK[id] || backend.isOwner() || CAT_UNLOCK[id][1]();
const openCats = () => Object.keys(SKINS).filter(catOpen);
const applySkin = () => setSkin(catOpen(store.get().cat) ? store.get().cat : 'black');

const nodeDone = n => store.passed(`${n.id}:test`, needFor(n));
// Mỗi mục vào thẳng được: bài đầu của bảng chữ và bài 1 luôn mở
const nodeUnlocked = i => i === 0 || PATH[i].id === 'S0' || PATH[i].id === '1' || nodeDone(PATH[i - 1]);
const levelOfStage = st => levels.findLast(lv => st >= lv.firstStage);
const sectionOf = n => n.stage === 0 ? 'kana' : levelOfStage(n.stage).id;
const SECTION_NAME = { kana: 'Bảng chữ cái', ...Object.fromEntries(levels.map(lv => [lv.id, lv.name])) };
const levelLessons = lv => lessons.filter(l => levelOfStage(l.stage) === lv);
const levelPassed = lv => levelLessons(lv).filter(l => store.passed(`${l.id}:test`, PASS.lessonTest)).length;
const partsFor = n => n.test ? [] : n.kana ? PARTS.kana : PARTS.lesson;
const partUnlocked = (n, j) => j === 0 || store.isDone(`${n.id}:${partsFor(n)[j - 1].id}`);
const testUnlocked = n => n.test || partsFor(n).every(p => store.isDone(`${n.id}:${p.id}`));
const currentIndex = (section = null) => {
  const i = PATH.findIndex((n, k) => (!section || sectionOf(n) === section) && nodeUnlocked(k) && !nodeDone(n) && n.id !== 'S0');
  if (i !== -1) return i;
  const all = PATH.map((n, k) => k).filter(k => !section || sectionOf(PATH[k]) === section);
  return all.at(-1);
};

// ---------- Khung trang ----------
const topBar = () => {
  const s = store.get();
  const st = store.streak();
  return `<header class="topbar">
    <a href="#/" class="brand">${catSvg('idle', 28)}<span>Mèo học tiếng Nhật</span></a>
    <div class="stats">
      <span title="Chuỗi ngày học" class="${store.todayXp() >= s.goal ? 'lit' : ''}">🔥 ${st}</span>
      <span title="Điểm kinh nghiệm">⭐ ${s.xp}</span>
    </div>
  </header>`;
};

const NAV = [
  ['#/', '🏠', 'Học'],
  ['#/dict', '🔎', 'Tra từ'],
  ['#/review', '🔁', 'Ôn tập'],
  ['#/rank', '🏆', 'Xếp hạng'],
  ['#/profile', null, 'Hồ sơ'],
];
const bottomNav = active => `<nav class="bottomnav">${NAV.map(([h, i, t]) =>
  `<a href="${h}" class="${h === active ? 'on' : ''}">${i ? `<span>${i}</span>` : `<span class="navcat">${catSvg('idle', 26)}</span>`}${t}${h === '#/review' && store.dueItems().length ? `<b class="badge">${store.dueItems().length}</b>` : ''}</a>`).join('')}</nav>`;

const page = (active, body) => {
  app.innerHTML = `${topBar()}<main class="page">${body}</main>${bottomNav(active)}`;
  window.scrollTo(0, 0);
};

// ---------- Màn hình: đăng nhập ----------
function viewLogin() {
  app.innerHTML = `<main class="page auth">
    <div class="hero">${catLive(128)}<h1>Mèo học tiếng Nhật</h1><p>Luyện thi JLPT N5 đến N1 mỗi ngày cùng chú mèo đen.</p></div>
    <div class="tabs"><button class="tab on" data-tab="in">Đăng nhập</button><button class="tab" data-tab="up">Đăng ký</button></div>
    <form id="f-in" class="card form">
      <label>Email<input name="email" type="email" autocomplete="email" required></label>
      <label>Mật khẩu<span class="pw"><input name="password" type="password" autocomplete="current-password" required minlength="6"><button type="button" class="eye" aria-label="Hiện mật khẩu" title="Hiện mật khẩu"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path class="slash" d="M4 4l16 16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></span></label>
      <label class="check"><input type="checkbox" name="remember" checked> Nhớ tài khoản trên máy này</label>
      <button class="btn primary">Đăng nhập</button>
    </form>
    <form id="f-up" class="card form" hidden>
      <label>Tên hiển thị<input name="name" required maxlength="24" placeholder="Ví dụ: Bố, Mẹ, Bé Na"></label>
      <label>Email<input name="email" type="email" autocomplete="email" required></label>
      <label>Mật khẩu (ít nhất 6 ký tự)<span class="pw"><input name="password" type="password" autocomplete="new-password" required minlength="6"><button type="button" class="eye" aria-label="Hiện mật khẩu" title="Hiện mật khẩu"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path class="slash" d="M4 4l16 16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></span></label>
      <label>Mã mời<input name="invite" maxlength="6" placeholder="6 ký tự" style="text-transform:uppercase"></label>
      <p class="muted small">Người đầu tiên trong nhà để trống ô này và sẽ nhận mã mời cho cả nhà.</p>
      <button class="btn primary">Tạo tài khoản</button>
    </form>
    <p class="err" id="err" role="alert"></p>
    <button class="link" id="guest">Học thử, chưa cần tài khoản</button>
  </main>`;
  // Nút con mắt: hiện / ẩn mật khẩu
  app.querySelectorAll('.pw .eye').forEach(b => b.onclick = () => {
    const i = b.previousElementSibling, show = i.type === 'password';
    i.type = show ? 'text' : 'password';
    b.classList.toggle('on', show);
    b.setAttribute('aria-label', show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
  });
  // Nhớ tài khoản: điền sẵn email đã lưu
  try { const em = localStorage.getItem('meo-email'); if (em) $('#f-in').email.value = em; } catch { }
  app.querySelectorAll('.tab').forEach(b => b.onclick = () => {
    app.querySelectorAll('.tab').forEach(x => x.classList.toggle('on', x === b));
    $('#f-in').hidden = b.dataset.tab !== 'in';
    $('#f-up').hidden = b.dataset.tab !== 'up';
    $('#err').textContent = '';
  });
  const busy = (f, on) => { const b = f.querySelector('button'); b.disabled = on; b.textContent = on ? 'Đang xử lý...' : b.dataset.label || b.textContent; };
  $('#f-in').onsubmit = async e => {
    e.preventDefault();
    const f = e.target; f.querySelector('button').dataset.label = 'Đăng nhập';
    busy(f, true);
    try {
      await backend.signIn(Object.fromEntries(new FormData(f)));
      try {
        if (f.remember.checked) { localStorage.setItem('meo-email', f.email.value.trim()); localStorage.removeItem('meo-forget'); }
        else { localStorage.removeItem('meo-email'); localStorage.setItem('meo-forget', '1'); sessionStorage.setItem('meo-tab', '1'); }
      } catch { }
      setGuest(false);
      location.hash = '#/';
      route();
    } catch (err) {
      $('#err').textContent = err.message;
      // Chưa xác nhận email: cho gửi lại thư xác nhận
      if (/xác nhận/.test(err.message)) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'btn wide'; b.textContent = 'Gửi lại email xác nhận';
        b.onclick = async () => {
          b.disabled = true;
          try { await backend.resendConfirm(f.email.value.trim()); $('#err').textContent = 'Đã gửi lại. Mở email mới nhất, bấm đường dẫn xác nhận rồi quay lại đăng nhập.'; }
          catch (e2) { $('#err').textContent = e2.message; b.disabled = false; }
        };
        $('#err').append(document.createElement('br'), b);
      }
    } finally { busy(f, false); }
  };
  $('#f-up').onsubmit = async e => {
    e.preventDefault();
    const f = e.target; f.querySelector('button').dataset.label = 'Tạo tài khoản';
    busy(f, true);
    try {
      const r = await backend.signUp(Object.fromEntries(new FormData(f)));
      if (r.needsConfirm) {
        $('#err').textContent = 'Đã tạo tài khoản. Hãy mở email, bấm đường dẫn xác nhận rồi quay lại đăng nhập.';
      } else {
        setGuest(false);
        location.hash = '#/';
        route();
      }
    } catch (err) { $('#err').textContent = err.message; } finally { busy(f, false); }
  };
  $('#guest').onclick = () => { setGuest(true); location.hash = '#/'; route(); };
}

// ---------- Màn hình: làm quen (chế độ học thử) ----------
function viewWelcome() {
  app.innerHTML = `<main class="page auth">
    <div class="hero">${catLive(128)}<h1>Chào bạn!</h1><p>Mình là Mèo. Mình sẽ cùng bạn học tiếng Nhật từ bảng chữ cái đến N1.</p></div>
    <form id="f" class="card form">
      <label>Mình gọi bạn là gì?<input name="name" required maxlength="24" placeholder="Tên của bạn"></label>
      <fieldset class="goals"><legend>Mỗi ngày bạn muốn học bao lâu?</legend>
        ${goalOptions(20)}
      </fieldset>
      <button class="btn primary">Bắt đầu học</button>
    </form>
  </main>`;
  $('#f').onsubmit = e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    store.update(s => { s.name = d.name.trim(); s.goal = Number(d.goal); });
    route();
  };
}

const GOALS = [[10, 'Thong thả', 'khoảng 5 phút'], [20, 'Vừa phải', 'khoảng 10 phút'], [40, 'Chăm chỉ', 'khoảng 20 phút']];
const goalOptions = cur => GOALS.map(([v, t, m]) =>
  `<label class="goal"><input type="radio" name="goal" value="${v}" ${v === cur ? 'checked' : ''}><span><b>${t}</b><small>${v} điểm/ngày, ${m}</small></span></label>`).join('');

// ---------- Màn hình: trang chủ chọn mục ----------
function goalCard() {
  const s = store.get();
  const today = store.todayXp();
  const pct = Math.min(100, Math.round(today / s.goal * 100));
  const [hh, mm] = (s.reminder || '20:00').split(':').map(Number);
  const now = new Date();
  const late = today < s.goal && (now.getHours() > hh || (now.getHours() === hh && now.getMinutes() >= mm));
  return `<section class="card goalcard">
      <div class="goalrow"><div><b>Mục tiêu hôm nay</b><div class="muted small">${today}/${s.goal} điểm</div></div>
      <div class="bar"><i style="width:${pct}%"></i></div></div>
      ${pct >= 100 ? '<p class="ok small">Xong mục tiêu hôm nay rồi. Mèo tự hào về bạn!</p>' : late ? '<p class="warn small">Đã đến giờ học. Mèo đang đợi bạn!</p>' : ''}
    </section>`;
}

function viewHub() {
  const s = store.get();
  const due = store.dueItems().length;
  const kanaNodes = PATH.filter(n => n.kana);
  const kanaDone = kanaNodes.filter(nodeDone).length;
  // Học tiếp: cấp cao nhất đã mở (qua bài kiểm tra cuối cấp trước), không thì bảng chữ
  const startedN5 = Object.keys(s.done).some(k => /^\d/.test(k)) || nodeDone(PATH.find(n => n.id === 'S0'));
  const openLv = levels.filter((lv, i) => levelLessons(lv).length && (i === 0 || nodeDone(PATH.find(n => n.id === `S${lv.firstStage - 1}`) || {})));
  const sec = startedN5 ? openLv.at(-1).id : 'kana';
  const next = PATH[currentIndex(sec)];
  const tile = (href, icon, title, sub, extra = '') =>
    `<a class="tile-link ${extra}" href="${href}"><span class="ti">${icon}</span><b>${title}</b><small>${sub}</small></a>`;
  page('#/', `
    <div class="hub-hero">${catLive(72)}<div><h1>Chào ${esc(s.name || 'bạn')}!</h1><p class="muted small">Hôm nay mình học gì nào?</p></div></div>
    ${goalCard()}
    <a class="btn primary wide continue" href="#/lesson/${next.id}">▶ Học tiếp: ${esc(next.title)}</a>
    <section class="hub">
      ${tile('#/kana', 'あ', 'Bảng chữ cái', `Hiragana, Katakana · ${kanaDone}/${kanaNodes.length} bài`)}
      ${levels.map(lv => tile(`#/${lv.id}`, lv.name, lv.name, levelLessons(lv).length ? `${levelRange(lv)} · đã qua ${levelPassed(lv)}/${lv.count}` : `${levelRange(lv)} · sắp có`, `lvl${lv.name[1]}`)).join('')}
      ${tile('#/dict', '🔎', 'Tra từ', `${entryCount()} từ và kanji`)}
      ${tile('#/review', '🔁', 'Ôn tập', due ? `${due} mục cần ôn hôm nay` : 'Không có mục cần ôn', due ? 'hot' : '')}
      ${tile('#/progress', '📅', 'Tiến độ', `🔥 ${store.streak()} ngày · ⭐ ${s.xp}`)}
    </section>
    <p class="credit muted small" id="vcredit"></p>`);
  audioReady.then(() => { const el = $('#vcredit'); if (el && voiceCredit()) el.textContent = 'Giọng đọc: ' + voiceCredit(); });
}

function pathHtml(stageIds, section) {
  const cur = currentIndex(section);
  let html = '';
  const list = STAGES.filter(x => stageIds.includes(x.id));
  // Chặng đang học mở sẵn; các chặng khác gập lại thành một dòng để khỏi kéo dài.
  const curStage = PATH[cur]?.stage ?? list.find(st => PATH.some(n => n.stage === st.id && !nodeDone(n)))?.id;
  for (const st of list) {
    const nodes = PATH.filter(n => n.stage === st.id);
    const nDone = nodes.filter(nodeDone).length, all = nDone === nodes.length;
    const firstI = PATH.indexOf(nodes[0]), started = nodeUnlocked(firstI);
    const icon = all ? '✓' : started ? '★' : '🔒';
    const state = all ? 'done' : started ? 'open' : 'locked';
    html += `<details class="stage ${state}" ${st.id === curStage ? 'open' : ''}><summary>
      <span class="sicon">${icon}</span>
      <span class="stitle"><b>${st.name}</b><small>${st.title}</small></span>
      <span class="sprog"><i style="width:${Math.round(nDone / nodes.length * 100)}%"></i></span>
      <span class="scount">${nDone}/${nodes.length}</span></summary><ol class="path">`;
    PATH.forEach((n, i) => {
      if (n.stage !== st.id) return;
      const done = nodeDone(n), open = nodeUnlocked(i), here = i === cur;
      const cls = done ? 'done' : open ? 'open' : 'locked';
      html += `<li class="node ${cls} ${n.test ? 'test' : ''}">
        <a ${open ? `href="#/lesson/${n.id}"` : ''} aria-disabled="${!open}">
          ${here ? `<div class="here">${catLive(52)}</div>` : ''}
          <span class="dot">${done ? '✓' : n.test ? '🏁' : open ? '★' : '🔒'}</span>
          <span class="label"><b>${esc(n.title)}</b><small>${esc(n.sub)}</small></span>
        </a></li>`;
    });
    html += '</ol></details>';
  }
  return html;
}

const sectionHead = (title, pill, tabs = '') =>
  `<a href="#/" class="back" aria-label="Trang chủ" title="Trang chủ"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M15.5 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></a><h1>${title} <span class="pill">${pill}</span></h1>${tabs}`;

function viewKana(tab) {
  const tabs = `<div class="tabs"><a class="tab ${tab !== 'chart' ? 'on' : ''}" href="#/kana">Lộ trình học</a><a class="tab ${tab === 'chart' ? 'on' : ''}" href="#/kana/chart">Bảng chữ</a></div>`;
  if (tab === 'chart') return viewKanaChart(tabs);
  page('#/', sectionHead('Bảng chữ cái', 'Khởi động', tabs) + pathHtml([0], 'kana'));
  setTimeout(() => app.querySelector('.here')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 50);
}

let chartKata = false;
function viewKanaChart(tabs) {
  const groups = kanaLessons.filter(l => l.id.startsWith(chartKata ? 'K' : 'H'));
  const rows = groups.flatMap(g => g.rows);
  page('#/', sectionHead('Bảng chữ cái', 'Khởi động', tabs) + `
    <div class="seg"><button class="${chartKata ? '' : 'on'}" data-k="0">Hiragana</button><button class="${chartKata ? 'on' : ''}" data-k="1">Katakana</button></div>
    <p class="muted small">Bấm vào chữ để nghe và xem cách viết từng nét.</p>
    <section class="card chart">${rows.map(r => `<div class="chart-row ${r.length > 5 ? 'wide' : ''}">${r.map(([k, ro]) => `<button class="kana-cell" data-say="${k}" data-write="${k}" data-ro="${ro}"><b class="jp">${k}</b><span>${ro}</span></button>`).join('')}</div>`).join('')}</section>`);
  app.querySelectorAll('.seg button').forEach(b => b.onclick = () => { chartKata = b.dataset.k === '1'; viewKanaChart(tabs); });
}

function viewLevel(lv) {
  const n = levelLessons(lv).length;
  const intro = lv.id === 'n5' ? `<p class="muted small">Theo trình tự bài của Minna no Nihongo. Chưa thuộc chữ cái? Học <a href="#/kana">Bảng chữ cái</a> trước.</p>`
    : lv.minna ? `<p class="muted small">Theo trình tự bài của Minna no Nihongo.</p>` : `<p class="muted small">Ngữ pháp JLPT ${lv.name}, gom theo chủ đề.</p>`;
  if (!n) {
    const prev = levels[levels.indexOf(lv) - 1];
    page('#/', sectionHead(lv.name, levelRange(lv)) + `<section class="card center">${catLive(96, 'sleep')}
      <p>Mục ${lv.name} đang được soạn. Học xong ${prev.name} là vừa kịp!</p><a class="btn" href="#/${prev.id}">Sang ${prev.name}</a></section>`);
    return;
  }
  page('#/', sectionHead(lv.name, levelRange(lv)) + intro + pathHtml(STAGES.filter(st => st.level === lv.name).map(st => st.id), lv.id)
    + (n < lv.count ? `<section class="card muted small center">Còn ${lv.count - n} bài đang được soạn, mèo sẽ mở dần từng chặng.</section>` : ''));
  setTimeout(() => app.querySelector('.here')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 50);
}

// ---------- Tra từ ----------
let lastQuery = '';
function viewDict() {
  page('#/dict', `<h1>Tra từ</h1>
    <input class="search jp" id="dq" type="search" placeholder="Gõ tiếng Việt, かな, romaji hoặc kanji" value="${esc(lastQuery)}" autocomplete="off" autocapitalize="off" spellcheck="false">
    <p class="muted small">Tìm trong ${entryCount()} từ và kanji của các bài đã có. Ví dụ: <button class="chip" data-q="sách">sách</button> <button class="chip" data-q="gakusei">gakusei</button> <button class="chip" data-q="くるま">くるま</button> <button class="chip" data-q="日">日</button></p>
    <ul class="dict" id="dres"></ul>`);
  const input = $('#dq');
  const show = () => {
    lastQuery = input.value;
    const res = search(input.value);
    $('#dres').innerHTML = !input.value.trim() ? '' : res.length ? res.map(e => `<li>
      ${e.type === 'Kanji' ? `<span class="dk jp">${esc(e.jp)}</span>` : `<button class="spk" data-say="${esc(e.jp)}" aria-label="Nghe">🔊</button>`}
      <div class="dm">
        ${e.type === 'Kanji' ? '' : `<div><b class="jp">${esc(e.k || e.jp)}</b>${e.k ? ` <span class="jp muted">${esc(e.jp)}</span>` : ''} <span class="muted small">${esc(toRomaji(e.jp))}</span></div>`}
        <div>${esc(e.vi)}</div>
        ${e.extra ? `<div class="small muted jp">${esc(e.extra)}</div>` : ''}
        ${e.words ? `<div class="small jp">${e.words.map(w => `${esc(w[0])}（${esc(w[1])}）${esc(w[2])}`).join(' · ')}</div>` : ''}
      </div>
      <span class="pill src">${esc(e.src)}</span></li>`).join('') : `<li class="empty">${catSvg('idle', 40)} Mèo chưa tìm thấy. Thử từ khác nhé.</li>`;
  };
  input.oninput = show;
  app.querySelectorAll('.chip').forEach(c => c.onclick = () => { input.value = c.dataset.q; show(); });
  show();
  if (!lastQuery) input.focus();
}

// ---------- Màn hình: một bài học ----------
function viewLesson(id) {
  const i = PATH.findIndex(n => n.id === id);
  if (i === -1 || !nodeUnlocked(i)) { location.hash = '#/'; return; }
  const n = PATH[i];
  const l = n.test ? null : findLesson(id);
  let body = `<a href="#/${sectionOf(n)}" class="back" aria-label="${SECTION_NAME[sectionOf(n)]}" title="${SECTION_NAME[sectionOf(n)]}"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M15.5 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></a><h1>${esc(n.title)}</h1><p class="muted">${esc(l?.goal || n.sub)}</p>`;
  if (n.test) {
    const best = store.score(`${id}:test`);
    body += `<section class="card">
      <p>Bài kiểm tra tổng hợp ${n.stage === 0 ? 'toàn bộ Hiragana và Katakana' : `bài ${stageInfo(n.stage).from}–${stageInfo(n.stage).to}`}: ${id === 'S0' ? '30' : '40'} câu, 25 phút. Cần đạt ${PASS.stageTest}% để qua.</p>
      ${best !== undefined ? `<p>Điểm cao nhất: <b>${best}%</b> ${best >= PASS.stageTest ? '✓' : ''}</p>` : ''}
      <a class="btn primary" href="#/play/${id}/test">Bắt đầu kiểm tra</a></section>`;
  } else {
    body += '<ol class="parts">';
    partsFor(n).forEach((p, j) => {
      const sc = store.score(`${id}:${p.id}`);
      const open = partUnlocked(n, j);
      body += `<li class="${sc !== undefined ? 'done' : open ? 'open' : 'locked'}">
        <a ${open ? `href="#/play/${id}/${p.id}"` : ''}><span class="pi">${p.icon}</span><span><b>${p.name}</b>
        <small>${sc !== undefined ? `Đã xong · ${sc}%` : open ? 'Bắt đầu' : 'Hoàn thành phần trước để mở'}</small></span></a></li>`;
    });
    const tsc = store.score(`${id}:test`);
    const topen = testUnlocked(n);
    const need = needFor(n);
    body += `<li class="testpart ${tsc >= need ? 'done' : topen ? 'open' : 'locked'}">
      <a ${topen ? `href="#/play/${id}/test"` : ''}><span class="pi">🏁</span><span><b>Kiểm tra cuối bài</b>
      <small>${tsc !== undefined ? `Cao nhất ${tsc}% · cần ${need}%` : topen ? `${isKana(id) ? 15 : 20} câu, cần ${need}% để mở bài tiếp` : 'Hoàn thành các phần trên để mở'}</small></span></a></li></ol>`;
    if (n.kana && l?.chars) body += `<section class="card writecard"><h2>✍️ Cách viết</h2><p class="muted small">Bấm vào chữ để xem thứ tự nét và tập viết.</p>
      <div class="writegrid">${l.chars.map(([k, ro]) => `<button class="kana-cell" data-write="${k}" data-ro="${ro}"><b class="jp">${k}</b><span>${ro}</span></button>`).join('')}</div></section>`;
  }
  page('#/', body);
}

// ---------- Phiên học: chạy câu hỏi ----------
let session = null;

function startSession(lessonId, part, questions, opts = {}) {
  stopSpeaking();
  clearInterval(session?.timer);
  session = {
    lessonId, part, opts,
    queue: questions.map(q => ({ ...q })),
    i: 0, right: 0, scored: 0, requeued: new Set(),
    end: opts.time ? Date.now() + opts.time * 1000 : 0,
    timer: null, finished: false,
  };
  if (session.end) session.timer = setInterval(tick, 1000);
  renderQuestion();
}

function tick() {
  const el = $('#clock');
  if (!session || session.finished) return;
  const left = Math.max(0, Math.round((session.end - Date.now()) / 1000));
  if (el) el.textContent = `⏱ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  if (left <= 0) { toast('Hết giờ!'); finishSession(); }
}

const scoredKinds = new Set(['choice', 'match', 'order']);

function renderQuestion() {
  const s = session;
  if (s.i >= s.queue.length) return finishSession();
  const q = s.queue[s.i];
  const pct = Math.round(s.i / s.queue.length * 100);
  app.innerHTML = `<main class="page play">
    <div class="playbar"><button class="x" id="quit" aria-label="Thoát">✕</button><div class="bar"><i style="width:${pct}%"></i></div>${s.end ? '<span id="clock" class="clock"></span>' : ''}</div>
    <section class="q" id="q"></section>
    <footer class="feedback" id="fb" hidden></footer>
  </main>`;
  $('#quit').onclick = () => {
    const btn = $('#quit');
    if (btn.dataset.sure) {
      clearInterval(s.timer); stopSpeaking(); session = null;
      location.hash = s.opts.review ? '#/review' : /^S\d+$/.test(s.lessonId) ? `#/${sectionOf(PATH.find(n => n.id === s.lessonId))}` : `#/lesson/${s.lessonId}`;
      return;
    }
    btn.dataset.sure = '1'; btn.textContent = 'Thoát?'; btn.classList.add('sure');
    setTimeout(() => { if (btn.isConnected) { delete btn.dataset.sure; btn.textContent = '✕'; btn.classList.remove('sure'); } }, 2500);
  };
  if (s.end) tick();
  const box = $('#q');
  ({ learn: renderLearn, choice: renderChoice, match: renderMatch, order: renderOrder, speak: renderSpeak })[q.kind](q, box);
}

const next = () => { stopListening(); session.i++; renderQuestion(); };

function renderLearn(q, box) {
  box.innerHTML = `<div class="card learn">${q.html}</div><button class="btn primary wide" id="go">Tiếp tục</button>`;
  $('#go').onclick = next;
}

function renderChoice(q, box) {
  const audioBtn = q.audio || q.lines ? `<button class="spk big" id="play" aria-label="Nghe lại">🔊</button>` : '';
  const prompt = q.prompt === 'Nghe và chọn chữ' || q.prompt === 'Nghe và chọn từ' || q.prompt === 'Nghe câu và chọn nghĩa'
    ? `<h2>${esc(q.prompt)}</h2>`
    : `<h2 class="${q.jp ? 'jp' : ''} ${q.big ? 'huge' : ''}">${esc(q.prompt)}</h2>`;
  box.innerHTML = `
    ${q.sub ? `<p class="muted">${esc(q.sub)}</p>` : ''}
    ${prompt}
    ${audioBtn}
    ${q.passage ? `<details class="passage-q" open><summary>Đoạn văn</summary><p class="jp">${esc(q.passage)}</p></details>` : ''}
    <div class="opts">${q.options.map((o, k) => `<button class="opt ${q.optJp ? 'jp' : ''}" data-k="${k}">${esc(o)}</button>`).join('')}</div>`;
  const play = () => q.lines ? speakLines(q.lines) : speak(q.audio);
  if ($('#play')) $('#play').onclick = play;
  if (q.autoplay) play();
  box.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    const pick = q.options[Number(b.dataset.k)];
    const ok = pick === q.answer;
    box.querySelectorAll('.opt').forEach(x => {
      x.disabled = true;
      if (q.options[Number(x.dataset.k)] === q.answer) x.classList.add('right');
    });
    if (!ok) b.classList.add('wrong');
    if (q.after) speak(q.after);
    else if (q.audio && !q.autoplay && ok) speak(q.audio);
    answer(q, ok, ok ? '' : `Đáp án đúng: <b class="${q.optJp ? 'jp' : ''}">${esc(q.answer)}</b>${q.transcript ? `<details><summary>Lời thoại</summary><pre class="jp">${esc(q.transcript)}</pre></details>` : ''}`);
  });
}

function renderMatch(q, box) {
  const left = sample(q.pairs, q.pairs.length);
  const right = sample(q.pairs, q.pairs.length);
  let mistakes = 0, picked = null, left_n = q.pairs.length;
  box.innerHTML = `<p class="muted">Ghép từ với nghĩa</p><div class="match">
    <div>${left.map(p => `<button class="opt jp" data-side="l" data-v="${esc(p[0])}">${esc(p[0])}</button>`).join('')}</div>
    <div>${right.map(p => `<button class="opt" data-side="r" data-v="${esc(p[0])}">${esc(p[1])}</button>`).join('')}</div></div>`;
  box.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    if (b.dataset.side === 'l') {
      box.querySelectorAll('[data-side=l]').forEach(x => x.classList.remove('sel'));
      b.classList.add('sel'); picked = b; speak(b.dataset.v);
      return;
    }
    if (!picked) return;
    if (picked.dataset.v === b.dataset.v) {
      [picked, b].forEach(x => { x.classList.remove('sel'); x.classList.add('right'); x.disabled = true; });
      picked = null;
      if (--left_n === 0) answer(q, mistakes === 0, mistakes ? `Sai ${mistakes} lần, cố lên!` : '');
    } else {
      mistakes++;
      b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 500);
    }
  });
}

function renderOrder(q, box) {
  const picked = [];
  box.innerHTML = `<p class="muted">Sắp xếp thành câu đúng</p><h2>${esc(q.vi)}</h2>
    <div class="answer-line jp" id="line"></div>
    <div class="bank jp">${q.tokens.map((t, k) => `<button class="tok" data-k="${k}">${esc(t)}</button>`).join('')}</div>
    <button class="btn primary wide" id="check" disabled>Kiểm tra</button>`;
  const line = $('#line');
  const draw = () => {
    line.innerHTML = picked.map((k, j) => `<button class="tok" data-j="${j}">${esc(q.tokens[k])}</button>`).join('');
    line.querySelectorAll('.tok').forEach(b => b.onclick = () => {
      const k = picked.splice(Number(b.dataset.j), 1)[0];
      box.querySelector(`.bank [data-k="${k}"]`).disabled = false;
      draw();
    });
    $('#check').disabled = picked.length !== q.tokens.length;
  };
  box.querySelectorAll('.bank .tok').forEach(b => b.onclick = () => { picked.push(Number(b.dataset.k)); b.disabled = true; draw(); });
  $('#check').onclick = () => {
    const got = picked.map(k => q.tokens[k]).join('');
    const ok = got === q.answer;
    $('#check').hidden = true;
    box.querySelectorAll('.tok').forEach(b => { b.disabled = true; });
    speak(q.answer);
    answer(q, ok, ok ? '' : `Câu đúng: <b class="jp">${esc(q.answer)}</b>`);
  };
}

function renderSpeak(q, box) {
  box.innerHTML = `<p class="muted">Nghe rồi đọc to theo</p><h2 class="jp">${esc(q.jp)}</h2><p>${esc(q.vi)}</p>
    <div class="row"><button class="spk big" id="play">🔊</button>${canListen() ? '<button class="spk big" id="mic" aria-label="Đọc vào micro">🎤</button>' : ''}</div>
    <p class="heard" id="heard"></p>
    <button class="btn primary wide" id="go">Mình đã đọc xong</button>`;
  $('#play').onclick = () => speak(q.jp, { rate: 0.75 });
  speak(q.jp, { rate: 0.75 });
  let listening = null, warned = false;
  const showHeard = t => {
    const ok = saidRight(t, q.jp);
    $('#heard').innerHTML = t
      ? `Mèo nghe được: <span class="jp">${esc(t)}</span><br>${ok ? '<b class="ok-say">✓ Chuẩn lắm!</b>' : '<b class="bad-say">✗ Chưa đúng, nghe lại 🔊 rồi bấm mic đọc lại nhé.</b>'}`
      : `<b class="bad-say">Mèo chưa nghe rõ, bấm mic đọc lại nhé.</b>${lastListenError ? `<br><small class="muted">(mã lỗi: ${esc(lastListenError)})</small>` : ''}`;
    return ok;
  };
  if ($('#mic')) $('#mic').onclick = async () => {
    const mic = $('#mic');
    if (listening) return;
    warned = false;
    mic.classList.add('on'); mic.disabled = true;
    $('#heard').textContent = 'Mèo đang nghe... đọc xong thì bấm "Mình đã đọc xong"';
    listening = listenOnce().then(t => ({ t }), () => ({ err: true }));
    const r = await listening;
    listening = null;
    if (!document.body.contains(mic)) return;
    mic.classList.remove('on'); mic.disabled = false;
    if (r.err) $('#heard').textContent = 'Máy này chưa cho dùng micro. Hãy cho phép micro trong cài đặt rồi thử lại.';
    else if (!showHeard(r.t)) { warned = true; $('#go').textContent = 'Bỏ qua, sang câu sau'; }
    else $('#go').textContent = 'Câu tiếp theo';
  };
  $('#go').onclick = async () => {
    // Đang nghe: dừng thu và chấm. Đúng thì khen rồi sang câu sau; chưa đúng thì báo, bấm lần nữa mới sang.
    if (listening) {
      const go = $('#go'); go.disabled = true;
      endListening();
      const r = await listening;
      if (!document.body.contains(go)) return;
      go.disabled = false;
      if (r.err) { $('#heard').textContent = 'Máy này chưa cho dùng micro.'; }
      else if (showHeard(r.t)) { await new Promise(res => setTimeout(res, 1400)); if (!document.body.contains(go)) return; }
      else if (!warned) { warned = true; go.textContent = 'Bỏ qua, sang câu sau'; return; }
    }
    next();
  };
}

function answer(q, ok, detail) {
  const s = session;
  const scoredHere = scoredKinds.has(q.kind) && !q._retry;
  if (scoredHere) { s.scored++; if (ok) s.right++; }
  if (s.opts.review && q.key) ok ? store.srsRight(q.key) : store.srsWrong(q.key, q);
  if (!ok) {
    if (q.key && !s.opts.review) store.srsWrong(q.key, q);
    if (!s.opts.test && !s.requeued.has(s.i)) {
      s.requeued.add(s.queue.length);
      s.queue.push({ ...reviewQuestion(q), _retry: true });
    }
  }
  const fb = $('#fb');
  fb.hidden = false;
  fb.className = `feedback ${ok ? 'good' : 'bad'}`;
  fb.innerHTML = `<div class="fbtext">${catSvg(ok ? 'happy' : 'idle', 40)}<div><b>${ok ? ['Giỏi lắm!', 'Chính xác!', 'Tuyệt vời!'][Math.floor(Math.random() * 3)] : 'Chưa đúng rồi'}</b><div>${detail || ''}</div></div></div>
    <button class="btn ${ok ? 'primary' : 'danger'}" id="next">Tiếp tục</button>`;
  $('#next').onclick = next;
  $('#next').focus();
}

function finishSession() {
  const s = session;
  if (!s || s.finished) return;
  s.finished = true;
  clearInterval(s.timer);
  stopSpeaking();
  const pct = s.scored ? Math.round(s.right / s.scored * 100) : 100;
  let xp = 0, fish = 0, title = '', mood = 'happy', extra = '';
  const catsBefore = openCats();
  if (s.opts.review) {
    xp = s.right; title = 'Ôn tập xong!';
  } else if (s.opts.test) {
    const pass = pct >= s.opts.pass;
    const was = store.passed(`${s.lessonId}:test`, s.opts.pass);
    store.record(`${s.lessonId}:test`, pct);
    xp = pass ? 20 : 5; fish = pass && !was ? 3 : 0;
    title = pass ? 'Qua bài kiểm tra!' : 'Chưa qua lần này';
    mood = pass ? 'happy' : 'idle';
    extra = pass ? 'Bài tiếp theo đã mở. Mèo tiến thêm một bước về nhà!' : `Cần ${s.opts.pass}% để qua. Những câu sai đã vào hàng ôn tập, ôn rồi thử lại nhé.`;
  } else {
    store.record(`${s.lessonId}:${s.part}`, pct);
    xp = 10 + (pct === 100 ? 5 : 0); fish = 1;
    title = pct === 100 ? 'Hoàn hảo!' : 'Xong phần này!';
  }
  const newCats = openCats().filter(id => !catsBefore.includes(id));
  if (newCats.length) extra += `<br>🎁 Phần thưởng: ${newCats.map(id => `<b>${SKINS[id].name}</b>`).join(', ')}! Vào Hồ sơ để đổi mèo.`;
  const beforeGoal = store.todayXp() >= store.get().goal;
  store.addXp(xp, fish);
  const nowGoal = store.todayXp() >= store.get().goal;
  if (!beforeGoal && nowGoal) extra += `<br>🔥 Đạt mục tiêu hôm nay! Chuỗi ngày học: <b>${store.streak()}</b> ngày.`;
  const back = s.opts.review ? '#/' : /^S\d+$/.test(s.lessonId) ? `#/${sectionOf(PATH.find(n => n.id === s.lessonId))}` : `#/lesson/${s.lessonId}`;
  app.innerHTML = `<main class="page result">
    ${catLive(128, mood === 'happy' ? 'happy' : 'idle')}
    <h1>${title}</h1>
    ${s.scored ? `<p class="score">${pct}%</p><p class="muted">Đúng ${s.right}/${s.scored} câu</p>` : ''}
    <p class="reward">+${xp} ⭐</p>
    ${extra ? `<p>${extra}</p>` : ''}
    <a class="btn primary wide" href="${back}">Tiếp tục</a>
    ${s.opts.test && pct < s.opts.pass ? `<a class="btn wide" href="#/review">Ôn câu sai</a>` : ''}
  </main>`;
  if (s.opts.test && pct >= s.opts.pass) setTimeout(() => celebrate(pct), 250);
  session = null;
}

function viewPlay(id, part) {
  const i = PATH.findIndex(n => n.id === id);
  if (i === -1 || !nodeUnlocked(i)) { location.hash = '#/'; return; }
  const built = buildSession(id, part);
  startSession(id, part, built.questions, { test: built.test, time: built.time, pass: built.pass });
}

// ---------- Ôn tập ----------
function viewReview(start) {
  const due = store.dueItems();
  if (start && due.length) {
    startSession('review', 'review', sample(due, 20).map(reviewQuestion), { review: true });
    return;
  }
  const total = Object.keys(store.get().srs).length;
  page('#/review', `<h1>Ôn tập</h1>
    <section class="card center">${catLive(96, due.length ? 'idle' : 'sleep')}
      <p>${due.length ? `Hôm nay có <b>${due.length}</b> mục cần ôn.` : 'Hôm nay không có gì cần ôn. Giỏi lắm!'}</p>
      <p class="muted small">Câu làm sai sẽ quay lại sau 1, 3, 7, 14 và 30 ngày cho đến khi bạn nhớ chắc. Đang theo dõi ${total} mục.</p>
      ${due.length ? '<a class="btn primary" href="#/review/start">Bắt đầu ôn</a>' : ''}
    </section>`);
}

// ---------- Xếp hạng gia đình ----------
async function viewRank() {
  page('#/rank', `<h1>Bảng xếp hạng tuần</h1><p class="muted small">Tính điểm từ thứ Hai, làm mới mỗi tuần.</p><section class="card" id="board"><p class="muted">Đang tải...</p></section>`);
  const me = store.get();
  let rows;
  if (backend.currentUser()) {
    try {
      const wk = weekStart();
      rows = (await backend.leaderboard()).map(r => ({
        name: r.display_name, week: r.week_key === wk ? r.week_xp : 0, streak: r.streak, cat: r.cat, me: r.id === backend.currentUser().id,
      }));
      const mine = rows.find(r => r.me);
      if (mine) { mine.week = store.weekXp(); mine.streak = store.streak(); }
    } catch (e) {
      $('#board').innerHTML = `<p class="err">Không tải được: ${esc(e.message)}</p>`;
      return;
    }
  } else {
    rows = [{ name: me.name || 'Bạn', week: store.weekXp(), streak: store.streak(), me: true }];
  }
  rows.sort((a, b) => b.week - a.week);
  if (!$('#board')) return;
  $('#board').innerHTML = `<ol class="board">${rows.map((r, i) => `<li class="${r.me ? 'me' : ''}">
      <span class="rk">${['🥇', '🥈', '🥉'][i] || i + 1}</span>${r.me ? catSvg(i === 0 ? 'happy' : 'idle', 32) : catLive(32, i === 0 ? 'happy' : 'idle', r.cat || 'black')}
      <span class="nm">${esc(r.name)}${r.me ? ' (bạn)' : ''}</span><span class="st">🔥 ${r.streak}</span><b>${r.week} ⭐</b></li>`).join('')}</ol>
    ${backend.currentUser() ? '' : `<p class="muted small">${backend.configured() ? 'Đăng nhập để thi đua cùng cả nhà.' : 'Bảng xếp hạng gia đình hoạt động khi app được nối với máy chủ Supabase.'}</p>`}`;
}

// ---------- Tiến độ ----------
function viewProgress() {
  const s = store.get();
  const words = lessons.filter(l => store.isDone(`${l.id}:vocab`)).reduce((a, l) => a + l.vocab.length, 0);
  const kanji = lessons.filter(l => store.isDone(`${l.id}:kanji`)).reduce((a, l) => a + l.kanji.length, 0);
  const kana = kanaLessons.filter(l => store.isDone(`${l.id}:learn`)).reduce((a, l) => a + l.chars.length, 0);

  // Lịch 16 tuần, mỗi cột một tuần
  const weeks = 16;
  const start = addDays(weekStart(), -7 * (weeks - 1));
  let cells = '';
  for (let w = 0; w < weeks; w++) for (let d = 0; d < 7; d++) {
    const k = addDays(start, w * 7 + d);
    const v = s.days[k] || 0;
    const lv = s.frozen[k] ? 'f' : v === 0 ? 0 : v < s.goal ? 1 : v < s.goal * 2 ? 2 : 3;
    const future = k > dayKey();
    cells += `<i class="c${lv} ${future ? 'fu' : ''}" style="grid-column:${w + 1};grid-row:${d + 1}" title="${k}: ${v} điểm"></i>`;
  }
  page('#/progress', `<h1>Tiến độ của ${esc(s.name || 'bạn')}</h1>
    <section class="tiles">
      <div class="tile"><b>🔥 ${store.streak()}</b><small>ngày liên tiếp</small></div>
      <div class="tile"><b>⭐ ${s.xp}</b><small>điểm kinh nghiệm</small></div>
      <div class="tile"><b>${kana}</b><small>chữ cái đã học</small></div>
      <div class="tile"><b>${words}</b><small>từ vựng</small></div>
      <div class="tile"><b>${kanji}</b><small>kanji</small></div>
      <div class="tile"><b>📅 ${Object.keys(s.days || {}).length}</b><small>ngày đã học</small></div>
    </section>
    <section class="card"><h3>Lộ trình JLPT</h3>
      ${levels.map(lv => { const p = Math.round(levelPassed(lv) / lv.count * 100); return `<div class="lvl"><span>${lv.name} (${levelRange(lv).toLowerCase()})</span><div class="bar"><i style="width:${p}%"></i></div><b>${p}%</b></div>`; }).join('')}
    </section>
    <section class="card"><h3>Lịch học 16 tuần</h3>
      <div class="heat">${cells}</div>
      <p class="legend small muted"><i class="c0"></i>chưa học <i class="c1"></i>có học <i class="c2"></i>đạt mục tiêu <i class="c3"></i>gấp đôi</p>
    </section>`);
}

// ---------- Hồ sơ, cài đặt ----------
async function viewProfile() {
  const s = store.get();
  const u = backend.currentUser();
  page('#/profile', `<h1>Hồ sơ</h1>
    <section class="card"><h3>Mèo của bạn</h3>
      <p class="small muted">Chọn bộ lông cho mèo đại diện. Mèo có ổ khoá sẽ được thưởng khi bạn học tới mốc.</p>
      <div class="catpick">${Object.entries(SKINS).map(([id, k]) => {
        const open = catOpen(id), on = (s.cat || 'black') === id;
        return `<button class="catopt ${on ? 'on' : ''} ${open ? '' : 'locked'}" data-cat="${id}" ${open ? '' : 'disabled'}>
          ${catPreview(id, 64)}<b>${k.name}</b>${open ? (on ? '<small>Đang dùng</small>' : '') : `<small>🔒 ${CAT_UNLOCK[id][0]}</small>`}</button>`;
      }).join('')}</div>
    </section>
    <form class="card form" id="pf">
      <label>Tên hiển thị<input name="name" value="${esc(s.name)}" maxlength="24" required></label>
      <fieldset class="goals"><legend>Mục tiêu mỗi ngày</legend>${goalOptions(s.goal)}</fieldset>
      <label>Giờ nhắc học<input type="time" name="reminder" value="${esc(s.reminder)}"></label>
      <button class="btn primary">Lưu</button>
    </form>
    <section class="card"><h3>Nhắc học</h3>
      <p class="small">Đến giờ nhắc mà chưa đạt mục tiêu, Mèo sẽ báo khi bạn mở app. Thông báo đẩy lúc app đang đóng sẽ có sau khi cài máy chủ nhắc học.</p>
      <button class="btn" id="notif">${'Notification' in window && Notification.permission === 'granted' ? 'Đã bật thông báo ✓' : 'Cho phép thông báo'}</button>
      <p class="small muted">Trên iPhone: mở bằng Safari, bấm Chia sẻ, chọn "Thêm vào MH chính" rồi mở app từ màn hình chính.</p>
    </section>
    <section class="card" id="fam"></section>
    <section class="card"><h3>Tài khoản</h3>
      ${u ? `<p class="small">Đăng nhập: ${esc(u.email)}. Tiến độ tự đồng bộ giữa các máy.</p><button class="btn" id="out">Đăng xuất</button>`
        : backend.configured() ? '<p class="small">Bạn đang học thử, tiến độ chỉ lưu trên máy này.</p><button class="btn primary" id="login">Đăng nhập hoặc tạo tài khoản</button>'
        : '<p class="small">App đang chạy ở chế độ học thử: tiến độ lưu trên máy này.</p>'}
      <p></p><button class="btn danger" id="reset">Xóa tiến độ trên máy này</button>
    </section>
    ${!hasJapaneseVoice() ? '<p class="warn small">Máy này chưa có giọng đọc tiếng Nhật. Hãy cài giọng Nhật trong Cài đặt > Trợ năng > Nội dung được đọc (iPhone) hoặc Cài đặt > Chuyển văn bản thành giọng nói (Android).</p>' : ''}
    <p class="muted small center">Mèo học tiếng Nhật · nội dung tự soạn theo trình tự bài của Minna no Nihongo</p>`);
  $('#pf').onsubmit = e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    store.update(x => { x.name = d.name.trim(); x.goal = Number(d.goal); x.reminder = d.reminder || '20:00'; });
    toast('Đã lưu');
    viewProfile();
  };
  $('#notif').onclick = async () => {
    if (!('Notification' in window)) return toast('Trình duyệt này chưa hỗ trợ thông báo. Hãy thêm app vào màn hình chính.', 3500);
    const p = await Notification.requestPermission();
    toast(p === 'granted' ? 'Đã bật thông báo' : 'Bạn chưa cho phép thông báo');
    viewProfile();
  };
  document.querySelectorAll('.catopt:not([disabled])').forEach(b => b.onclick = () => {
    store.update(st => { st.cat = b.dataset.cat; st.updatedAt = Date.now(); });
    toast(`Đã đổi sang ${SKINS[b.dataset.cat].name}`); viewProfile();
  });
  const reset = $('#reset');
  reset.onclick = () => {
    if (!reset.dataset.sure) { reset.dataset.sure = '1'; reset.textContent = 'Bấm lần nữa để xóa hẳn'; return; }
    store.reset(); setGuest(false); toast('Đã xóa'); location.hash = '#/'; route();
  };
  if ($('#out')) $('#out').onclick = async () => { await backend.signOut(); store.reset(); location.hash = '#/login'; route(); };
  if ($('#login')) $('#login').onclick = () => { setGuest(false); location.hash = '#/login'; route(); };
  const fam = $('#fam');
  if (!u) { fam.innerHTML = '<h3>Cả nhà</h3><p class="small">Bạn đang học thử nên chưa có mã mời. Hãy đăng nhập tài khoản chủ nhà để thấy mã mời gửi cho người thân.</p>'; return; }
  fam.innerHTML = '<h3>Cả nhà</h3><p class="muted small">Đang tải...</p>';
  try {
    const f = await backend.family();
    if (!fam.isConnected) return;
    if (!f) { fam.innerHTML = '<h3>Cả nhà</h3><p class="small">Tài khoản này chưa được gắn vào gia đình nào, nên chưa có mã mời. Hãy báo chủ nhà kiểm tra lại.</p>'; return; }
    fam.innerHTML = `<h3>Cả nhà</h3>${f.isOwner
      ? `<p class="small">Gửi mã này cho người thân để họ tạo tài khoản và vào bảng xếp hạng:</p><p class="code">${esc(f.invite_code)}</p><button class="btn" id="rot">Đổi mã mới</button>`
      : '<p class="small">Bạn đang ở trong bảng xếp hạng gia đình. Muốn mời thêm người, hãy xin mã từ chủ nhà.</p>'}`;
    if ($('#rot')) $('#rot').onclick = async () => { await backend.rotateInvite(); viewProfile(); };
  } catch (e) { fam.innerHTML = `<p class="err small">${esc(e.message)}</p>`; }
}

// ---------- Nhắc học khi app đang mở ----------
function reminderCheck() {
  const s = store.get();
  const [hh, mm] = (s.reminder || '20:00').split(':').map(Number);
  const now = new Date();
  const k = `meo:reminded:${dayKey()}`;
  if (store.todayXp() >= s.goal) return;
  if (now.getHours() * 60 + now.getMinutes() < hh * 60 + mm) return;
  try { if (localStorage.getItem(k)) return; localStorage.setItem(k, '1'); } catch { return; }
  if ('Notification' in window && Notification.permission === 'granted' && navigator.serviceWorker?.controller) {
    navigator.serviceWorker.ready.then(r => r.showNotification('Mèo học tiếng Nhật', { body: `Hôm nay bạn mới được ${store.todayXp()}/${s.goal} điểm. Học thêm một chút nhé!`, icon: 'icons/icon-192.png', tag: 'reminder' }));
  }
}

// ---------- Điều hướng ----------
function route() {
  const h = location.hash || '#/';
  if (session && !h.startsWith('#/play') && !h.startsWith('#/review/start')) { clearInterval(session.timer); stopSpeaking(); session = null; }
  if (backend.configured() && !backend.currentUser() && !isGuest() && h !== '#/login') { location.hash = '#/login'; return viewLogin(); }
  if (h === '#/login') return backend.configured() ? viewLogin() : (location.hash = '#/');
  if (!store.get().name) return viewWelcome();
  const [, a, b, c] = h.split('/');
  if (a === 'kana') return viewKana(b);
  const lv = levels.find(x => x.id === a);
  if (lv) return viewLevel(lv);
  if (a === 'dict') return viewDict();
  if (a === 'lesson') return viewLesson(b);
  if (a === 'play') return viewPlay(b, c);
  if (a === 'review') return viewReview(b === 'start');
  if (a === 'rank') return viewRank();
  if (a === 'progress') return viewProgress();
  if (a === 'profile') return viewProfile();
  return viewHub();
}

// Bấm vào nút có data-say để nghe
document.addEventListener('click', e => {
  const b = e.target.closest('[data-say]');
  if (b) speak(b.dataset.say);
  const w = e.target.closest('[data-write]');
  if (w) showStrokes(w.dataset.write, w.dataset.ro || '');
});

// Cập nhật thanh trên cùng khi điểm thay đổi
store.subscribe(() => {
  applySkin();
  const bar = app.querySelector('.topbar');
  if (bar) bar.outerHTML = topBar();
});

window.addEventListener('hashchange', route);

(async () => {
  applySkin();
  app.innerHTML = `<main class="page center loading">${catSvg('idle', 96)}<p>Mèo đang chuẩn bị...</p></main>`;
  await backend.init();
  if (store.applyFreezes()) toast('Hôm qua bạn lỡ học, Mèo đã dùng 1 🧊 để giữ chuỗi!', 4000);
  startCats(app);
  route();
  reminderCheck();
  setInterval(reminderCheck, 60 * 1000);
  if (!canSpeak()) console.warn('Trình duyệt không hỗ trợ đọc tiếng Nhật');
})();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  // Có bản mới thì tự tải lại một lần để thấy ngay
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController && !reloaded) { reloaded = true; location.reload(); } });
}

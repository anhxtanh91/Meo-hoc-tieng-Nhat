// Đọc tiếng Nhật: ưu tiên file mp3 tạo sẵn bằng VOICEVOX (giọng chuẩn, đồng đều trên mọi máy),
// câu nào chưa có file thì dùng giọng có sẵn của máy (Web Speech API hoặc app Android).
import { audioKey } from './audiokey.js';

let voice = null;

// Danh sách file âm thanh đã có (audio/index.json)
let audioKeys = null, audioCredit = '', audioVer = '';
export const audioReady = fetch('audio/index.json')
  .then(r => r.ok ? r.json() : null)
  .then(j => { if (j) { audioKeys = new Set(j.keys); audioCredit = j.credit || ''; audioVer = audioKey(j.ver || audioCredit); } })
  .catch(() => {});
export const voiceCredit = () => audioCredit;

let player = null;
const playFile = (key, rate) => new Promise(resolve => {
  const a = new Audio(`audio/${key}.mp3?v=${audioVer}`);
  a.playbackRate = Math.min(1.5, Math.max(0.6, rate / 0.85));
  let done = false;
  const end = ok => { if (!done) { done = true; if (player?.a === a) player = null; resolve(ok); } };
  player = { a, end };
  a.onended = () => end(true);
  a.onerror = () => end(false);
  a.play().catch(() => end(false));
});

const pickVoice = () => {
  if (!('speechSynthesis' in window)) return null;
  const vs = speechSynthesis.getVoices().filter(v => v.lang && v.lang.toLowerCase().startsWith('ja'));
  return vs.find(v => /google|kyoko|otoya|haruka|nanami/i.test(v.name)) || vs[0] || null;
};

if ('speechSynthesis' in window) {
  voice = pickVoice();
  speechSynthesis.onvoiceschanged = () => { voice = pickVoice(); };
}

// Trong app Android: dùng giọng đọc và nhận diện giọng nói của máy qua cầu nối MeoAndroid
const A = window.MeoAndroid;

export const canSpeak = () => true;
export const hasJapaneseVoice = () => (audioKeys && audioKeys.size > 0) || (A ? A.hasTts() : !!(voice || pickVoice()));

export const speak = async (text, { rate = 0.85, pitch = 1, who = 'A' } = {}) => {
  halt();
  // Chờ danh sách file lần đầu (nếu đã có thì phát ngay để không mất "lượt chạm" trên iPhone)
  if (!audioKeys) await Promise.race([audioReady, new Promise(r => setTimeout(r, 1500))]);
  const key = audioKey(text, who);
  if (audioKeys && audioKeys.has(key) && await playFile(key, rate)) return;
  return speakTts(text, rate, pitch);
};

const speakTts = (text, rate, pitch) => new Promise(resolve => {
  if (A) {
    window.__meoSpeakDone = resolve;
    A.speak(text.replace(/[＿_]+/g, ' '), rate, pitch);
    setTimeout(resolve, 1500 + text.length * 260);
    return;
  }
  if (!('speechSynthesis' in window)) return resolve();
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/[＿_]+/g, ' '));
  u.lang = 'ja-JP';
  if (voice) u.voice = voice;
  u.rate = rate;
  u.pitch = pitch;
  u.onend = u.onerror = () => resolve();
  speechSynthesis.speak(u);
  // Một số trình duyệt không gọi onend; tự kết thúc sau thời gian ước lượng
  setTimeout(resolve, 1500 + text.length * 260);
});

// Đọc hội thoại: mỗi người nói một cao độ giọng khác nhau
export const speakLines = async lines => {
  const g = ++gen;
  for (const [who, text] of lines) {
    if (g !== gen) return;
    await speak(text, { pitch: who === 'A' ? 1.15 : 0.85, who: who === 'A' ? 'A' : 'B' });
    await new Promise(r => setTimeout(r, 350));
  }
};

let gen = 0;
export const stopSpeaking = () => { gen++; halt(); };
function halt() {
  if (player) { player.a.pause(); player.end(true); }
  if (A) A.stop(); else if ('speechSynthesis' in window) speechSynthesis.cancel();
}

// Nhận diện giọng nói (chỉ có trên một số trình duyệt, ví dụ Chrome)
export const canListen = () => A ? A.canListen() : !!(window.SpeechRecognition || window.webkitSpeechRecognition);

// Nghe một câu. Luôn kết thúc: có chữ nghe được, '' nếu không nghe rõ / hết giờ,
// hoặc lỗi 'not-allowed' khi máy không cho dùng micro.
let rec = null;
export let lastListenError = '';
export const listenOnce = (maxMs = 10000) => new Promise((resolve, reject) => {
  halt();
  let done = false, heard = '';
  lastListenError = '';
  const finish = (t, err) => {
    if (done) return; done = true;
    clearTimeout(timer);
    try { rec && rec.abort(); } catch { }
    rec = null;
    err ? reject(new Error(err)) : resolve(t || heard || '');
  };
  // App Android mở khung nghe của Google: cho người học nhiều thời gian hơn
  const timer = setTimeout(() => finish(heard), A ? 60000 : maxMs);
  if (A) {
    window.__meoListenResult = t => {
      const m = /^__err:(\d+)$/.exec(t || '');
      if (m) { lastListenError = 'android-' + m[1]; return finish(''); }
      finish(t);
    };
    A.listen();
    return;
  }
  const R = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!R) return finish('', 'unsupported');
  try { rec && rec.abort(); } catch { }
  const r = rec = new R();
  r.lang = 'ja-JP';
  // Lấy cả kết quả tạm: iPhone và vài trình duyệt chỉ trả chữ tạm, hoặc trả kết quả cuối rất muộn
  r.interimResults = true;
  r.continuous = false;
  r.maxAlternatives = 1;
  r.onresult = e => {
    let t = '', final = false;
    for (let i = 0; i < e.results.length; i++) { t += e.results[i][0].transcript; if (e.results[i].isFinal) final = true; }
    if (t) heard = t;
    if (final && !/iPhone|iPad|Macintosh/.test(navigator.userAgent)) finish(heard);
  };
  r.onerror = e => {
    lastListenError = e.error || 'error';
    if (/not-allowed|service-not-allowed|audio-capture/.test(e.error) && !heard) finish('', 'not-allowed');
    else finish(heard);
  };
  // Đợi một chút sau khi dừng: có máy trả kết quả cuối ngay sau sự kiện kết thúc
  r.onend = () => setTimeout(() => finish(heard), 600);
  try { r.start(); } catch (err) { lastListenError = 'start'; finish(''); }
});

export const stopListening = () => { try { rec && rec.abort(); } catch { } };
// Người học bấm "đọc xong": dừng thu âm nhưng vẫn lấy kết quả đã nghe được
export const endListening = () => { try { rec && rec.stop(); } catch { } };

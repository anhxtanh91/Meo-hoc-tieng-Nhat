// Đọc tiếng Nhật bằng giọng có sẵn của máy (Web Speech API).
// Bản sau sẽ thay bằng file mp3 tạo sẵn để giọng đồng đều trên mọi máy.
let voice = null;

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

export const canSpeak = () => !!A || 'speechSynthesis' in window;
export const hasJapaneseVoice = () => A ? A.hasTts() : !!(voice || pickVoice());

export const speak = (text, { rate = 0.85, pitch = 1 } = {}) => new Promise(resolve => {
  if (A) {
    window.__meoSpeakDone = resolve;
    A.speak(text.replace(/[＿_]+/g, ' '), rate, pitch);
    setTimeout(resolve, 1500 + text.length * 260);
    return;
  }
  if (!canSpeak()) return resolve();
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
  for (const [who, text] of lines) {
    await speak(text, { pitch: who === 'A' ? 1.15 : 0.85 });
    await new Promise(r => setTimeout(r, 350));
  }
};

export const stopSpeaking = () => { if (A) A.stop(); else if (canSpeak()) speechSynthesis.cancel(); };

// Nhận diện giọng nói (chỉ có trên một số trình duyệt, ví dụ Chrome)
export const canListen = () => A ? A.canListen() : !!(window.SpeechRecognition || window.webkitSpeechRecognition);

export const listenOnce = () => new Promise((resolve, reject) => {
  if (A) { window.__meoListenResult = resolve; A.listen(); return; }
  const R = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!R) return reject(new Error('unsupported'));
  const r = new R();
  r.lang = 'ja-JP';
  r.interimResults = false;
  r.maxAlternatives = 1;
  r.onresult = e => resolve(e.results[0][0].transcript);
  r.onerror = e => reject(e.error);
  r.onend = () => resolve('');
  r.start();
});

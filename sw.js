// Lưu sẵn app để học được khi mất mạng.
// Đổi APP_VERSION trong js/version.js mỗi lần cập nhật để máy người dùng tải bản mới.
importScripts('js/version.js');
const VERSION = 'meo-hoc-' + self.APP_VERSION;
// File giọng đọc mp3 không đổi theo phiên bản app nên lưu riêng, giữ qua các lần cập nhật
const AUDIO = 'meo-audio';
const FILES = [
  './', 'index.html', 'manifest.json', 'css/style.css',
  'js/app.js', 'js/store.js', 'js/backend.js', 'js/config.js', 'js/exercises.js',
  'js/speech.js', 'js/audiokey.js', 'js/celebrate.js', 'js/saycheck.js', 'js/cat.js', 'js/util.js', 'js/dict.js', 'js/version.js', 'js/breeds.js',
  'data/kana.js', 'data/lessons.js', 'data/n5-2.js', 'data/n5-3.js', 'data/n5-4.js', 'data/n5-5.js', 'data/n4-6.js', 'data/n4-7.js', 'data/n4-8.js', 'data/n4-9.js', 'data/n4-10.js', 'data/n3-11.js', 'data/n3-12.js', 'data/n3-13.js',
  'data/n3-14.js', 'data/n3-15.js', 'data/n3-16.js', 'data/n3-17.js', 'data/n3-18.js', 'data/n2-19.js', 'data/n2-20.js', 'data/n2-21.js', 'data/n2-22.js', 'data/n2-23.js', 'data/n2-24.js', 'data/n2-25.js', 'data/n2-26.js', 'data/n2-27.js', 'data/n2-28.js', 'data/n1-29.js', 'data/n1-30.js', 'data/n1-31.js', 'data/n1-32.js', 'data/n1-33.js', 'data/n1-34.js', 'data/n1-35.js', 'data/n1-36.js', 'data/strokes.js', 'js/stroke.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== AUDIO).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // Không lưu dữ liệu tài khoản của Supabase
  if (url.hostname.endsWith('supabase.co')) return;
  // Giọng đọc: dùng bản đã lưu nếu có (tên file là mã băm của câu nên không bao giờ đổi nội dung)
  if (url.origin === location.origin && /\/audio\/[^/]+\.mp3$/.test(url.pathname)) {
    e.respondWith(caches.open(AUDIO).then(async c => {
      let hit = await c.match(url.href);
      if (!hit) {
        try {
          const r = await fetch(url.href);
          if (r.status !== 200) return r;
          await c.put(url.href, r.clone());
          hit = r;
        } catch { return fetch(e.request); }
      }
      return ranged(hit, e.request.headers.get('range'));
    }));
    return;
  }
  // File của app: lấy bản mới khi có mạng, mất mạng thì dùng bản đã lưu
  if (url.origin === location.origin) {
    e.respondWith(fetch(e.request, { cache: 'no-cache' })
      .then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
    return;
  }
  // Phông chữ và thư viện từ CDN: dùng bản đã lưu nếu có
  if (/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net/.test(url.hostname)) {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r;
    })));
  }
});

// Safari phát âm thanh bằng yêu cầu Range: cắt đúng đoạn được hỏi từ file đã lưu
async function ranged(res, range) {
  const m = range && /bytes=(\d*)-(\d*)/.exec(range);
  if (!m) return res;
  const buf = await res.arrayBuffer();
  const start = m[1] ? +m[1] : 0, end = m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(start, end + 1), { status: 206, headers: {
    'Content-Type': 'audio/mpeg', 'Content-Length': String(end - start + 1),
    'Content-Range': `bytes ${start}-${end}/${buf.byteLength}`, 'Accept-Ranges': 'bytes' } });
}

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(list => list[0] ? list[0].focus() : self.clients.openWindow('./')));
});

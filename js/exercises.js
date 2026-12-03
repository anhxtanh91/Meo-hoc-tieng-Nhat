// Tạo câu hỏi từ dữ liệu bài học.
// Mỗi câu hỏi là một object thuần (lưu được vào hàng ôn tập):
//   choice: { kind, prompt, jp, sub, audio, lines, options, answer, optJp, key }
//   match:  { kind, pairs: [[jp, vi], ...] }
//   order:  { kind, tokens, answer, vi, key }
//   speak:  { kind, jp, vi }
//   learn:  { kind, html }  thẻ học, không tính điểm
import { kanaLessons } from '../data/kana.js';
import { lessons } from '../data/lessons.js';
import { esc, shuffle, sample, options } from './util.js';

export const findLesson = id => kanaLessons.find(l => l.id === id) || lessons.find(l => String(l.id) === String(id));
export const isKana = id => /^[HK]\d$/.test(id);

const spk = text => `<button class="spk" data-say="${esc(text)}" aria-label="Nghe">🔊</button>`;
const vocabLabel = v => v.k ? `${v.k}<small>${v.jp}</small>` : v.jp;

// ---------- Chặng 0: chữ cái ----------
const kanaQuestions = (l, n) => {
  const chars = l.chars;
  const romas = chars.map(c => c[1]);
  const kanas = chars.map(c => c[0]);
  const qs = [];
  for (const [k, r] of chars) {
    qs.push({ kind: 'choice', prompt: k, jp: true, big: true, sub: 'Chữ này đọc là gì?', options: options(romas, r), answer: r, key: `kana:${k}` });
  }
  for (const [k, r] of sample(chars, Math.ceil(chars.length / 2))) {
    qs.push({ kind: 'choice', prompt: r, sub: 'Chọn chữ đúng', options: options(kanas, k), answer: k, optJp: true, key: `kana:${k}` });
    qs.push({ kind: 'choice', prompt: 'Nghe và chọn chữ', audio: k, autoplay: true, options: options(kanas, k), answer: k, optJp: true, key: `kana:${k}` });
  }
  return sample(qs, n);
};

const kanaParts = l => ({
  learn: () => [
    { kind: 'learn', html: `<h3>${esc(l.title)}: ${esc(l.sub)}</h3><p>Bấm vào từng chữ để nghe. Đọc to theo rồi bấm Tiếp.</p>
      <div class="kana-grid">${l.chars.map(([k, r]) => `<button class="kana-cell" data-say="${k}"><b>${k}</b><span>${r}</span></button>`).join('')}</div>` },
    ...kanaQuestions(l, 20),
  ],
  words: () => {
    const vi = l.words.map(w => w[1]);
    const jps = l.words.map(w => w[0]);
    return [
      { kind: 'learn', html: `<h3>Đọc từ bằng chữ vừa học</h3><ul class="vlist">${l.words.map(([w, m]) => `<li>${spk(w)}<span class="jp">${w}</span><span>${esc(m)}</span></li>`).join('')}</ul>` },
      ...shuffle(l.words.flatMap(([w, m]) => [
        { kind: 'choice', prompt: w, jp: true, sub: 'Từ này nghĩa là gì?', audio: w, options: options(vi, m), answer: m, key: `kw:${w}` },
        { kind: 'choice', prompt: 'Nghe và chọn từ', audio: w, autoplay: true, options: options(jps, w), answer: w, optJp: true, key: `kw:${w}` },
      ])),
      { kind: 'match', pairs: sample(l.words, 4) },
    ];
  },
  test: () => [...kanaQuestions(l, 12), ...sample(l.words, 3).map(([w, m]) => ({ kind: 'choice', prompt: w, jp: true, sub: 'Từ này nghĩa là gì?', options: options(l.words.map(x => x[1]), m), answer: m }))],
});

// ---------- Bài 1–50 ----------
const allVocab = () => lessons.flatMap(l => l.vocab);

const vocabQs = (l, nMeaning = 8, nReverse = 4, nListen = 4) => {
  const vi = allVocab().map(v => v.vi);
  const jp = l.vocab.map(v => v.jp);
  return [
    ...sample(l.vocab, nMeaning).map(v => ({ kind: 'choice', prompt: v.k ? `${v.k}` : v.jp, ruby: v.k ? v.jp : '', jp: true, sub: 'Nghĩa là gì?', audio: v.jp, options: options(vi, v.vi), answer: v.vi, key: `v:${v.jp}` })),
    ...sample(l.vocab, nReverse).map(v => ({ kind: 'choice', prompt: v.vi, sub: 'Chọn từ tiếng Nhật', options: options(jp, v.jp), answer: v.jp, optJp: true, key: `v:${v.jp}` })),
    ...sample(l.vocab, nListen).map(v => ({ kind: 'choice', prompt: 'Nghe và chọn từ', audio: v.jp, autoplay: true, options: options(jp, v.jp), answer: v.jp, optJp: true, key: `v:${v.jp}` })),
  ];
};

const kanjiQs = l => {
  const words = l.kanji.flatMap(k => k.words);
  const readings = words.map(w => w[1]);
  const writings = words.map(w => w[0]);
  const meanings = l.kanji.map(k => k.vi);
  return [
    ...l.kanji.map(k => ({ kind: 'choice', prompt: k.k, jp: true, big: true, sub: 'Chữ Hán này nghĩa là gì?', options: options(meanings, k.vi), answer: k.vi, key: `k:${k.k}` })),
    ...sample(words, 6).map(([w, r, m]) => ({ kind: 'choice', prompt: w, jp: true, sub: `Cách đọc đúng (${m})`, options: options(readings, r), answer: r, optJp: true, after: r, key: `kw:${w}` })),
    ...sample(words, 4).map(([w, r, m]) => ({ kind: 'choice', prompt: r, jp: true, sub: `Viết bằng chữ Hán (${m})`, options: options(writings, w), answer: w, optJp: true, key: `kw:${w}` })),
  ];
};

const drillQ = d => {
  if (d.t === 'fill') return { kind: 'choice', prompt: d.q, jp: true, sub: d.vi, options: shuffle(d.o), answer: d.a, optJp: true, key: `g:${d.q}` };
  if (d.t === 'order') return { kind: 'order', tokens: shuffle(d.a), answer: d.a.join(''), vi: d.vi, key: `g:${d.a.join('')}` };
  return { kind: 'choice', prompt: d.q, jp: true, sub: 'Câu này nghĩa là gì?', audio: d.q, options: shuffle(d.o), answer: d.a, key: `g:${d.q}` };
};

const listenQ = d => ({ kind: 'choice', prompt: d.q, sub: 'Nghe hội thoại rồi trả lời', lines: d.lines, autoplay: true, options: shuffle(d.o), answer: d.o[d.a], transcript: d.lines.map(x => `${x[0]}: ${x[1]}`).join('\n'), key: `l:${d.lines[0][1]}` });

const sentenceListenQs = (l, n) => {
  const ex = l.grammar.flatMap(g => g.ex);
  const vis = ex.map(e => e[1]);
  return sample(ex, n).map(([jp, vi]) => ({ kind: 'choice', prompt: 'Nghe câu và chọn nghĩa', audio: jp, autoplay: true, options: options(vis, vi), answer: vi, transcript: jp, key: `s:${jp}` }));
};

const readingQs = l => l.reading.qs.map(q => ({ kind: 'choice', prompt: q.q, passage: l.reading.text, sub: 'Đọc đoạn văn rồi trả lời', options: shuffle(q.o), answer: q.o[q.a], key: `r:${l.id}:${q.q}` }));

const lessonParts = l => ({
  vocab: () => [
    { kind: 'learn', html: `<h3>Từ mới ${esc(l.title.split(':')[0])}</h3><p>Bấm loa để nghe. Đọc to từng từ.</p>
      <ul class="vlist">${l.vocab.map(v => `<li>${spk(v.jp)}<span class="jp">${vocabLabel(v)}</span><span>${esc(v.vi)}</span></li>`).join('')}</ul>` },
    ...shuffle(vocabQs(l)),
    { kind: 'match', pairs: sample(l.vocab, 4).map(v => [v.jp, v.vi]) },
    { kind: 'match', pairs: sample(l.vocab, 4).map(v => [v.jp, v.vi]) },
  ],
  kanji: () => [
    ...l.kanji.map(k => ({ kind: 'learn', html: `<div class="kanji-card"><div class="kanji-big jp">${k.k}</div>
      <p><b>Nghĩa:</b> ${esc(k.vi)}</p><p><b>Âm On:</b> <span class="jp">${k.on || '—'}</span> · <b>Âm Kun:</b> <span class="jp">${k.kun || '—'}</span></p>
      <ul class="vlist">${k.words.map(([w, r, m]) => `<li>${spk(r)}<span class="jp">${w}<small>${r}</small></span><span>${esc(m)}</span></li>`).join('')}</ul></div>` })),
    ...shuffle(kanjiQs(l)),
  ],
  grammar: () => [
    ...l.grammar.map(g => ({ kind: 'learn', html: `<h3 class="jp">${esc(g.p)}</h3><p>${esc(g.vi)}</p>
      <ul class="exlist">${g.ex.map(([jp, vi]) => `<li>${spk(jp)}<div><div class="jp">${esc(jp)}</div><div class="muted">${esc(vi)}</div></div></li>`).join('')}</ul>` })),
    ...shuffle(l.drills.map(drillQ)),
  ],
  listening: () => [
    { kind: 'learn', html: '<h3>Luyện nghe</h3><p>Mỗi câu sẽ tự phát âm thanh. Bấm loa để nghe lại. Cố gắng không xem lời thoại trước khi trả lời.</p>' },
    ...l.listening.map(listenQ),
    ...sentenceListenQs(l, 5),
  ],
  reading: () => [
    { kind: 'learn', html: `<h3>Đọc hiểu</h3><div class="passage jp">${esc(l.reading.text)} ${spk(l.reading.text)}</div>
      <details><summary>Xem bản dịch</summary><p>${esc(l.reading.vi)}</p></details>` },
    ...readingQs(l),
  ],
  speaking: () => [
    { kind: 'learn', html: '<h3>Luyện nói</h3><p>Nghe câu mẫu, đọc to theo. Nếu máy hỗ trợ, bấm micro để máy nghe bạn đọc.</p>' },
    ...l.speaking.map(([jp, vi]) => ({ kind: 'speak', jp, vi })),
  ],
  test: () => lessonTest(l),
});

export const lessonTest = l => [
  ...vocabQs(l, 3, 2, 1),
  ...sample(kanjiQs(l), 4),
  ...sample(l.drills.map(drillQ), 5),
  ...sample(l.listening, 2).map(listenQ),
  ...readingQs(l),
];

export const PARTS = {
  kana: [
    { id: 'learn', name: 'Học chữ', icon: 'あ' },
    { id: 'words', name: 'Đọc từ', icon: '📖' },
  ],
  lesson: [
    { id: 'vocab', name: 'Từ vựng', icon: '🗂️' },
    { id: 'kanji', name: 'Kanji', icon: '漢' },
    { id: 'grammar', name: 'Ngữ pháp', icon: '🧩' },
    { id: 'listening', name: 'Nghe', icon: '🎧' },
    { id: 'reading', name: 'Đọc hiểu', icon: '📖' },
    { id: 'speaking', name: 'Hội thoại và nói', icon: '🗣️' },
  ],
};

export const PASS = { kanaTest: 80, lessonTest: 80, stageTest: 70 };
export const TEST_TIME = { lesson: 10 * 60, stage: 25 * 60, kana: 6 * 60 };

export const buildSession = (lessonId, part) => {
  if (lessonId === 'S0') return { questions: stageTest(0), test: true, time: TEST_TIME.stage, pass: PASS.stageTest };
  if (lessonId === 'S1') return { questions: stageTest(1), test: true, time: TEST_TIME.stage, pass: PASS.stageTest };
  const l = findLesson(lessonId);
  const gen = isKana(lessonId) ? kanaParts(l) : lessonParts(l);
  const questions = gen[part]();
  const test = part === 'test';
  return { questions, test, time: test ? (isKana(lessonId) ? TEST_TIME.kana : TEST_TIME.lesson) : 0, pass: test ? (isKana(lessonId) ? PASS.kanaTest : PASS.lessonTest) : 0 };
};

export const stageTest = stage => {
  if (stage === 0) {
    const all = kanaLessons.flatMap(l => kanaQuestions(l, 3));
    const words = kanaLessons.flatMap(l => l.words.map(([w, m]) => ({ kind: 'choice', prompt: w, jp: true, sub: 'Từ này nghĩa là gì?', options: options(kanaLessons.flatMap(x => x.words.map(y => y[1])), m), answer: m })));
    return [...sample(all, 22), ...sample(words, 8)];
  }
  const ls = lessons.filter(l => l.stage === stage);
  return shuffle(ls.flatMap(l => [
    ...vocabQs(l, 2, 1, 1),
    ...sample(kanjiQs(l), 1),
    ...sample(l.drills.map(drillQ), 2),
    ...sample(l.listening, 1).map(listenQ),
    ...sample(readingQs(l), 1),
  ])).slice(0, 40);
};

// Câu hỏi ôn tập: lấy lại câu đã sai, xáo phương án
export const reviewQuestion = q => q.kind === 'order' ? { ...q, tokens: shuffle(q.tokens) } : { ...q, options: shuffle(q.options) };

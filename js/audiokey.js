// Tên file âm thanh tạo sẵn: băm văn bản đã chuẩn hóa.
// Dùng chung cho app (js/speech.js) và công cụ tạo âm thanh (tools/voice/texts.mjs).
export const normSay = t => String(t).replace(/[＿_]+/g, ' ').replace(/\s+/g, ' ').trim();

// cyrb53: băm 53 bit, đủ để không trùng với vài chục nghìn câu
const cyrb53 = (str, seed = 0) => {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
};

// who: 'A' giọng chính (nữ), 'B' giọng thứ hai cho người nói B trong hội thoại
export const audioKey = (text, who = 'A') => cyrb53(who + '|' + normSay(text)).toString(36);

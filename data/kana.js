// Bảng chữ cái: mỗi hàng là [kana, romaji]
const H = {
  a: [['あ','a'],['い','i'],['う','u'],['え','e'],['お','o']],
  ka: [['か','ka'],['き','ki'],['く','ku'],['け','ke'],['こ','ko']],
  sa: [['さ','sa'],['し','shi'],['す','su'],['せ','se'],['そ','so']],
  ta: [['た','ta'],['ち','chi'],['つ','tsu'],['て','te'],['と','to']],
  na: [['な','na'],['に','ni'],['ぬ','nu'],['ね','ne'],['の','no']],
  ha: [['は','ha'],['ひ','hi'],['ふ','fu'],['へ','he'],['ほ','ho']],
  ma: [['ま','ma'],['み','mi'],['む','mu'],['め','me'],['も','mo']],
  ya: [['や','ya'],['ゆ','yu'],['よ','yo']],
  ra: [['ら','ra'],['り','ri'],['る','ru'],['れ','re'],['ろ','ro']],
  wa: [['わ','wa'],['を','wo'],['ん','n']],
  ga: [['が','ga'],['ぎ','gi'],['ぐ','gu'],['げ','ge'],['ご','go']],
  za: [['ざ','za'],['じ','ji'],['ず','zu'],['ぜ','ze'],['ぞ','zo']],
  da: [['だ','da'],['ぢ','ji'],['づ','zu'],['で','de'],['ど','do']],
  ba: [['ば','ba'],['び','bi'],['ぶ','bu'],['べ','be'],['ぼ','bo']],
  pa: [['ぱ','pa'],['ぴ','pi'],['ぷ','pu'],['ぺ','pe'],['ぽ','po']],
  yoon: [['きゃ','kya'],['きゅ','kyu'],['きょ','kyo'],['しゃ','sha'],['しゅ','shu'],['しょ','sho'],['ちゃ','cha'],['ちゅ','chu'],['ちょ','cho'],['にゃ','nya'],['ひゃ','hya'],['みゃ','mya'],['りゃ','rya'],['ぎゃ','gya'],['じゃ','ja'],['じゅ','ju'],['じょ','jo'],['びゃ','bya'],['ぴゃ','pya']],
};

// Chuyển hiragana sang katakana (chênh 0x60 trong Unicode)
const toKata = s => [...s].map(c => {
  const n = c.charCodeAt(0);
  return n >= 0x3041 && n <= 0x3096 ? String.fromCharCode(n + 0x60) : c;
}).join('');
const kataRows = rows => rows.map(([k, r]) => [toKata(k), r]);

const hiraGroups = [
  { id: 'H1', title: 'Hiragana 1', sub: 'あ か さ', rows: [H.a, H.ka, H.sa] },
  { id: 'H2', title: 'Hiragana 2', sub: 'た な は', rows: [H.ta, H.na, H.ha] },
  { id: 'H3', title: 'Hiragana 3', sub: 'ま や ら わ', rows: [H.ma, H.ya, H.ra, H.wa] },
  { id: 'H4', title: 'Hiragana 4', sub: 'Âm đục và âm ghép', rows: [H.ga, H.za, H.da, H.ba, H.pa, H.yoon] },
];
const kataGroups = hiraGroups.map(g => ({
  id: g.id.replace('H', 'K'),
  title: g.title.replace('Hiragana', 'Katakana'),
  sub: toKata(g.sub),
  rows: g.rows.map(kataRows),
}));

// Từ ví dụ để đọc thử sau mỗi nhóm (chỉ dùng chữ đã học)
const practiceWords = {
  H1: [['あおい','xanh'],['いえ','ngôi nhà'],['かさ','cái ô'],['すし','sushi'],['あさ','buổi sáng']],
  H2: [['ねこ','con mèo'],['いぬ','con chó'],['はな','hoa'],['ひと','người'],['くち','miệng']],
  H3: [['やま','núi'],['さくら','hoa anh đào'],['くるま','xe ô tô'],['りす','con sóc'],['ほん','sách']],
  H4: [['がくせい','sinh viên'],['でんわ','điện thoại'],['ぎんこう','ngân hàng'],['いしゃ','bác sĩ'],['じしょ','từ điển']],
  K1: [['ケーキ','bánh ngọt'],['アイス','kem'],['スキー','trượt tuyết'],['ココア','ca cao'],['キス','nụ hôn']],
  K2: [['テニス','quần vợt'],['ノート','vở'],['ハート','trái tim'],['タクシー','taxi'],['ネクタイ','cà vạt']],
  K3: [['カメラ','máy ảnh'],['ラーメン','mì ramen'],['メモ','ghi chú'],['ワイン','rượu vang'],['ユーロ','đồng euro']],
  K4: [['ベトナム','Việt Nam'],['パン','bánh mì'],['ジュース','nước ép'],['シャツ','áo sơ mi'],['ゲーム','trò chơi']],
};

export const kanaLessons = [...hiraGroups, ...kataGroups].map(g => ({
  ...g,
  chars: g.rows.flat(),
  words: practiceWords[g.id],
}));

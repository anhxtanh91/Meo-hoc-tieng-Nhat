// Nội dung bài 1–5 (chặng 1, cấp N5).
// Bám trình tự điểm ngữ pháp của Minna no Nihongo; câu ví dụ, hội thoại, bài đọc đều tự soạn.
// vocab: jp = cách đọc kana, k = cách viết kanji (nếu có), vi = nghĩa
// drills: fill = điền vào chỗ trống, order = sắp xếp câu, tr = chọn nghĩa đúng

import { n5s2 } from './n5-2.js';
import { n5s3 } from './n5-3.js';
import { n5s4 } from './n5-4.js';
import { n5s5 } from './n5-5.js';
import { n4s6 } from './n4-6.js';
import { n4s7 } from './n4-7.js';
import { n4s8 } from './n4-8.js';
import { n4s9 } from './n4-9.js';
import { n4s10 } from './n4-10.js';
import { n3s11 } from './n3-11.js';
import { n3s12 } from './n3-12.js';
import { n3s13 } from './n3-13.js';
import { n3s14 } from './n3-14.js';
import { n3s15 } from './n3-15.js';
import { n3s16 } from './n3-16.js';
import { n3s17 } from './n3-17.js';
import { n3s18 } from './n3-18.js';
import { n2s19 } from './n2-19.js';
import { n2s20 } from './n2-20.js';
import { n2s21 } from './n2-21.js';
import { n2s22 } from './n2-22.js';
import { n2s23 } from './n2-23.js';
import { n2s24 } from './n2-24.js';
import { n2s25 } from './n2-25.js';
import { n2s26 } from './n2-26.js';
import { n2s27 } from './n2-27.js';
import { n2s28 } from './n2-28.js';
import { n1s29 } from './n1-29.js';
import { n1s30 } from './n1-30.js';
import { n1s31 } from './n1-31.js';
import { n1s32 } from './n1-32.js';
import { n1s33 } from './n1-33.js';
import { n1s34 } from './n1-34.js';
import { n1s35 } from './n1-35.js';
import { n1s36 } from './n1-36.js';

const base = [
{
  id: 1, stage: 1, title: 'Bài 1: Giới thiệu bản thân', goal: 'Nói tên, nghề nghiệp, quốc tịch và tuổi',
  vocab: [
    { jp: 'わたし', k: '私', vi: 'tôi' },
    { jp: 'あなた', vi: 'bạn, anh, chị' },
    { jp: 'あのひと', k: 'あの人', vi: 'người kia' },
    { jp: 'せんせい', k: '先生', vi: 'thầy giáo, cô giáo' },
    { jp: 'がくせい', k: '学生', vi: 'học sinh, sinh viên' },
    { jp: 'かいしゃいん', k: '会社員', vi: 'nhân viên công ty' },
    { jp: 'ぎんこういん', k: '銀行員', vi: 'nhân viên ngân hàng' },
    { jp: 'いしゃ', k: '医者', vi: 'bác sĩ' },
    { jp: 'エンジニア', vi: 'kỹ sư' },
    { jp: 'だいがく', k: '大学', vi: 'trường đại học' },
    { jp: 'びょういん', k: '病院', vi: 'bệnh viện' },
    { jp: 'だれ', vi: 'ai' },
    { jp: 'なんさい', k: '何歳', vi: 'bao nhiêu tuổi' },
    { jp: 'はい', vi: 'vâng, có' },
    { jp: 'いいえ', vi: 'không' },
    { jp: 'にほんじん', k: '日本人', vi: 'người Nhật' },
    { jp: 'ベトナムじん', k: 'ベトナム人', vi: 'người Việt Nam' },
    { jp: 'はじめまして', vi: 'rất vui được gặp (lần đầu)' },
    { jp: 'どうぞよろしく', vi: 'mong được giúp đỡ' },
  ],
  kanji: [
    { k: '人', on: 'ジン・ニン', kun: 'ひと', vi: 'người', words: [['日本人', 'にほんじん', 'người Nhật'], ['人', 'ひと', 'người']] },
    { k: '日', on: 'ニチ・ニ', kun: 'ひ・か', vi: 'mặt trời, ngày', words: [['日本', 'にほん', 'Nhật Bản'], ['日', 'ひ', 'ngày']] },
    { k: '本', on: 'ホン', kun: 'もと', vi: 'gốc, sách', words: [['本', 'ほん', 'sách'], ['日本', 'にほん', 'Nhật Bản']] },
    { k: '学', on: 'ガク', kun: 'まなぶ', vi: 'học', words: [['大学', 'だいがく', 'đại học'], ['学生', 'がくせい', 'sinh viên']] },
    { k: '生', on: 'セイ', kun: 'いきる', vi: 'sống, sinh', words: [['学生', 'がくせい', 'sinh viên'], ['先生', 'せんせい', 'giáo viên']] },
    { k: '先', on: 'セン', kun: 'さき', vi: 'trước', words: [['先生', 'せんせい', 'giáo viên'], ['先', 'さき', 'phía trước']] },
  ],
  grammar: [
    { p: 'N1 は N2 です', vi: 'N1 là N2. は đọc là "wa", đánh dấu chủ đề. です đặt cuối câu cho lịch sự.',
      ex: [['わたしは がくせいです。', 'Tôi là sinh viên.'], ['ミンさんは エンジニアです。', 'Anh Minh là kỹ sư.']] },
    { p: 'N1 は N2 じゃ ありません', vi: 'N1 không phải là N2. Đây là dạng phủ định của です.',
      ex: [['わたしは せんせいじゃ ありません。', 'Tôi không phải là giáo viên.']] },
    { p: 'N1 は N2 ですか', vi: 'Thêm か vào cuối câu để thành câu hỏi. Trả lời bằng はい hoặc いいえ.',
      ex: [['あなたは いしゃですか。', 'Bạn là bác sĩ phải không?'], ['はい、いしゃです。', 'Vâng, tôi là bác sĩ.']] },
    { p: 'N も', vi: 'も nghĩa là "cũng", đứng thay cho は.',
      ex: [['ランさんも がくせいです。', 'Chị Lan cũng là sinh viên.']] },
    { p: 'N1 の N2', vi: 'の nối hai danh từ: N2 thuộc về N1.',
      ex: [['わたしは さくらだいがくの がくせいです。', 'Tôi là sinh viên trường đại học Sakura.']] },
  ],
  drills: [
    { t: 'fill', q: 'わたし＿＿ がくせいです。', a: 'は', o: ['は', 'も', 'の', 'か'], vi: 'Tôi là sinh viên.' },
    { t: 'fill', q: 'ランさん＿＿ がくせいです。', a: 'も', o: ['も', 'の', 'か', 'を'], vi: 'Chị Lan cũng là sinh viên.' },
    { t: 'fill', q: 'さくらだいがく＿＿ せんせいです。', a: 'の', o: ['の', 'は', 'か', 'も'], vi: 'Là giáo viên của trường Sakura.' },
    { t: 'fill', q: 'あなたは いしゃです＿＿。', a: 'か', o: ['か', 'の', 'は', 'も'], vi: 'Bạn là bác sĩ phải không?' },
    { t: 'order', a: ['わたしは', 'ベトナムじん', 'です'], vi: 'Tôi là người Việt Nam.' },
    { t: 'order', a: ['あのひとは', 'だれ', 'ですか'], vi: 'Người kia là ai?' },
    { t: 'order', a: ['わたしは', 'せんせい', 'じゃ', 'ありません'], vi: 'Tôi không phải là giáo viên.' },
    { t: 'tr', q: 'あのひとは だれですか。', a: 'Người kia là ai?', o: ['Người kia là ai?', 'Bạn là ai?', 'Người kia bao nhiêu tuổi?', 'Tôi là ai?'] },
    { t: 'tr', q: 'ミンさんは なんさいですか。', a: 'Anh Minh bao nhiêu tuổi?', o: ['Anh Minh bao nhiêu tuổi?', 'Anh Minh là ai?', 'Anh Minh làm nghề gì?', 'Anh Minh là người nước nào?'] },
  ],
  listening: [
    { lines: [['A', 'はじめまして。わたしは たなかです。'], ['B', 'はじめまして。ミンです。ベトナムじんです。'], ['A', 'どうぞ よろしく。']],
      q: 'Anh Minh là người nước nào?', o: ['Việt Nam', 'Nhật Bản', 'Trung Quốc', 'Hàn Quốc'], a: 0 },
    { lines: [['A', 'あのひとは だれですか。'], ['B', 'やまださんです。せんせいです。']],
      q: 'Anh Yamada làm nghề gì?', o: ['Giáo viên', 'Bác sĩ', 'Sinh viên', 'Kỹ sư'], a: 0 },
    { lines: [['A', 'ランさんは がくせいですか。'], ['B', 'いいえ、がくせいじゃ ありません。いしゃです。']],
      q: 'Chị Lan làm nghề gì?', o: ['Bác sĩ', 'Sinh viên', 'Giáo viên', 'Nhân viên ngân hàng'], a: 0 },
  ],
  reading: {
    text: 'はじめまして。わたしは グエン・ミンです。ベトナムじんです。にじゅうさいです。さくらだいがくの がくせいです。どうぞ よろしく。',
    vi: 'Rất vui được gặp. Tôi là Nguyễn Minh. Tôi là người Việt Nam. Tôi 20 tuổi. Tôi là sinh viên trường đại học Sakura. Mong được giúp đỡ.',
    qs: [
      { q: 'Minh bao nhiêu tuổi?', o: ['20 tuổi', '12 tuổi', '22 tuổi', '30 tuổi'], a: 0 },
      { q: 'Minh là gì?', o: ['Sinh viên', 'Giáo viên', 'Bác sĩ', 'Kỹ sư'], a: 0 },
      { q: 'Minh học ở đâu?', o: ['Đại học Sakura', 'Bệnh viện', 'Ngân hàng', 'Không nói'], a: 0 },
    ],
  },
  speaking: [
    ['はじめまして。', 'Rất vui được gặp.'],
    ['わたしは ベトナムじんです。', 'Tôi là người Việt Nam.'],
    ['わたしは がくせいじゃ ありません。', 'Tôi không phải là sinh viên.'],
    ['どうぞ よろしく おねがいします。', 'Rất mong được giúp đỡ.'],
  ],
},
{
  id: 2, stage: 1, title: 'Bài 2: Đồ vật quanh ta', goal: 'Hỏi và nói đây là cái gì, của ai',
  vocab: [
    { jp: 'これ', vi: 'cái này (gần người nói)' },
    { jp: 'それ', vi: 'cái đó (gần người nghe)' },
    { jp: 'あれ', vi: 'cái kia (xa cả hai)' },
    { jp: 'この', vi: '... này' },
    { jp: 'その', vi: '... đó' },
    { jp: 'あの', vi: '... kia' },
    { jp: 'ほん', k: '本', vi: 'sách' },
    { jp: 'じしょ', k: '辞書', vi: 'từ điển' },
    { jp: 'ざっし', k: '雑誌', vi: 'tạp chí' },
    { jp: 'しんぶん', k: '新聞', vi: 'báo' },
    { jp: 'ノート', vi: 'vở' },
    { jp: 'てちょう', k: '手帳', vi: 'sổ tay' },
    { jp: 'めいし', k: '名刺', vi: 'danh thiếp' },
    { jp: 'かぎ', vi: 'chìa khóa' },
    { jp: 'とけい', k: '時計', vi: 'đồng hồ' },
    { jp: 'かさ', k: '傘', vi: 'cái ô' },
    { jp: 'かばん', vi: 'cặp, túi xách' },
    { jp: 'くるま', k: '車', vi: 'xe ô tô' },
    { jp: 'なん', k: '何', vi: 'cái gì' },
    { jp: 'そうです', vi: 'đúng vậy' },
  ],
  kanji: [
    { k: '何', on: 'カ', kun: 'なに・なん', vi: 'cái gì', words: [['何', 'なん', 'cái gì'], ['何歳', 'なんさい', 'mấy tuổi']] },
    { k: '車', on: 'シャ', kun: 'くるま', vi: 'xe', words: [['車', 'くるま', 'xe ô tô'], ['電車', 'でんしゃ', 'tàu điện']] },
    { k: '語', on: 'ゴ', kun: 'かたる', vi: 'ngôn ngữ', words: [['日本語', 'にほんご', 'tiếng Nhật'], ['英語', 'えいご', 'tiếng Anh']] },
    { k: '新', on: 'シン', kun: 'あたらしい', vi: 'mới', words: [['新聞', 'しんぶん', 'báo'], ['新しい', 'あたらしい', 'mới']] },
  ],
  grammar: [
    { p: 'これ / それ / あれ は N です', vi: 'これ: vật gần người nói. それ: vật gần người nghe. あれ: vật xa cả hai.',
      ex: [['これは じしょです。', 'Đây là từ điển.'], ['あれは わたしの くるまです。', 'Kia là xe của tôi.']] },
    { p: 'この / その / あの N', vi: 'Đứng ngay trước danh từ để chỉ rõ vật nào.',
      ex: [['この ほんは わたしのです。', 'Quyển sách này là của tôi.']] },
    { p: 'そうです / そうじゃ ありません', vi: 'Trả lời câu hỏi "có phải là ... không": đúng vậy, không phải vậy.',
      ex: [['それは かさですか。', 'Đó là cái ô phải không?'], ['はい、そうです。', 'Vâng, đúng vậy.']] },
    { p: 'N1 の N2 (chủ sở hữu, nội dung)', vi: 'わたしの: của tôi. にほんごの ほん: sách tiếng Nhật. Có thể bỏ N2: わたしのです.',
      ex: [['これは にほんごの ほんです。', 'Đây là sách tiếng Nhật.'], ['この かぎは だれのですか。', 'Chìa khóa này là của ai?']] },
  ],
  drills: [
    { t: 'fill', q: '＿＿は なんですか。それは とけいです。', a: 'これ', o: ['これ', 'この', 'あの', 'だれ'], vi: 'Cái này là gì? Đó là đồng hồ.' },
    { t: 'fill', q: '＿＿ かばんは わたしのです。', a: 'この', o: ['この', 'これ', 'それ', 'あれ'], vi: 'Cái túi này là của tôi.' },
    { t: 'fill', q: 'これは にほんご＿＿ ざっしです。', a: 'の', o: ['の', 'は', 'も', 'か'], vi: 'Đây là tạp chí tiếng Nhật.' },
    { t: 'fill', q: 'その かさは だれ＿＿ですか。', a: 'の', o: ['の', 'は', 'も', 'を'], vi: 'Cái ô đó là của ai?' },
    { t: 'order', a: ['それは', 'わたしの', 'かぎです'], vi: 'Đó là chìa khóa của tôi.' },
    { t: 'order', a: ['この', 'くるまは', 'だれの', 'ですか'], vi: 'Xe ô tô này là của ai?' },
    { t: 'order', a: ['あれは', 'しんぶん', 'ですか'], vi: 'Kia là tờ báo phải không?' },
    { t: 'tr', q: 'それは なんの ほんですか。', a: 'Đó là sách về cái gì?', o: ['Đó là sách về cái gì?', 'Đó là sách của ai?', 'Sách đó ở đâu?', 'Đây là sách gì?'] },
    { t: 'tr', q: 'いいえ、そうじゃ ありません。', a: 'Không, không phải vậy.', o: ['Không, không phải vậy.', 'Vâng, đúng vậy.', 'Không, tôi không biết.', 'Vâng, cảm ơn.'] },
  ],
  listening: [
    { lines: [['A', 'それは なんですか。'], ['B', 'これですか。めいしです。']],
      q: 'Vật đó là gì?', o: ['Danh thiếp', 'Sổ tay', 'Từ điển', 'Chìa khóa'], a: 0 },
    { lines: [['A', 'この かさは ランさんのですか。'], ['B', 'いいえ、ちがいます。ミンさんのです。']],
      q: 'Cái ô là của ai?', o: ['Anh Minh', 'Chị Lan', 'Thầy giáo', 'Không biết'], a: 0 },
    { lines: [['A', 'あれは なんの ざっしですか。'], ['B', 'くるまの ざっしです。']],
      q: 'Tạp chí về cái gì?', o: ['Xe ô tô', 'Máy tính', 'Đồng hồ', 'Tiếng Nhật'], a: 0 },
  ],
  reading: {
    text: 'これは わたしの かばんです。これは わたしの ノートです。その ほんは にほんごの ほんです。あの くるまは わたしのじゃ ありません。せんせいのです。',
    vi: 'Đây là túi của tôi. Đây là vở của tôi. Quyển sách đó là sách tiếng Nhật. Chiếc xe kia không phải của tôi. Đó là của thầy giáo.',
    qs: [
      { q: 'Sách trong túi là sách gì?', o: ['Sách tiếng Nhật', 'Sách tiếng Anh', 'Sách về xe', 'Từ điển'], a: 0 },
      { q: 'Chiếc xe kia của ai?', o: ['Thầy giáo', 'Người viết', 'Chị Lan', 'Không nói'], a: 0 },
      { q: 'Quyển vở là của ai?', o: ['Người viết', 'Thầy giáo', 'Chị Lan', 'Không nói'], a: 0 },
    ],
  },
  speaking: [
    ['これは なんですか。', 'Đây là cái gì?'],
    ['それは わたしの かぎです。', 'Đó là chìa khóa của tôi.'],
    ['この ほんは だれのですか。', 'Quyển sách này là của ai?'],
    ['はい、そうです。', 'Vâng, đúng vậy.'],
  ],
},
{
  id: 3, stage: 1, title: 'Bài 3: Ở đâu, bao nhiêu tiền', goal: 'Hỏi địa điểm và giá cả',
  vocab: [
    { jp: 'ここ', vi: 'chỗ này' },
    { jp: 'そこ', vi: 'chỗ đó' },
    { jp: 'あそこ', vi: 'chỗ kia' },
    { jp: 'どこ', vi: 'ở đâu' },
    { jp: 'こちら', vi: 'phía này (lịch sự)' },
    { jp: 'どちら', vi: 'phía nào, ở đâu (lịch sự)' },
    { jp: 'きょうしつ', k: '教室', vi: 'lớp học' },
    { jp: 'しょくどう', k: '食堂', vi: 'nhà ăn' },
    { jp: 'じむしょ', k: '事務所', vi: 'văn phòng' },
    { jp: 'うけつけ', k: '受付', vi: 'quầy lễ tân' },
    { jp: 'トイレ', vi: 'nhà vệ sinh' },
    { jp: 'エレベーター', vi: 'thang máy' },
    { jp: 'うりば', k: '売り場', vi: 'quầy bán hàng' },
    { jp: 'くに', k: '国', vi: 'đất nước' },
    { jp: 'かいしゃ', k: '会社', vi: 'công ty' },
    { jp: 'いくら', vi: 'bao nhiêu tiền' },
    { jp: 'えん', k: '円', vi: 'yên (tiền Nhật)' },
    { jp: 'ひゃく', k: '百', vi: 'một trăm' },
    { jp: 'せん', k: '千', vi: 'một nghìn' },
    { jp: 'まん', k: '万', vi: 'mười nghìn' },
    { jp: 'ちか', k: '地下', vi: 'tầng hầm' },
    { jp: '〜かい', k: '〜階', vi: 'tầng ...' },
    { jp: 'くつ', k: '靴', vi: 'giày' },
  ],
  kanji: [
    { k: '円', on: 'エン', kun: 'まるい', vi: 'yên, tròn', words: [['百円', 'ひゃくえん', '100 yên'], ['千円', 'せんえん', '1.000 yên']] },
    { k: '百', on: 'ヒャク', kun: '', vi: 'trăm', words: [['百', 'ひゃく', 'một trăm'], ['三百', 'さんびゃく', 'ba trăm']] },
    { k: '千', on: 'セン', kun: 'ち', vi: 'nghìn', words: [['千', 'せん', 'một nghìn'], ['三千', 'さんぜん', 'ba nghìn']] },
    { k: '万', on: 'マン', kun: '', vi: 'vạn (10.000)', words: [['一万', 'いちまん', 'mười nghìn'], ['万円', 'まんえん', '10.000 yên']] },
    { k: '国', on: 'コク', kun: 'くに', vi: 'đất nước', words: [['国', 'くに', 'đất nước'], ['中国', 'ちゅうごく', 'Trung Quốc']] },
  ],
  grammar: [
    { p: 'ここ / そこ / あそこ は N です', vi: 'Chỉ địa điểm theo khoảng cách, giống これ / それ / あれ.',
      ex: [['ここは きょうしつです。', 'Đây là lớp học.'], ['トイレは あそこです。', 'Nhà vệ sinh ở đằng kia.']] },
    { p: 'N は どこですか', vi: 'Hỏi N ở đâu. Lịch sự hơn dùng どちら.',
      ex: [['しょくどうは どこですか。', 'Nhà ăn ở đâu?'], ['うけつけは どちらですか。', 'Quầy lễ tân ở phía nào ạ?']] },
    { p: 'おくに / かいしゃ は どちらですか', vi: 'Hỏi lịch sự về đất nước, công ty của người nghe.',
      ex: [['おくには どちらですか。', 'Anh đến từ nước nào?'], ['ベトナムです。', 'Việt Nam.']] },
    { p: 'N は いくらですか', vi: 'Hỏi giá. Số đếm: ひゃく 100, せん 1.000, まん 10.000. Chú ý: さんびゃく 300, さんぜん 3.000.',
      ex: [['この とけいは いくらですか。', 'Cái đồng hồ này bao nhiêu tiền?'], ['さんぜんえんです。', '3.000 yên.']] },
  ],
  drills: [
    { t: 'fill', q: 'トイレは ＿＿ですか。', a: 'どこ', o: ['どこ', 'なん', 'だれ', 'いくら'], vi: 'Nhà vệ sinh ở đâu?' },
    { t: 'fill', q: 'この かさは ＿＿ですか。', a: 'いくら', o: ['いくら', 'どこ', 'だれ', 'なんさい'], vi: 'Cái ô này bao nhiêu tiền?' },
    { t: 'fill', q: '＿＿は しょくどうです。', a: 'ここ', o: ['ここ', 'この', 'これの', 'どこ'], vi: 'Đây là nhà ăn.' },
    { t: 'fill', q: '300 えん = ＿＿えん', a: 'さんびゃく', o: ['さんびゃく', 'さんひゃく', 'さんぴゃく', 'さんせん'], vi: '300 yên' },
    { t: 'order', a: ['エレベーターは', 'あそこ', 'です'], vi: 'Thang máy ở đằng kia.' },
    { t: 'order', a: ['おくには', 'どちら', 'ですか'], vi: 'Anh đến từ nước nào ạ?' },
    { t: 'order', a: ['この', 'くつは', 'いくら', 'ですか'], vi: 'Đôi giày này bao nhiêu tiền?' },
    { t: 'tr', q: 'ワインうりばは ちかです。', a: 'Quầy rượu vang ở tầng hầm.', o: ['Quầy rượu vang ở tầng hầm.', 'Rượu vang giá rẻ.', 'Quầy rượu vang ở tầng 1.', 'Ở đây không bán rượu vang.'] },
    { t: 'tr', q: 'かいしゃは どちらですか。', a: 'Anh làm ở công ty nào?', o: ['Anh làm ở công ty nào?', 'Công ty ở đâu?', 'Công ty bao nhiêu người?', 'Đây là công ty à?'] },
  ],
  listening: [
    { lines: [['A', 'すみません。トイレは どこですか。'], ['B', 'あそこです。エレベーターの まえです。']],
      q: 'Nhà vệ sinh ở đâu?', o: ['Đằng kia, trước thang máy', 'Ở đây', 'Tầng hầm', 'Trong lớp học'], a: 0 },
    { lines: [['A', 'この とけいは いくらですか。'], ['B', 'にまんさんぜんえんです。']],
      q: 'Đồng hồ giá bao nhiêu?', o: ['23.000 yên', '2.300 yên', '32.000 yên', '20.300 yên'], a: 0 },
    { lines: [['A', 'おくには どちらですか。'], ['B', 'ベトナムです。'], ['A', 'かいしゃは？'], ['B', 'さくらぎんこうです。']],
      q: 'Người này làm ở đâu?', o: ['Ngân hàng Sakura', 'Đại học Sakura', 'Bệnh viện', 'Công ty xe'], a: 0 },
  ],
  reading: {
    text: 'ここは さくらデパートです。いっかいは くつうりばです。にかいは かばんうりばです。ワインうりばは ちかです。この くつは はっせんえんです。',
    vi: 'Đây là cửa hàng bách hóa Sakura. Tầng 1 là quầy giày. Tầng 2 là quầy túi xách. Quầy rượu vang ở tầng hầm. Đôi giày này 8.000 yên.',
    qs: [
      { q: 'Quầy túi xách ở tầng mấy?', o: ['Tầng 2', 'Tầng 1', 'Tầng hầm', 'Tầng 3'], a: 0 },
      { q: 'Đôi giày giá bao nhiêu?', o: ['8.000 yên', '800 yên', '80.000 yên', '1.800 yên'], a: 0 },
      { q: 'Quầy rượu vang ở đâu?', o: ['Tầng hầm', 'Tầng 1', 'Tầng 2', 'Không có'], a: 0 },
    ],
  },
  speaking: [
    ['すみません。トイレは どこですか。', 'Xin lỗi, nhà vệ sinh ở đâu?'],
    ['これは いくらですか。', 'Cái này bao nhiêu tiền?'],
    ['おくには どちらですか。', 'Anh đến từ nước nào ạ?'],
    ['ベトナムから きました。', 'Tôi đến từ Việt Nam.'],
  ],
},
{
  id: 4, stage: 1, title: 'Bài 4: Thời gian và động từ', goal: 'Nói giờ, ngày và việc làm hằng ngày',
  vocab: [
    { jp: 'おきます', k: '起きます', vi: 'thức dậy' },
    { jp: 'ねます', k: '寝ます', vi: 'ngủ' },
    { jp: 'はたらきます', k: '働きます', vi: 'làm việc' },
    { jp: 'やすみます', k: '休みます', vi: 'nghỉ' },
    { jp: 'べんきょうします', k: '勉強します', vi: 'học' },
    { jp: 'おわります', k: '終わります', vi: 'kết thúc' },
    { jp: 'いま', k: '今', vi: 'bây giờ' },
    { jp: '〜じ', k: '〜時', vi: '... giờ' },
    { jp: '〜ふん', k: '〜分', vi: '... phút' },
    { jp: 'はん', k: '半', vi: 'rưỡi' },
    { jp: 'ごぜん', k: '午前', vi: 'buổi sáng (AM)' },
    { jp: 'ごご', k: '午後', vi: 'buổi chiều (PM)' },
    { jp: 'あさ', k: '朝', vi: 'buổi sáng' },
    { jp: 'ばん', k: '晩', vi: 'buổi tối' },
    { jp: 'きのう', vi: 'hôm qua' },
    { jp: 'きょう', vi: 'hôm nay' },
    { jp: 'あした', vi: 'ngày mai' },
    { jp: 'まいあさ', k: '毎朝', vi: 'mỗi sáng' },
    { jp: 'やすみ', k: '休み', vi: 'ngày nghỉ' },
    { jp: 'にちようび', k: '日曜日', vi: 'chủ nhật' },
  ],
  kanji: [
    { k: '時', on: 'ジ', kun: 'とき', vi: 'giờ, thời gian', words: [['時', 'じ', 'giờ'], ['時計', 'とけい', 'đồng hồ']] },
    { k: '分', on: 'フン・ブン', kun: 'わける', vi: 'phút, chia', words: [['五分', 'ごふん', '5 phút'], ['十分', 'じゅっぷん', '10 phút']] },
    { k: '半', on: 'ハン', kun: 'なかば', vi: 'một nửa', words: [['九時半', 'くじはん', '9 giờ rưỡi'], ['半分', 'はんぶん', 'một nửa']] },
    { k: '午', on: 'ゴ', kun: '', vi: 'giờ Ngọ, trưa', words: [['午前', 'ごぜん', 'buổi sáng'], ['午後', 'ごご', 'buổi chiều']] },
    { k: '前', on: 'ゼン', kun: 'まえ', vi: 'trước', words: [['午前', 'ごぜん', 'buổi sáng'], ['前', 'まえ', 'phía trước']] },
    { k: '後', on: 'ゴ', kun: 'あと・うしろ', vi: 'sau', words: [['午後', 'ごご', 'buổi chiều'], ['後ろ', 'うしろ', 'phía sau']] },
    { k: '今', on: 'コン', kun: 'いま', vi: 'bây giờ', words: [['今', 'いま', 'bây giờ'], ['今日', 'きょう', 'hôm nay']] },
  ],
  grammar: [
    { p: 'いま 〜じ 〜ふん です', vi: 'Nói giờ. Chú ý: よじ 4 giờ, しちじ 7 giờ, くじ 9 giờ; いっぷん, さんぷん, じゅっぷん.',
      ex: [['いま くじはんです。', 'Bây giờ là 9 giờ rưỡi.'], ['ごご よじ じゅっぷんです。', '4 giờ 10 phút chiều.']] },
    { p: 'V ます / ません / ました / ませんでした', vi: 'Động từ lịch sự: hiện tại khẳng định, phủ định, quá khứ khẳng định, quá khứ phủ định.',
      ex: [['まいあさ べんきょうします。', 'Mỗi sáng tôi học bài.'], ['きのう はたらきませんでした。', 'Hôm qua tôi không làm việc.']] },
    { p: 'thời điểm に V', vi: 'Thêm に sau giờ hoặc ngày cụ thể. Không thêm に sau きょう, あした, まいあさ.',
      ex: [['ろくじに おきます。', 'Tôi dậy lúc 6 giờ.'], ['にちようびに やすみます。', 'Tôi nghỉ vào chủ nhật.']] },
    { p: 'N1 から N2 まで', vi: 'Từ N1 đến N2 (thời gian hoặc địa điểm).',
      ex: [['くじから ごじまで はたらきます。', 'Tôi làm việc từ 9 giờ đến 5 giờ.']] },
  ],
  drills: [
    { t: 'fill', q: 'まいあさ ろくじ＿＿ おきます。', a: 'に', o: ['に', 'を', 'の', 'は'], vi: 'Mỗi sáng tôi dậy lúc 6 giờ.' },
    { t: 'fill', q: 'くじ＿＿ ごじまで はたらきます。', a: 'から', o: ['から', 'まで', 'に', 'の'], vi: 'Tôi làm việc từ 9 giờ đến 5 giờ.' },
    { t: 'fill', q: 'きのう べんきょう＿＿。', a: 'しました', o: ['しました', 'します', 'しません', 'です'], vi: 'Hôm qua tôi đã học bài.' },
    { t: 'fill', q: '4:00 = ＿＿', a: 'よじ', o: ['よじ', 'よんじ', 'しじ', 'よっじ'], vi: '4 giờ' },
    { t: 'order', a: ['いま', 'しちじ', 'はん', 'です'], vi: 'Bây giờ là 7 giờ rưỡi.' },
    { t: 'order', a: ['あした', 'はたらきません'], vi: 'Ngày mai tôi không làm việc.' },
    { t: 'order', a: ['ばん', 'じゅういちじに', 'ねます'], vi: 'Buổi tối tôi ngủ lúc 11 giờ.' },
    { t: 'tr', q: 'きのう べんきょうしませんでした。', a: 'Hôm qua tôi đã không học bài.', o: ['Hôm qua tôi đã không học bài.', 'Hôm qua tôi đã học bài.', 'Hôm nay tôi không học bài.', 'Ngày mai tôi sẽ học bài.'] },
    { t: 'tr', q: 'ぎんこうは なんじまでですか。', a: 'Ngân hàng mở đến mấy giờ?', o: ['Ngân hàng mở đến mấy giờ?', 'Ngân hàng mở từ mấy giờ?', 'Ngân hàng ở đâu?', 'Bây giờ là mấy giờ?'] },
  ],
  listening: [
    { lines: [['A', 'いま なんじですか。'], ['B', 'ごご さんじ じゅっぷんです。']],
      q: 'Bây giờ là mấy giờ?', o: ['3 giờ 10 phút chiều', '3 giờ 10 phút sáng', '10 giờ 3 phút', '3 giờ rưỡi'], a: 0 },
    { lines: [['A', 'まいあさ なんじに おきますか。'], ['B', 'ろくじはんに おきます。']],
      q: 'Người này dậy lúc mấy giờ?', o: ['6 giờ rưỡi', '6 giờ', '7 giờ rưỡi', '8 giờ'], a: 0 },
    { lines: [['A', 'きのう はたらきましたか。'], ['B', 'いいえ、はたらきませんでした。やすみでした。']],
      q: 'Hôm qua người này thế nào?', o: ['Nghỉ, không đi làm', 'Đi làm', 'Đi học', 'Làm việc đến tối'], a: 0 },
  ],
  reading: {
    text: 'わたしは まいあさ ろくじに おきます。くじから ごじまで はたらきます。ばん しちじから はちじまで にほんごを べんきょうします。じゅういちじに ねます。にちようびは やすみです。',
    vi: 'Mỗi sáng tôi dậy lúc 6 giờ. Tôi làm việc từ 9 giờ đến 5 giờ. Buổi tối từ 7 đến 8 giờ tôi học tiếng Nhật. Tôi ngủ lúc 11 giờ. Chủ nhật là ngày nghỉ.',
    qs: [
      { q: 'Người viết học tiếng Nhật lúc nào?', o: ['7 đến 8 giờ tối', '9 giờ sáng', '6 giờ sáng', 'Chủ nhật'], a: 0 },
      { q: 'Người viết làm việc mấy tiếng một ngày?', o: ['8 tiếng', '5 tiếng', '9 tiếng', '6 tiếng'], a: 0 },
      { q: 'Ngày nghỉ là ngày nào?', o: ['Chủ nhật', 'Thứ bảy', 'Thứ hai', 'Không có'], a: 0 },
    ],
  },
  speaking: [
    ['いま なんじですか。', 'Bây giờ là mấy giờ?'],
    ['まいあさ ろくじに おきます。', 'Mỗi sáng tôi dậy lúc 6 giờ.'],
    ['くじから ごじまで はたらきます。', 'Tôi làm việc từ 9 giờ đến 5 giờ.'],
    ['きのう べんきょうしませんでした。', 'Hôm qua tôi đã không học bài.'],
  ],
},
{
  id: 5, stage: 1, title: 'Bài 5: Đi lại', goal: 'Nói đi đâu, bằng gì, với ai, khi nào',
  vocab: [
    { jp: 'いきます', k: '行きます', vi: 'đi' },
    { jp: 'きます', k: '来ます', vi: 'đến' },
    { jp: 'かえります', k: '帰ります', vi: 'về' },
    { jp: 'がっこう', k: '学校', vi: 'trường học' },
    { jp: 'えき', k: '駅', vi: 'nhà ga' },
    { jp: 'スーパー', vi: 'siêu thị' },
    { jp: 'ひこうき', k: '飛行機', vi: 'máy bay' },
    { jp: 'ふね', k: '船', vi: 'tàu thủy' },
    { jp: 'でんしゃ', k: '電車', vi: 'tàu điện' },
    { jp: 'バス', vi: 'xe buýt' },
    { jp: 'じてんしゃ', k: '自転車', vi: 'xe đạp' },
    { jp: 'あるいて', k: '歩いて', vi: 'đi bộ' },
    { jp: 'ともだち', k: '友達', vi: 'bạn bè' },
    { jp: 'かぞく', k: '家族', vi: 'gia đình' },
    { jp: 'ひとりで', k: '一人で', vi: 'một mình' },
    { jp: 'せんしゅう', k: '先週', vi: 'tuần trước' },
    { jp: 'らいしゅう', k: '来週', vi: 'tuần sau' },
    { jp: 'らいねん', k: '来年', vi: 'năm sau' },
    { jp: 'いつ', vi: 'khi nào' },
    { jp: 'たんじょうび', k: '誕生日', vi: 'sinh nhật' },
  ],
  kanji: [
    { k: '行', on: 'コウ', kun: 'いく', vi: 'đi', words: [['行きます', 'いきます', 'đi'], ['銀行', 'ぎんこう', 'ngân hàng']] },
    { k: '来', on: 'ライ', kun: 'くる', vi: 'đến', words: [['来ます', 'きます', 'đến'], ['来週', 'らいしゅう', 'tuần sau']] },
    { k: '年', on: 'ネン', kun: 'とし', vi: 'năm', words: [['来年', 'らいねん', 'năm sau'], ['今年', 'ことし', 'năm nay']] },
    { k: '月', on: 'ゲツ・ガツ', kun: 'つき', vi: 'tháng, mặt trăng', words: [['一月', 'いちがつ', 'tháng 1'], ['月', 'つき', 'mặt trăng']] },
    { k: '毎', on: 'マイ', kun: '', vi: 'mỗi', words: [['毎朝', 'まいあさ', 'mỗi sáng'], ['毎日', 'まいにち', 'mỗi ngày']] },
    { k: '電', on: 'デン', kun: '', vi: 'điện', words: [['電車', 'でんしゃ', 'tàu điện'], ['電話', 'でんわ', 'điện thoại']] },
  ],
  grammar: [
    { p: 'nơi chốn へ いきます / きます / かえります', vi: 'へ (đọc là "e") chỉ hướng đi tới.',
      ex: [['あした がっこうへ いきます。', 'Ngày mai tôi đi đến trường.'], ['うちへ かえります。', 'Tôi về nhà.']] },
    { p: 'phương tiện で いきます', vi: 'で chỉ phương tiện. Đi bộ là あるいて, không dùng で.',
      ex: [['でんしゃで かいしゃへ いきます。', 'Tôi đi làm bằng tàu điện.'], ['あるいて えきへ いきます。', 'Tôi đi bộ ra ga.']] },
    { p: 'người と V', vi: 'と nghĩa là "cùng với". Một mình là ひとりで.',
      ex: [['ともだちと スーパーへ いきました。', 'Tôi đã đi siêu thị với bạn.']] },
    { p: 'いつ 〜か', vi: 'Hỏi khi nào. Không thêm に sau いつ.',
      ex: [['いつ にほんへ きましたか。', 'Bạn đã đến Nhật khi nào?'], ['きょねん きました。', 'Tôi đến năm ngoái.']] },
    { p: 'câu + よ', vi: 'よ ở cuối câu để báo cho người nghe điều họ chưa biết.',
      ex: [['この でんしゃは きょうとへ いきますよ。', 'Tàu này đi Kyoto đấy.']] },
  ],
  drills: [
    { t: 'fill', q: 'あした きょうと＿＿ いきます。', a: 'へ', o: ['へ', 'で', 'と', 'を'], vi: 'Ngày mai tôi đi Kyoto.' },
    { t: 'fill', q: 'バス＿＿ がっこうへ いきます。', a: 'で', o: ['で', 'へ', 'と', 'の'], vi: 'Tôi đi đến trường bằng xe buýt.' },
    { t: 'fill', q: 'かぞく＿＿ ベトナムへ かえります。', a: 'と', o: ['と', 'で', 'へ', 'に'], vi: 'Tôi về Việt Nam cùng gia đình.' },
    { t: 'fill', q: '＿＿ にほんへ きましたか。', a: 'いつ', o: ['いつ', 'どこ', 'なん', 'だれ'], vi: 'Bạn đã đến Nhật khi nào?' },
    { t: 'order', a: ['ひこうきで', 'くにへ', 'かえります'], vi: 'Tôi về nước bằng máy bay.' },
    { t: 'order', a: ['ともだちと', 'えきへ', 'いきました'], vi: 'Tôi đã đi ra ga với bạn.' },
    { t: 'order', a: ['あるいて', 'うちへ', 'かえります'], vi: 'Tôi đi bộ về nhà.' },
    { t: 'tr', q: 'ひとりで とうきょうへ きました。', a: 'Tôi đã đến Tokyo một mình.', o: ['Tôi đã đến Tokyo một mình.', 'Tôi sẽ đến Tokyo một mình.', 'Tôi đã đến Tokyo với bạn.', 'Tôi chưa đến Tokyo.'] },
    { t: 'tr', q: 'たんじょうびは いつですか。', a: 'Sinh nhật bạn là khi nào?', o: ['Sinh nhật bạn là khi nào?', 'Hôm nay là sinh nhật ai?', 'Bạn bao nhiêu tuổi?', 'Sinh nhật ở đâu?'] },
  ],
  listening: [
    { lines: [['A', 'あした どこへ いきますか。'], ['B', 'ともだちと おおさかへ いきます。']],
      q: 'Ngày mai người này đi đâu, với ai?', o: ['Osaka, với bạn', 'Osaka, một mình', 'Tokyo, với gia đình', 'Kyoto, với bạn'], a: 0 },
    { lines: [['A', 'なんで かいしゃへ いきますか。'], ['B', 'じてんしゃで いきます。']],
      q: 'Người này đi làm bằng gì?', o: ['Xe đạp', 'Tàu điện', 'Xe buýt', 'Đi bộ'], a: 0 },
    { lines: [['A', 'いつ ベトナムへ かえりますか。'], ['B', 'らいしゅうの どようびに かえります。']],
      q: 'Khi nào người này về Việt Nam?', o: ['Thứ bảy tuần sau', 'Thứ bảy tuần này', 'Tuần trước', 'Năm sau'], a: 0 },
  ],
  reading: {
    text: 'せんしゅうの にちようびに かぞくと きょうとへ いきました。しんかんせんで いきました。ばん くじに うちへ かえりました。らいねん ひとりで ほっかいどうへ いきます。',
    vi: 'Chủ nhật tuần trước tôi đã đi Kyoto với gia đình. Chúng tôi đi bằng tàu Shinkansen. Tôi về nhà lúc 9 giờ tối. Năm sau tôi sẽ đi Hokkaido một mình.',
    qs: [
      { q: 'Người viết đi Kyoto bằng gì?', o: ['Tàu Shinkansen', 'Máy bay', 'Xe buýt', 'Ô tô'], a: 0 },
      { q: 'Người viết đi Kyoto với ai?', o: ['Gia đình', 'Bạn bè', 'Một mình', 'Thầy giáo'], a: 0 },
      { q: 'Năm sau người viết đi đâu?', o: ['Hokkaido', 'Kyoto', 'Osaka', 'Việt Nam'], a: 0 },
    ],
  },
  speaking: [
    ['あした がっこうへ いきます。', 'Ngày mai tôi đi đến trường.'],
    ['でんしゃで かいしゃへ いきます。', 'Tôi đi làm bằng tàu điện.'],
    ['ともだちと スーパーへ いきました。', 'Tôi đã đi siêu thị với bạn.'],
    ['いつ にほんへ きましたか。', 'Bạn đã đến Nhật khi nào?'],
  ],
},
];

export const lessons = [...base, ...n5s2, ...n5s3, ...n5s4, ...n5s5, ...n4s6, ...n4s7, ...n4s8, ...n4s9, ...n4s10, ...n3s11, ...n3s12, ...n3s13, ...n3s14, ...n3s15, ...n3s16, ...n3s17, ...n3s18, ...n2s19, ...n2s20, ...n2s21, ...n2s22, ...n2s23, ...n2s24, ...n2s25, ...n2s26, ...n2s27, ...n2s28, ...n1s29, ...n1s30, ...n1s31, ...n1s32, ...n1s33, ...n1s34, ...n1s35, ...n1s36];

// Các cấp độ: mỗi chặng 5 bài + bài kiểm tra chặng.
// N5, N4: 25 bài mỗi cấp, đánh số theo Minna (1–50).
// N3 (40 bài), N2 (50 bài), N1 (40 bài): bài ngắn 2–3 mẫu ngữ pháp, đánh số lại từ 1 trong cấp.
export const levels = [
  { id: 'n5', name: 'N5', firstStage: 1, firstLesson: 1, count: 25, minna: true },
  { id: 'n4', name: 'N4', firstStage: 6, firstLesson: 26, count: 25, minna: true },
  { id: 'n3', name: 'N3', firstStage: 11, firstLesson: 51, count: 40 },
  { id: 'n2', name: 'N2', firstStage: 19, firstLesson: 91, count: 50 },
  { id: 'n1', name: 'N1', firstStage: 29, firstLesson: 141, count: 40 },
];
// Số bài hiển thị trong cấp (N3 bài 51 → "bài 1").
export const lessonNo = id => { const lv = levels.findLast(l => id >= l.firstLesson); return lv.minna ? id : id - lv.firstLesson + 1; };
export const levelRange = lv => lv.minna ? `Bài ${lv.firstLesson}–${lv.firstLesson + lv.count - 1}` : `Bài 1–${lv.count}`;

export const stages = [
  { id: 0, title: 'Bảng chữ cái', level: 'Khởi động' },
  ...levels.flatMap(lv => Array.from({ length: lv.count / 5 }, (_, k) => {
    const first = lv.firstLesson + k * 5, from = lessonNo(first), to = from + 4;
    return { id: lv.firstStage + k, from, to, title: `Bài ${from}–${to}`, level: lv.name };
  })),
];

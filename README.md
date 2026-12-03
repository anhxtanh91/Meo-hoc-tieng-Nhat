# Mèo học tiếng Nhật

App luyện thi JLPT N5, N4 mỗi ngày cùng chú mèo đen pixel, theo trình tự bài của giáo trình Minna no Nihongo.

- Chạy trên trình duyệt điện thoại, máy tính, iPad. Cài lên màn hình chính như app và học được khi mất mạng.
- Lộ trình: chặng 0 (Hiragana, Katakana), rồi mỗi chặng 5 bài. Mỗi bài có 6 phần: từ vựng, kanji, ngữ pháp, nghe, đọc hiểu, hội thoại và nói. Cuối bài có kiểm tra, cuối chặng có kiểm tra tổng hợp.
- Chuỗi ngày học, điểm kinh nghiệm, cá khô, đông lạnh chuỗi, lịch học, ôn tập lặp lại ngắt quãng.
- Tài khoản và bảng xếp hạng gia đình qua Supabase. Người thân vào bằng mã mời.

Bản hiện tại có chặng 0 và bài 1–5. Câu ví dụ, hội thoại, bài đọc đều tự soạn, không chép từ sách.

## Cài tài khoản và bảng xếp hạng (Supabase, miễn phí)

Chưa làm bước này thì app vẫn chạy ở chế độ học thử, tiến độ chỉ lưu trên máy.

1. Vào https://supabase.com, đăng ký rồi bấm **New project**. Đặt tên tùy ý, chọn vùng Singapore cho nhanh.
2. Mở **SQL Editor**, dán toàn bộ nội dung file `supabase/schema.sql` rồi bấm **Run**.
3. Mở **Authentication > Sign In / Providers > Email**. Nên tắt **Confirm email** cho cả nhà đăng ký nhanh (bật thì mỗi người phải bấm link trong email trước khi đăng nhập).
4. Mở **Project Settings > API**, chép **Project URL** (dạng https://<mã-dự-án>.supabase.co) và khóa **Publishable key** (sb_publishable_..., trước đây gọi là anon public) vào `js/config.js`.
5. Mở **Authentication > URL Configuration**, điền **Site URL** là địa chỉ GitHub Pages của app.
6. Người đầu tiên đăng ký (để trống ô mã mời) là chủ nhà. Vào **Hồ sơ** để lấy mã mời gửi người thân.

Khóa anon được phép để công khai. Dữ liệu được bảo vệ bằng các quy tắc RLS trong `schema.sql`: mỗi người chỉ sửa được tiến độ của mình và chỉ thấy người trong cùng gia đình.

## Đưa lên mạng (GitHub Pages)

Repo cần để chế độ công khai (Settings > General > Danger Zone > Change visibility) mới dùng GitHub Pages miễn phí. Sau đó vào **Settings > Pages**, chọn **Deploy from a branch**, nhánh `main`, thư mục `/ (root)`. Vài phút sau app có ở `https://<tên-github>.github.io/Meo-hoc-tieng-Nhat/`.

Mỗi lần cập nhật nội dung, tăng `VERSION` trong `sw.js` để máy người dùng tải bản mới.

## Chạy thử trên máy

```
python3 -m http.server 8000
```

Rồi mở http://localhost:8000.

## Cấu trúc

| Đường dẫn | Nội dung |
| --- | --- |
| `data/kana.js` | Bảng chữ Hiragana, Katakana và từ đọc thử |
| `data/lessons.js` | Nội dung bài 1–5: từ vựng, kanji, ngữ pháp, bài tập, nghe, đọc, nói |
| `js/exercises.js` | Tạo câu hỏi cho từng phần và bài kiểm tra |
| `js/app.js` | Các màn hình và điều hướng |
| `js/store.js` | Lưu tiến độ, chuỗi ngày học, ôn tập |
| `js/backend.js` | Kết nối Supabase |
| `supabase/schema.sql` | Bảng dữ liệu, quy tắc bảo mật, mã mời |

## Ghi nguồn

Âm thanh hiện dùng giọng đọc tiếng Nhật có sẵn trên máy. Trình tự điểm ngữ pháp theo Minna no Nihongo (3A Corporation); app không dùng văn bản hay âm thanh của sách.

# LumiNote — Thắp sáng tri thức

> **Tải 1 lần — Sáng tỏ mọi kiến thức** (*Upload Once, Illuminate Everything*)

Hệ sinh thái học tập, giảng dạy và đồng hành thông minh bằng tiếng Việt được xây dựng với **Next.js 15**, **Tailwind CSS v4** và **Google Gemini API**.

## Tính năng cốt lõi

- **1 lần tải lên → N đầu ra đồng bộ:** Hỗ trợ PDF, Word (`.docx`), TXT/Markdown, **Link YouTube** (tự động bóc phụ đề), **Ảnh chụp vở viết/bảng phấn (OCR)** và **File ghi âm bài giảng**.
- **Không gian Sinh viên (5 Tab):**
  1. **Đề cương thông minh:** Đối chiếu 2 cột với tài liệu gốc, 3 kiểu xem (*Cornell*, *Sơ đồ tư duy*, *Tóm tắt 1 trang*), tách bạch nhãn `[Từ tài liệu gốc]` và `[✨ Lumi Mở rộng]`.
  2. **Flashcard FSRS & Quiz Bloom:** Thẻ lật 3D theo đường cong quên lãng FSRS, Quiz giải thích tức thì + *Memory Tip*, Đấu trường Quiz & Lộ trình ôn thi ngược (*Cram Mode*).
  3. **LumiShorts & Podcast 2 MC:** Lướt thẻ dọc 30s + trình phát Podcast 2 MC tiếng Việt kèm sóng âm & transcript đồng bộ.
  4. **Dạy lại cho Lumi (Voice Feynman):** Giảng lại bằng giọng nói, nhận câu hỏi phản biện Socratic.
  5. **Studio Slide:** Xem trước slide 16:9, kịch bản thuyết trình (*Speaker Notes*), 5 câu Q&A phản biện và xuất thẳng file **`.pptx`**.
- **Không gian Giảng viên (Zero-Prompt):** Bảng điều khiển 1 chạm, *Class Gap Heatmap*, trình tạo Ngân hàng đề thi Bloom xuất thẳng file **`.docx`**, và *AI Oral Defense*.
- **Không gian Phụ huynh (Chữ lớn ≥ 18px):** Báo cáo tuần 3 dòng (Web + mẫu Zalo OA) có đọc giọng nói tiếng Việt, Cẩm nang đố vui bàn ăn, biểu đồ sức khỏe giờ học và quyền riêng tư theo độ tuổi.

## Chạy ở máy cá nhân (Local)

1. Cài đặt thư viện:
   ```bash
   npm install
   ```
2. Cấu hình Google Gemini API Key trong file `.env.local` (lấy miễn phí tại https://aistudio.google.com/apikey):
   ```env
   GEMINI_API_KEY=AIzaSy...
   GEMINI_MODEL=gemini-2.5-flash
   ```
   *(Hoặc chạy thẳng và bấm nút **API Key** ở góc trên phải giao diện web để dán key và bấm **Kiểm tra kết nối**).*
3. Khởi chạy:
   ```bash
   npm run dev
   ```
   Mở `http://localhost:3000`.

## Triển khai cho nhiều người dùng trên Vercel

1. Đẩy dự án lên GitHub.
2. Vào https://vercel.com/new → Import repository `Luminote`.
3. Trong mục **Environment Variables** trên Vercel, thêm:
   - `GEMINI_API_KEY` = *(API Key của bạn từ Google AI Studio)*
   - `GEMINI_MODEL` = `gemini-2.5-flash`
4. Bấm **Deploy** — mọi người truy cập link Vercel sẽ dùng được ngay trên cả điện thoại và máy tính (đã tích hợp sẵn Rate Limit chống spam bảo vệ hạn mức API Key của bạn).

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, Sparkles } from "lucide-react";
import { saveRole } from "@/lib/storage";

const FAQS = [
  {
    q: "LumiNote hỗ trợ những định dạng tài liệu nào?",
    a: "Bạn có thể tải lên tệp PDF (bao gồm cả PDF scan ảnh nhờ Gemini Multimodal OCR), Word (.docx), PowerPoint (.pptx), TXT/Markdown, hình ảnh chụp vở viết hoặc bảng phấn (.png, .jpg), file ghi âm bài giảng và đường dẫn video YouTube.",
  },
  {
    q: "Làm sao LumiNote đảm bảo AI không tự bịa nội dung?",
    a: "AI luôn ưu tiên nội dung từ tài liệu bạn cung cấp, gắn nhãn xanh lá [Từ tài liệu gốc] kèm tên tài liệu, chương và số trang để đối chiếu trực tiếp. Khi câu hỏi không có trong tài liệu, Lumi AI Tutor sẽ thông báo rõ ràng; mọi ví dụ bổ trợ đều tách riêng bằng nhãn tím [Lumi Mở rộng].",
  },
  {
    q: "Tôi có thể chỉnh sửa nội dung do AI tạo ra trước khi lưu hoặc xuất file không?",
    a: "Có. Mọi học liệu (Đề cương, Flashcard, Câu hỏi Quiz, Slide) đều cho phép bạn xem trước, chỉnh sửa trực tiếp, đánh giá chất lượng và lưu vào lịch sử xử lý cá nhân.",
  },
  {
    q: "Ba phân hệ Sinh viên, Giảng viên và Phụ huynh khác nhau như thế nào?",
    a: "Ba phân hệ có giao diện dashboard và thanh điều hướng độc lập hoàn toàn: Sinh viên tập trung tự học & ôn thi; Giảng viên quản lý lớp, tạo ngân hàng đề Bloom và xem lỗ hổng kiến thức lớp; Phụ huynh xem báo cáo tuần/tháng trực quan trên phạm vi dữ liệu đã được sinh viên cấp quyền.",
  },
  {
    q: "Phụ huynh có tự động xem được toàn bộ tài liệu riêng tư của sinh viên không?",
    a: "Không. LumiNote kiểm soát nghiêm ngặt quyền chia sẻ: Phụ huynh chỉ được truy cập đúng các hạng mục (tiến độ, mục tiêu, bài kiểm tra được chia sẻ, báo cáo tuần/tháng) đã được sinh viên chủ động cấp phép.",
  },
];

export function FaqAndFooterSection() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      {/* =====================================================================
          8. FAQ SECTION
         ===================================================================== */}
      <section
        id="faq"
        className="py-16 sm:py-20 px-4 sm:px-6 bg-white border-t border-[#E6E2F2] w-full"
      >
        <div className="max-w-4xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2.5">
            <span className="font-mono-badge text-xs font-semibold uppercase tracking-wider text-[#6C55C7]">
              Câu hỏi thường gặp
            </span>
            <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-[#25233A]">
              Giải đáp nhanh về LumiNote
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="lumi-card overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-6 py-4.5 text-left flex items-center justify-between gap-4 font-heading text-sm sm:text-base font-bold text-[#25233A] hover:bg-[#FAF9FE] transition"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#7C7896] shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#6C55C7]" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-[#585472] leading-relaxed border-t border-[#F1EFFA] pt-3.5 lumi-subtab-panel">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          9. CALL TO ACTION BANNER
         ===================================================================== */}
      <section className="py-14 px-4 sm:px-6 bg-[#F4F0FF] border-t border-[#DDD4FA]">
        <div className="max-w-4xl mx-auto text-center space-y-5">
          <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#25233A]">
            LumiNote – Thắp sáng tri thức cho hành trình học &amp; dạy của bạn
          </h2>
          <p className="text-sm sm:text-base text-[#585472] max-w-2xl mx-auto">
            Chọn ngay phân hệ phù hợp với vai trò của bạn để trải nghiệm hệ thống hóa kiến thức bằng AI minh bạch, dễ sử dụng và chuẩn sư phạm.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href="/student"
              onClick={() => saveRole("student")}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#6C55C7] hover:bg-[#5B44B2] text-white font-heading text-sm sm:text-base font-bold shadow-xs transition"
            >
              <span>Khám phá LumiNote miễn phí</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#pricing"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-[#E6E2F2] hover:border-[#6C55C7] text-[#25233A] font-heading text-sm sm:text-base font-semibold transition"
            >
              Xem bảng giá
            </a>
          </div>
        </div>
      </section>

      {/* =====================================================================
          10. PROFESSIONAL FOOTER
         ===================================================================== */}
      <footer className="mt-auto bg-[#25233A] text-[#C5C0DC] py-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-white/10">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-[#6C55C7] flex items-center justify-center">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <span className="font-heading text-lg font-extrabold text-white">
                LumiNote
              </span>
            </div>
            <p className="text-xs text-[#A9A3C4] leading-relaxed">
              LumiNote – Thắp sáng tri thức. Hệ sinh thái học tập thông minh ứng dụng AI kết nối Sinh viên – Giảng viên – Phụ huynh.
            </p>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="font-heading font-bold text-white uppercase tracking-wider">
              Học liệu AI
            </div>
            <ul className="space-y-2">
              <li>
                <a href="#features" className="hover:text-white transition">
                  Đề cương Cornell &amp; Mindmap
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-white transition">
                  Flashcard FSRS &amp; Quiz Bloom
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-white transition">
                  Lumi AI Tutor, Shorts &amp; Podcast
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-white transition">
                  Studio Slide .pptx &amp; Đề thi .docx
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="font-heading font-bold text-white uppercase tracking-wider">
              Ba phân hệ độc lập
            </div>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/student"
                  onClick={() => saveRole("student")}
                  className="hover:text-white transition"
                >
                  Phân hệ Sinh viên (/student)
                </Link>
              </li>
              <li>
                <Link
                  href="/lecturer"
                  onClick={() => saveRole("lecturer")}
                  className="hover:text-white transition"
                >
                  Phân hệ Giảng viên (/lecturer)
                </Link>
              </li>
              <li>
                <Link
                  href="/parent"
                  onClick={() => saveRole("parent")}
                  className="hover:text-white transition"
                >
                  Phân hệ Phụ huynh (/parent)
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="font-heading font-bold text-white uppercase tracking-wider">
              Minh bạch &amp; Hỗ trợ
            </div>
            <ul className="space-y-2">
              <li>
                <a href="#workflow" className="hover:text-white transition">
                  Kiến trúc trích dẫn RAG chống bịa
                </a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-white transition">
                  Bảng giá linh hoạt
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-white transition">
                  Phân quyền dữ liệu Phụ huynh
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-white transition">
                  Câu hỏi thường gặp
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#A9A3C4]">
          <span>© 2026 LumiNote EdTech — Thắp sáng tri thức.</span>
          <span>Thiết kế chuẩn SaaS giáo dục hiện đại, bảo mật &amp; dễ mở rộng</span>
        </div>
      </footer>
    </>
  );
}

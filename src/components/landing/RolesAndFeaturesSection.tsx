"use client";

import React from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  HeartHandshake,
  Layers,
  Mic,
  Presentation,
  User,
} from "lucide-react";
import { UserRole } from "@/types/luminote";

interface RolesAndFeaturesSectionProps {
  onGoToRole: (role: UserRole) => void;
}

export function RolesAndFeaturesSection({
  onGoToRole,
}: RolesAndFeaturesSectionProps) {
  return (
    <>
      {/* =====================================================================
          3. THREE INDEPENDENT SUBSYSTEMS (STUDENT, LECTURER, PARENT)
         ===================================================================== */}
      <section
        id="roles"
        className="py-16 sm:py-20 px-4 sm:px-6 max-w-7xl mx-auto w-full"
      >
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2.5">
          <span className="font-mono-badge text-xs font-semibold uppercase tracking-wider text-[#6C55C7]">
            Ba phân hệ chuyên biệt
          </span>
          <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-[#25233A]">
            Một hệ sinh thái — Ba trải nghiệm độc lập
          </h2>
          <p className="text-sm sm:text-base text-[#585472]">
            Mỗi nhóm người dùng sở hữu phân hệ, thanh điều hướng và quy trình nghiệp vụ riêng trên cùng một ngôn ngữ thiết kế thống nhất.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Student Subsystem Card */}
          <button
            type="button"
            onClick={() => onGoToRole("student")}
            className="group text-left lumi-card-interactive p-7 flex flex-col justify-between gap-6"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-12 w-12 rounded-xl bg-[#F4F0FF] text-[#6C55C7] border border-[#DDD4FA] flex items-center justify-center">
                  <User className="h-6 w-6" />
                </div>
                <span className="font-mono-badge text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F4F0FF] text-[#6C55C7]">
                  /student
                </span>
              </div>
              <h3 className="font-heading text-xl font-bold text-[#25233A]">
                Phân hệ Sinh viên
              </h3>
              <p className="text-sm text-[#585472] leading-relaxed">
                Chủ động hệ thống hóa kiến thức từ PDF, Word, PowerPoint &amp; hình ảnh thành Đề cương, Mindmap, Flashcard, Quiz, Lumi AI Tutor, LumiShorts và Podcast.
              </p>
              <ul className="space-y-2 text-xs text-[#25233A]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#299B72] shrink-0" />
                  Lịch ôn tập thông minh FSRS &amp; phát hiện kiến thức cần cải thiện
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#299B72] shrink-0" />
                  Lumi AI Tutor hỏi đáp bám sát tài liệu &amp; chỉnh sửa kết quả AI
                </li>
              </ul>
            </div>
            <div className="pt-4 border-t border-[#F1EFFA] inline-flex items-center gap-2 font-heading text-sm font-bold text-[#6C55C7] group-hover:text-[#5B44B2] transition">
              <span>Vào Phân hệ Sinh viên</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" />
            </div>
          </button>

          {/* Lecturer Subsystem Card */}
          <button
            type="button"
            onClick={() => onGoToRole("lecturer")}
            className="group text-left lumi-card-interactive p-7 flex flex-col justify-between gap-6"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-12 w-12 rounded-xl bg-[#EAF7F2] text-[#299B72] border border-[#B8E6D4] flex items-center justify-center">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <span className="font-mono-badge text-xs font-semibold px-2.5 py-1 rounded-full bg-[#EAF7F2] text-[#1F7A58]">
                  /lecturer
                </span>
              </div>
              <h3 className="font-heading text-xl font-bold text-[#25233A]">
                Phân hệ Giảng viên
              </h3>
              <p className="text-sm text-[#585472] leading-relaxed">
                Quản lý lớp học và sinh viên, xây dựng bài giảng &amp; Slide AI, quản trị ngân hàng câu hỏi theo thang Bloom, giao bài kiểm tra và theo dõi lỗ hổng lớp học.
              </p>
              <ul className="space-y-2 text-xs text-[#25233A]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#299B72] shrink-0" />
                  Xuất trực tiếp Slide thuyết trình (.pptx) &amp; Đề thi Bloom (.docx)
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#299B72] shrink-0" />
                  Thống kê tỷ lệ hoàn thành &amp; những nội dung cần giảng viên củng cố
                </li>
              </ul>
            </div>
            <div className="pt-4 border-t border-[#F1EFFA] inline-flex items-center gap-2 font-heading text-sm font-bold text-[#6C55C7] group-hover:text-[#5B44B2] transition">
              <span>Vào Phân hệ Giảng viên</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" />
            </div>
          </button>

          {/* Parent Subsystem Card */}
          <button
            type="button"
            onClick={() => onGoToRole("parent")}
            className="group text-left lumi-card-interactive p-7 flex flex-col justify-between gap-6"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-12 w-12 rounded-xl bg-[#FDF6EC] text-[#E6A23C] border border-[#F5DAB1] flex items-center justify-center">
                  <HeartHandshake className="h-6 w-6" />
                </div>
                <span className="font-mono-badge text-xs font-semibold px-2.5 py-1 rounded-full bg-[#FDF6EC] text-[#B8771D]">
                  /parent
                </span>
              </div>
              <h3 className="font-heading text-xl font-bold text-[#25233A]">
                Phân hệ Phụ huynh
              </h3>
              <p className="text-sm text-[#585472] leading-relaxed">
                Đồng hành nhẹ nhàng qua báo cáo trực quan theo tuần &amp; tháng, theo dõi mục tiêu học tập, kết quả bài kiểm tra được chia sẻ và gợi ý hoạt động cùng con.
              </p>
              <ul className="space-y-2 text-xs text-[#25233A]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#299B72] shrink-0" />
                  Chỉ truy cập dữ liệu đã được sinh viên chia sẻ và cấp quyền
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#299B72] shrink-0" />
                  Báo cáo tiến độ dễ hiểu cho phụ huynh không am hiểu công nghệ
                </li>
              </ul>
            </div>
            <div className="pt-4 border-t border-[#F1EFFA] inline-flex items-center gap-2 font-heading text-sm font-bold text-[#6C55C7] group-hover:text-[#5B44B2] transition">
              <span>Vào Phân hệ Phụ huynh</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" />
            </div>
          </button>
        </div>
      </section>

      {/* =====================================================================
          4. CORE AI TOOLS — ASYMMETRIC 4-CELL BENTO GRID
         ===================================================================== */}
      <section
        id="features"
        className="py-16 sm:py-20 px-4 sm:px-6 bg-white border-y border-[#E6E2F2]"
      >
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2.5">
            <span className="font-mono-badge text-xs font-semibold uppercase tracking-wider text-[#6C55C7]">
              Bộ công cụ học tập AI
            </span>
            <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-[#25233A]">
              Chuyển đổi tài liệu thô thành hệ thống tri thức có cấu trúc
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* BENTO CELL 1 — LARGE (7 COLS) */}
            <div className="group md:col-span-7 relative rounded-2xl bg-[#FAF9FE] hover:bg-white border border-[#E6E2F2] hover:border-[#6C55C7]/45 p-6 sm:p-7 flex flex-col justify-between gap-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="h-11 w-11 rounded-xl bg-[#F4F0FF] border border-[#DDD4FA] flex items-center justify-center shrink-0">
                    <BookOpen className="h-5 w-5 text-[#6C55C7]" />
                  </div>

                  {/* Corner Mini UI Illustration */}
                  <div
                    aria-hidden="true"
                    className="rounded-xl bg-white border border-[#E6E2F2] px-2.5 py-2 shadow-2xs transition-transform duration-200 group-hover:scale-[1.03] select-none"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-6 space-y-1 border-r border-[#E6E2F2] pr-1.5">
                        <div className="h-1.5 w-full rounded-full bg-[#6C55C7]/80" />
                        <div className="h-1.5 w-3.5 rounded-full bg-[#D2C9F0]" />
                      </div>
                      <div className="w-14 space-y-1">
                        <div className="h-1.5 w-full rounded-full bg-[#D2C9F0]" />
                        <div className="h-1.5 w-10 rounded-full bg-[#EAE6F8]" />
                      </div>
                      <span className="font-mono-badge text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#EAF7F2] text-[#299B72] border border-[#B8E6D4]">
                        Tr.14
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="font-heading text-lg sm:text-xl font-bold text-[#25233A]">
                    Đề cương trích dẫn
                  </h3>
                  <p className="text-xs font-medium text-[#7C7896]">
                    Tóm tắt 2 cột rõ ràng, bấm một chạm mở đúng trang sách gốc
                  </p>
                </div>

                <p className="text-sm text-[#585472] leading-relaxed">
                  Chuyển đổi mượt giữa Ghi chú Cornell 2 cột, Sơ đồ tư duy (Mindmap) và Tóm tắt 1 trang; hỗ trợ chỉnh sửa trực tiếp và đối chiếu chương/trang gốc.
                </p>
              </div>

              <div className="pt-3 border-t border-[#E6E2F2] flex flex-wrap items-center gap-2 text-[11px] font-mono-badge text-[#585472]">
                <span className="px-2.5 py-0.5 rounded-md bg-white border border-[#E6E2F2]">
                  Cornell 2 cột
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-white border border-[#E6E2F2]">
                  Mindmap trực quan
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-white border border-[#E6E2F2]">
                  Chỉnh sửa trực tiếp
                </span>
              </div>
            </div>

            {/* BENTO CELL 2 — SMALL (5 COLS) */}
            <div className="group md:col-span-5 relative rounded-2xl bg-[#FAF9FE] hover:bg-white border border-[#E6E2F2] hover:border-[#299B72]/45 p-6 sm:p-7 flex flex-col justify-between gap-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="h-11 w-11 rounded-xl bg-[#EAF7F2] border border-[#B8E6D4] flex items-center justify-center shrink-0">
                    <Layers className="h-5 w-5 text-[#299B72]" />
                  </div>

                  {/* Corner Mini UI Illustration */}
                  <div
                    aria-hidden="true"
                    className="relative rounded-xl bg-white border border-[#E6E2F2] px-2.5 py-1.5 shadow-2xs transition-transform duration-200 group-hover:scale-[1.03] select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-[#299B72]" />
                      <span className="font-mono-badge text-[10px] font-bold text-[#1F7A58]">
                        FSRS • 4 ngày
                      </span>
                    </div>
                    <div className="mt-1 h-1 w-full rounded-full bg-[#EAF7F2] overflow-hidden">
                      <div className="h-full w-3/4 rounded-full bg-[#299B72]" />
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="font-heading text-lg font-bold text-[#25233A]">
                    Flashcard FSRS &amp; Quiz Bloom
                  </h3>
                  <p className="text-xs font-medium text-[#7C7896]">
                    Tự nhắc ôn đúng thời điểm vàng sắp quên
                  </p>
                </div>

                <p className="text-sm text-[#585472] leading-relaxed">
                  Thẻ nhớ ngắn gọn dễ thuộc, kết hợp câu hỏi trắc nghiệm đa mức độ khó theo thang Bloom kèm đáp án, giải thích chi tiết và mẹo ghi nhớ.
                </p>
              </div>

              <div className="pt-3 border-t border-[#E6E2F2] flex items-center justify-between text-[11px] font-mono-badge text-[#1F7A58]">
                <span>Lật thẻ 3D • FSRS</span>
                <span>4 mức tư duy Bloom</span>
              </div>
            </div>

            {/* BENTO CELL 3 — SMALL (5 COLS) */}
            <div className="group md:col-span-5 relative rounded-2xl bg-[#FAF9FE] hover:bg-white border border-[#E6E2F2] hover:border-[#6C55C7]/45 p-6 sm:p-7 flex flex-col justify-between gap-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="h-11 w-11 rounded-xl bg-[#F4F0FF] border border-[#DDD4FA] flex items-center justify-center shrink-0">
                    <Mic className="h-5 w-5 text-[#6C55C7]" />
                  </div>

                  {/* Corner Mini UI Illustration */}
                  <div
                    aria-hidden="true"
                    className="rounded-xl bg-white border border-[#E6E2F2] px-2.5 py-2 shadow-2xs transition-transform duration-200 group-hover:scale-[1.03] select-none flex items-center gap-2"
                  >
                    <div className="flex items-end gap-0.5 h-3.5">
                      <span className="w-0.5 h-1.5 rounded-full bg-[#6C55C7]" />
                      <span className="w-0.5 h-3.5 rounded-full bg-[#6C55C7]" />
                      <span className="w-0.5 h-2 rounded-full bg-[#6C55C7]/70" />
                      <span className="w-0.5 h-3 rounded-full bg-[#6C55C7]" />
                      <span className="w-0.5 h-1.5 rounded-full bg-[#6C55C7]/70" />
                    </div>
                    <span className="font-mono-badge text-[10px] font-bold text-[#6C55C7]">
                      2 MC • Live
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="font-heading text-lg font-bold text-[#25233A]">
                    Podcast 2 MC &amp; Feynman
                  </h3>
                  <p className="text-xs font-medium text-[#7C7896]">
                    Nghe thảo luận rảnh tay và hỏi đáp cùng Lumi AI Tutor
                  </p>
                </div>

                <p className="text-sm text-[#585472] leading-relaxed">
                  LumiShorts học nhanh, Podcast đối thoại Hoàng Nam &amp; Khánh Nhi tự nhiên, kết hợp Lumi AI Tutor hỏi đáp bám sát tài liệu và luyện giảng Feynman.
                </p>
              </div>

              <div className="pt-3 border-t border-[#E6E2F2] flex items-center justify-between text-[11px] font-mono-badge text-[#6C55C7]">
                <span>LumiShorts &amp; Podcast</span>
                <span>Lumi AI Tutor</span>
              </div>
            </div>

            {/* BENTO CELL 4 — LARGE (7 COLS) */}
            <div className="group md:col-span-7 relative rounded-2xl bg-[#FAF9FE] hover:bg-white border border-[#E6E2F2] hover:border-[#6C55C7]/45 p-6 sm:p-7 flex flex-col justify-between gap-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="h-11 w-11 rounded-xl bg-[#FDF6EC] border border-[#F5DAB1] flex items-center justify-center shrink-0">
                    <Presentation className="h-5 w-5 text-[#E6A23C]" />
                  </div>

                  {/* Corner Mini UI Illustration */}
                  <div
                    aria-hidden="true"
                    className="rounded-xl bg-white border border-[#E6E2F2] px-2.5 py-2 shadow-2xs transition-transform duration-200 group-hover:scale-[1.03] select-none flex items-center gap-2"
                  >
                    <div className="w-10 h-6 rounded border border-[#E6E2F2] bg-[#FAF9FE] p-1 flex flex-col justify-between">
                      <div className="h-1 w-6 rounded-full bg-[#6C55C7]" />
                      <div className="flex items-center gap-1">
                        <div className="h-1.5 w-4 rounded-xs bg-[#299B72]/60" />
                        <div className="h-1.5 w-3 rounded-xs bg-[#D2C9F0]" />
                      </div>
                    </div>
                    <span className="font-mono-badge text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#6C55C7] text-white">
                      .PPTX
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="font-heading text-lg sm:text-xl font-bold text-[#25233A]">
                    Studio Slide .pptx
                  </h3>
                  <p className="text-xs font-medium text-[#7C7896]">
                    Xuất file thuyết trình kèm kịch bản nói chỉ với một cú nhấp
                  </p>
                </div>

                <p className="text-sm text-[#585472] leading-relaxed">
                  Tự động thiết kế bố cục slide thuyết trình, soạn sẵn lời dẫn diễn giả (Speaker Notes), dự đoán 5 câu hỏi phản biện Q&amp;A và xuất thẳng ra PowerPoint (.pptx) hoặc đề thi Word (.docx).
                </p>
              </div>

              <div className="pt-3 border-t border-[#E6E2F2] flex flex-wrap items-center gap-2 text-[11px] font-mono-badge text-[#585472]">
                <span className="px-2.5 py-0.5 rounded-md bg-white border border-[#E6E2F2]">
                  Bố cục 16:9 chuẩn
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-white border border-[#E6E2F2]">
                  Kịch bản thuyết trình
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-white border border-[#E6E2F2]">
                  Xuất .pptx &amp; .docx
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

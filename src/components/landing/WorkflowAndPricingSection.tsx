"use client";

import React from "react";
import {
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Edit3,
  FileSearch,
  Info,
  Layers,
  ListChecks,
  ShieldCheck,
  Sparkles,
  Star,
  Upload,
} from "lucide-react";
import { UserRole } from "@/types/luminote";
import { Button } from "@/components/ui/Button";

const EIGHT_STEP_JOURNEY = [
  {
    step: "01",
    title: "Chọn hoặc kéo thả",
    desc: "Tải PDF, Word, PowerPoint (.pptx), hình ảnh vở viết hoặc dán link YouTube.",
    icon: <Upload className="h-4 w-4 text-[#6C55C7]" />,
  },
  {
    step: "02",
    title: "Kiểm tra & Trích dẫn RAG",
    desc: "Xác thực định dạng, dung lượng và gắn nhãn tách bạch tài liệu gốc với phần mở rộng.",
    icon: <ShieldCheck className="h-4 w-4 text-[#299B72]" />,
    highlighted: true,
  },
  {
    step: "03",
    title: "Tách chương & mục",
    desc: "Hiển thị tiến trình xử lý trực quan, chia nội dung rõ ràng theo từng chương, mục, trang.",
    icon: <FileSearch className="h-4 w-4 text-[#6C55C7]" />,
  },
  {
    step: "04",
    title: "Chọn học liệu cần tạo",
    desc: "Chủ động chọn Đề cương, Mindmap, Flashcard, Quiz, Slide, Podcast hoặc LumiShorts.",
    icon: <ListChecks className="h-4 w-4 text-[#E6A23C]" />,
  },
  {
    step: "05",
    title: "AI biên soạn chuẩn xác",
    desc: "Ưu tiên 100% dữ liệu nguồn, có thông báo rõ và nút Thử lại nếu kết nối gián đoạn.",
    icon: <Layers className="h-4 w-4 text-[#6C55C7]" />,
  },
  {
    step: "06",
    title: "Chỉnh sửa & Lưu lịch sử",
    desc: "Xem trước, chỉnh sửa trực tiếp kết quả AI, đánh giá chất lượng và lưu lịch sử xử lý.",
    icon: <Edit3 className="h-4 w-4 text-[#299B72]" />,
  },
];

const TESTIMONIALS = [
  {
    quote:
      "Trước mùa thi mình phải mở cùng lúc 4 ứng dụng. Với LumiNote, mình tải 3 file slide lên là có ngay đề cương Cornell kèm trích dẫn trang gốc và bộ thẻ FSRS ôn mỗi tối.",
    name: "Nguyễn Khánh Nhi",
    role: "Sinh viên năm 3 • Kinh tế Đối ngoại",
    badge: "Sinh viên",
    badgeCls: "bg-[#F4F0FF] text-[#6C55C7]",
  },
  {
    quote:
      "Tôi không rành viết prompt AI nhưng giao diện trực quan của LumiNote giúp quản lý ngân hàng câu hỏi theo thang Bloom và xuất file Word chỉ trong 2 phút, tiết kiệm rất nhiều thời gian.",
    name: "TS. Trần Quang Minh",
    role: "Giảng viên Đại học • Quản trị Kinh doanh",
    badge: "Giảng viên",
    badgeCls: "bg-[#EAF7F2] text-[#1F7A58]",
  },
  {
    quote:
      "Tôi thích nhất là báo cáo tuần và tháng rất gọn gàng, không gây áp lực điểm số, lại chỉ hiển thị những thông tin con cho phép chia sẻ nên hai mẹ con trao đổi rất thoải mái.",
    name: "Chị Lê Thu Hương",
    role: "Phụ huynh học sinh lớp 11 • Hà Nội",
    badge: "Phụ huynh",
    badgeCls: "bg-[#FDF6EC] text-[#B8771D]",
  },
];

interface WorkflowAndPricingSectionProps {
  onGoToRole: (role: UserRole) => void;
}

export function WorkflowAndPricingSection({
  onGoToRole,
}: WorkflowAndPricingSectionProps) {
  return (
    <>
      {/* =====================================================================
          5. SMART WORKFLOW & STEP 02 DUAL-BADGE RAG UI MOCKUP
         ===================================================================== */}
      <section
        id="workflow"
        className="py-16 sm:py-20 px-4 sm:px-6 max-w-7xl mx-auto w-full space-y-10"
      >
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <span className="font-mono-badge text-xs font-semibold uppercase tracking-wider text-[#6C55C7]">
            Kiến trúc học tập thông minh
          </span>
          <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-[#25233A]">
            Quy trình minh bạch từ tài liệu gốc đến làm chủ kiến thức
          </h2>
          <p className="text-sm sm:text-base text-[#585472]">
            Kiểm soát trọn vẹn từ khâu kiểm tra tệp, trích xuất chương mục, chọn loại học liệu đến chỉnh sửa trước khi lưu.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {EIGHT_STEP_JOURNEY.map((w) => (
            <div
              key={w.step}
              className={`lumi-card p-6 space-y-3 relative ${
                w.highlighted
                  ? "ring-1 ring-[#6C55C7]/40 border-[#D2C9F0] bg-white"
                  : ""
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-xl bg-[#F4F0FF] border border-[#DDD4FA] flex items-center justify-center">
                  {w.icon}
                </div>
                <span
                  className={`font-mono-badge text-xs font-bold ${
                    w.highlighted ? "text-[#6C55C7]" : "text-[#7C7896]"
                  }`}
                >
                  BƯỚC {w.step}
                </span>
              </div>
              <h3 className="font-heading text-base font-bold text-[#25233A]">
                {w.title}
              </h3>
              <p className="text-sm text-[#585472] leading-relaxed">{w.desc}</p>
            </div>
          ))}
        </div>

        {/* Step 02 Spotlight: Side-by-Side Text + Real UI Mockup Card */}
        <div className="rounded-2xl bg-white border border-[#E6E2F2] p-6 sm:p-8 lg:p-10 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Text Column */}
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4F0FF] border border-[#DDD4FA] font-mono-badge text-xs font-semibold text-[#6C55C7]">
                <BrainCircuit className="h-3.5 w-3.5" />
                <span>BƯỚC 02 • PHÂN TÍCH &amp; TRÍCH DẪN RAG</span>
              </div>

              <h3 className="font-heading text-xl sm:text-2xl font-extrabold text-[#25233A] leading-snug">
                Không tự bịa nội dung — Tách bạch bằng huy hiệu nguồn kép
              </h3>

              <p className="text-sm text-[#585472] leading-relaxed">
                AI của LumiNote luôn ưu tiên tuyệt đối tài liệu bạn cung cấp. Mọi đoạn kiến thức đều được gắn 2 loại huy hiệu tương phản rõ ràng để kiểm chứng tức thì:
              </p>

              <ul className="space-y-2.5 text-xs sm:text-sm text-[#25233A]">
                <li className="flex items-start gap-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#299B72] mt-1.5 shrink-0" />
                  <span>
                    <strong>Huy hiệu Xanh lá:</strong> Trích dẫn chuẩn xác tên tài liệu, chương và số trang từ nguồn gốc.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#6C55C7] mt-1.5 shrink-0" />
                  <span>
                    <strong>Huy hiệu Tím:</strong> Tách riêng ví dụ liên hệ thực tế do AI mở rộng, không trộn lẫn vào định nghĩa sách giáo khoa.
                  </span>
                </li>
              </ul>

              <p className="font-mono-badge text-[11px] text-[#7C7896] pt-1">
                💡 Di chuột vào 2 huy hiệu bên cạnh để xem giải thích chi tiết.
              </p>
            </div>

            {/* Right UI Mockup Card */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-[#E6E2F2] bg-[#FAF9FE] p-4 sm:p-5 shadow-sm overflow-visible">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-4 border-b border-[#E6E2F2]">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#D2C9F0]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#D2C9F0]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#D2C9F0]" />
                    </div>
                    <span className="font-mono-badge text-xs font-semibold text-[#25233A] ml-1">
                      Giao_trinh_Kinh_te_vi_mo.pdf
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono-badge text-[11px] font-semibold text-[#1F7A58] bg-[#EAF7F2] border border-[#B8E6D4] px-2.5 py-0.5 rounded-full">
                    <CheckCircle2 className="h-3 w-3 text-[#299B72]" />
                    Đã kiểm chứng RAG
                  </span>
                </div>

                <div className="rounded-xl bg-white border border-[#E6E2F2] p-4 sm:p-5 space-y-4 overflow-visible">
                  <div className="font-heading text-sm sm:text-base font-bold text-[#25233A]">
                    Chương 4: Cơ chế Lạm phát Chi phí đẩy (Cost-Push Inflation)
                  </div>

                  {/* Green Source Badge + Hover Tooltip */}
                  <div className="rounded-xl bg-[#EAF7F2]/60 border border-[#B8E6D4] p-3.5 space-y-2 overflow-visible">
                    <div className="relative inline-block group">
                      <span
                        tabIndex={0}
                        className="cursor-help inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EAF7F2] text-[#1F7A58] border border-[#299B72]/45 font-mono-badge text-[11px] font-bold shadow-2xs transition hover:brightness-95 focus:outline-none"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-[#299B72]" />
                        <span>[Từ tài liệu gốc • Trang 14]</span>
                        <Info className="h-3 w-3 text-[#299B72]" />
                      </span>

                      <div
                        role="tooltip"
                        className="pointer-events-none invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-150 absolute left-0 bottom-full mb-2.5 w-64 sm:w-72 z-30 rounded-xl bg-[#25233A] text-white p-3 text-xs leading-relaxed shadow-lg"
                      >
                        <div className="font-heading font-bold text-[#7CE3BE] mb-0.5">
                          Trích xuất nguyên bản • Trang 14
                        </div>
                        Nội dung được đối chiếu trực tiếp từ đoạn 2, trang 14 của tài liệu bạn tải lên. Bấm vào để mở trang gốc kiểm chứng — đảm bảo 0% ảo giác AI.
                        <span className="absolute left-5 top-full border-[6px] border-transparent border-t-[#25233A]" />
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-[#25233A] leading-relaxed">
                      Lạm phát chi phí đẩy xảy ra khi chi phí sản xuất đầu vào (nguyên liệu, năng lượng, tiền lương) tăng lên, làm đường tổng cung ngắn hạn dịch chuyển sang trái khiến mức giá chung tăng trong khi sản lượng sụt giảm.
                    </p>
                  </div>

                  {/* Purple Enrichment Badge + Hover Tooltip */}
                  <div className="rounded-xl bg-[#F4F0FF]/65 border border-[#DDD4FA] p-3.5 space-y-2 overflow-visible">
                    <div className="relative inline-block group">
                      <span
                        tabIndex={0}
                        className="cursor-help inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F4F0FF] text-[#6C55C7] border border-[#C4B5FD] font-mono-badge text-[11px] font-bold shadow-2xs transition hover:bg-[#EAE3FF] focus:outline-none"
                      >
                        <Sparkles className="h-3 w-3 text-[#6C55C7]" />
                        <span>[Lumi Mở rộng • Ví dụ thực tế]</span>
                        <Info className="h-3 w-3 text-[#6C55C7]" />
                      </span>

                      <div
                        role="tooltip"
                        className="pointer-events-none invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-150 absolute left-0 bottom-full mb-2.5 w-64 sm:w-72 z-30 rounded-xl bg-[#25233A] text-white p-3 text-xs leading-relaxed shadow-lg"
                      >
                        <div className="font-heading font-bold text-[#D2C9F0] mb-0.5">
                          Tri thức bổ trợ thực tiễn từ AI
                        </div>
                        Ví dụ liên hệ đời sống do LumiNote gợi mở thêm để bạn dễ hiểu bài. Được đóng khung màu tím tách biệt để không nhầm với định nghĩa trong sách giáo khoa.
                        <span className="absolute left-5 top-full border-[6px] border-transparent border-t-[#25233A]" />
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-[#585472] leading-relaxed">
                      Khi giá xăng dầu và cước vận tải biển tăng đột biến, chi phí vận chuyển nông sản từ vùng trồng đến siêu thị đội lên, kéo theo giá bán lẻ thực phẩm tăng dù nhu cầu tiêu dùng không đổi.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          6. TESTIMONIALS SECTION
         ===================================================================== */}
      <section
        id="testimonials"
        className="py-16 sm:py-20 px-4 sm:px-6 bg-white border-y border-[#E6E2F2]"
      >
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2.5">
            <span className="font-mono-badge text-xs font-semibold uppercase tracking-wider text-[#6C55C7]">
              Phản hồi thực tế
            </span>
            <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-[#25233A]">
              Được tin dùng bởi người học, giảng viên và phụ huynh
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, idx) => (
              <div
                key={idx}
                className="lumi-card p-6 sm:p-7 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center gap-1 text-[#E6A23C]">
                    {Array.from({ length: 5 }).map((_, s) => (
                      <Star key={s} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-[#25233A] leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>

                <div className="pt-4 border-t border-[#F1EFFA] flex items-center justify-between gap-2">
                  <div>
                    <div className="font-heading text-sm font-bold text-[#25233A]">
                      {t.name}
                    </div>
                    <div className="text-xs text-[#7C7896]">{t.role}</div>
                  </div>
                  <span
                    className={`font-heading text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0 ${t.badgeCls}`}
                  >
                    {t.badge}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          7. FLEXIBLE PRICING SECTION
         ===================================================================== */}
      <section
        id="pricing"
        className="py-16 sm:py-20 px-4 sm:px-6 max-w-7xl mx-auto w-full"
      >
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2.5">
          <span className="font-mono-badge text-xs font-semibold uppercase tracking-wider text-[#6C55C7]">
            Bảng giá linh hoạt
          </span>
          <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-[#25233A]">
            Chi phí hợp lý cho từng nhu cầu học &amp; dạy
          </h2>
          <p className="text-sm sm:text-base text-[#585472]">
            Bắt đầu trải nghiệm miễn phí ngay hôm nay, nâng cấp linh hoạt khi bạn cần mở khóa toàn bộ sức mạnh AI.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {/* TIER 1: GÓI KHỞI ĐẦU */}
          <div className="rounded-2xl bg-white border border-[#E6E2F2] p-7 flex flex-col justify-between gap-6 shadow-xs hover:border-[#D2C9F0] transition">
            <div className="space-y-5">
              <div className="space-y-2">
                <span className="inline-block font-mono-badge text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#FAF9FE] text-[#585472] border border-[#E6E2F2]">
                  Trải nghiệm cơ bản
                </span>
                <h3 className="font-heading text-xl font-bold text-[#25233A]">
                  Gói Khởi đầu
                </h3>
                <p className="text-xs sm:text-sm text-[#6E6A89] leading-relaxed">
                  Dành cho trải nghiệm cơ bản, làm quen với phương pháp học chủ động có trích dẫn nguồn.
                </p>
              </div>

              <div className="pt-2 border-t border-[#F1EFFA] flex items-baseline gap-1.5">
                <span className="font-heading text-3xl sm:text-4xl font-extrabold text-[#25233A]">
                  0đ
                </span>
                <span className="text-xs font-medium text-[#7C7896]">/ tháng</span>
              </div>

              <ul className="space-y-3 text-xs sm:text-sm text-[#25233A]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#299B72] mt-0.5 shrink-0" />
                  <span>
                    Giới hạn <strong>3 tài liệu / tháng</strong> (PDF, Word, PowerPoint, Ảnh)
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#299B72] mt-0.5 shrink-0" />
                  <span>Đề cương Cornell 2 cột &amp; Mindmap kèm trích dẫn RAG</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#299B72] mt-0.5 shrink-0" />
                  <span>Tạo bộ Flashcard &amp; câu hỏi trắc nghiệm cơ bản</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#299B72] mt-0.5 shrink-0" />
                  <span>Liên kết miễn phí cổng Phụ huynh đồng hành có phân quyền</span>
                </li>
              </ul>
            </div>

            <Button
              variant="outline"
              size="lg"
              className="w-full"
              onClick={() => onGoToRole("student")}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Bắt đầu miễn phí
            </Button>
          </div>

          {/* TIER 2: GÓI SINH VIÊN PRO (HIGHLIGHTED) */}
          <div className="relative rounded-2xl bg-white border-2 border-[#6C55C7] ring-4 ring-[#6C55C7]/10 p-7 flex flex-col justify-between gap-6 shadow-md lg:-translate-y-1.5 transition">
            <div className="absolute -top-3.5 left-6 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#6C55C7] text-white font-heading text-[11px] font-bold shadow-xs">
              <Sparkles className="h-3 w-3 text-white" />
              <span>Được chọn nhiều nhất</span>
            </div>

            <div className="space-y-5 pt-1">
              <div className="space-y-2">
                <span className="inline-block font-mono-badge text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#F4F0FF] text-[#6C55C7] border border-[#DDD4FA]">
                  Ôn thi toàn diện
                </span>
                <h3 className="font-heading text-xl font-bold text-[#25233A]">
                  Gói Sinh viên Pro
                </h3>
                <p className="text-xs sm:text-sm text-[#6E6A89] leading-relaxed">
                  Mở khóa không giới hạn bộ công cụ ghi nhớ dài hạn, Lumi AI Tutor, Podcast 2 MC và luyện nói Feynman.
                </p>
              </div>

              <div className="pt-2 border-t border-[#F1EFFA] flex items-baseline gap-1.5">
                <span className="font-heading text-3xl sm:text-4xl font-extrabold text-[#6C55C7]">
                  49.000đ
                </span>
                <span className="text-xs font-medium text-[#7C7896]">/ tháng</span>
              </div>

              <ul className="space-y-3 text-xs sm:text-sm text-[#25233A]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#6C55C7] mt-0.5 shrink-0" />
                  <span>
                    <strong>Không giới hạn</strong> tài liệu tải lên &amp; OCR ảnh chụp vở viết
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#6C55C7] mt-0.5 shrink-0" />
                  <span>
                    <strong>Không giới hạn Flashcard FSRS</strong> &amp; Lumi AI Tutor theo tài liệu
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#6C55C7] mt-0.5 shrink-0" />
                  <span>
                    Nghe không giới hạn <strong>Podcast 2 MC</strong> (Hoàng Nam &amp; Khánh Nhi)
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#6C55C7] mt-0.5 shrink-0" />
                  <span>
                    <strong>Luyện nói Feynman</strong> &amp; chỉnh sửa không giới hạn kết quả AI
                  </span>
                </li>
              </ul>
            </div>

            <Button
              variant="primary"
              size="lg"
              className="w-full"
              onClick={() => onGoToRole("student")}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Nâng cấp Sinh viên Pro
            </Button>
          </div>

          {/* TIER 3: GÓI GIẢNG VIÊN */}
          <div className="rounded-2xl bg-white border border-[#E6E2F2] p-7 flex flex-col justify-between gap-6 shadow-xs hover:border-[#6C55C7]/45 transition">
            <div className="space-y-5">
              <div className="space-y-2">
                <span className="inline-block font-mono-badge text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#EAF7F2] text-[#1F7A58] border border-[#B8E6D4]">
                  Giảng dạy &amp; Quản lý lớp
                </span>
                <h3 className="font-heading text-xl font-bold text-[#25233A]">
                  Gói Giảng viên
                </h3>
                <p className="text-xs sm:text-sm text-[#6E6A89] leading-relaxed">
                  Tự động hóa chuẩn bị bài giảng, xây dựng ngân hàng câu hỏi và theo dõi kết quả học tập của lớp.
                </p>
              </div>

              <div className="pt-2 border-t border-[#F1EFFA] flex items-baseline gap-1.5">
                <span className="font-heading text-3xl sm:text-4xl font-extrabold text-[#25233A]">
                  99.000đ
                </span>
                <span className="text-xs font-medium text-[#7C7896]">/ tháng</span>
              </div>

              <ul className="space-y-3 text-xs sm:text-sm text-[#25233A]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#299B72] mt-0.5 shrink-0" />
                  <span>Bao gồm toàn bộ tính năng của Gói Sinh viên Pro</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#299B72] mt-0.5 shrink-0" />
                  <span>
                    Mở khóa <strong>Studio Slide .pptx</strong> kèm kịch bản diễn giả &amp; Q&amp;A
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#299B72] mt-0.5 shrink-0" />
                  <span>
                    Tạo <strong>ma trận đề thi Bloom</strong>, giao bài tập &amp; xuất Word (.docx)
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#299B72] mt-0.5 shrink-0" />
                  <span>
                    <strong>Bản đồ lỗ hổng lớp học</strong> &amp; phân tích nội dung cần củng cố
                  </span>
                </li>
              </ul>
            </div>

            <Button
              variant="secondary"
              size="lg"
              className="w-full"
              onClick={() => onGoToRole("lecturer")}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Chọn Gói Giảng viên
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}

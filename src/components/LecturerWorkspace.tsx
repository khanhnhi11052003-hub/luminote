"use client";

import React, { useRef, useState } from "react";
import {
  Upload,
  Presentation,
  FileSpreadsheet,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  FileDown,
  Users,
  CheckCircle2,
  MessageSquareWarning,
  Loader2,
  SlidersHorizontal,
} from "lucide-react";
import { SlideDeck, StudyNotebook } from "@/types/luminote";
import { exportSlideDeckToPptx } from "@/lib/pptx-export";
import { BloomDistribution, exportBloomExamToDocx } from "@/lib/docx-export";

interface LecturerWorkspaceProps {
  notebook: StudyNotebook;
  onOpenUpload: () => void;
}

interface HeatmapChapter {
  id: string;
  chapter: string;
  concept: string;
  missRate: number;
  level: "solid" | "review" | "critical";
  note: string;
}

const SAMPLE_HEATMAP: HeatmapChapter[] = [
  {
    id: "hm_1",
    chapter: "Chương 1",
    concept: "3 dòng chảy & Dữ liệu thời gian thực",
    missRate: 12,
    level: "solid",
    note: "88% lớp nắm vững",
  },
  {
    id: "hm_2",
    chapter: "Chương 2",
    concept: "Hiệu ứng Roi da (Bullwhip Effect)",
    missRate: 38,
    level: "review",
    note: "38% nhầm lẫn nguyên nhân gom đơn theo lô",
  },
  {
    id: "hm_3",
    chapter: "Chương 3",
    concept: "Định giá nền tảng số",
    missRate: 68,
    level: "critical",
    note: "68% sinh viên đang nhầm lẫn ở Chương 3: Định giá nền tảng số",
  },
  {
    id: "hm_4",
    chapter: "Chương 4",
    concept: "Mô hình VMI & Chi phí tồn kho",
    missRate: 22,
    level: "solid",
    note: "78% lớp làm đúng bài tập VMI",
  },
];

interface OralDefenseRecord {
  id: string;
  studentName: string;
  studentId: string;
  essayTitle: string;
  submittedAt: string;
  understandingScore: number;
  status: "verified" | "warning";
  questions: { q: string; summary: string }[];
}

const SAMPLE_ORAL_DEFENSES: OralDefenseRecord[] = [
  {
    id: "od_1",
    studentName: "Nguyễn Minh Anh",
    studentId: "SV2026014",
    essayTitle: "Phân tích mô hình VMI tại chuỗi bán lẻ FMCG Việt Nam",
    submittedAt: "Hôm nay, 14:20",
    understandingScore: 92,
    status: "verified",
    questions: [
      {
        q: "Vì sao dữ liệu POS thời gian thực giúp cắt giảm hiệu ứng Roi da?",
        summary: "Trả lời mạch lạc, nêu đúng cơ chế loại bỏ độ trễ dự báo giữa các cấp trung gian.",
      },
      {
        q: "Nếu nhà cung cấp nhỏ chưa có ERP thì áp dụng VMI thế nào?",
        summary: "Đề xuất dùng cổng web/API đồng bộ tồn kho chi phí thấp — sát thực tế.",
      },
      {
        q: "Rủi ro lớn nhất khi chia sẻ dữ liệu bán hàng cho đối tác?",
        summary: "Chỉ ra đúng vấn đề bảo mật SKU và thỏa thuận NDA.",
      },
    ],
  },
  {
    id: "od_2",
    studentName: "Trần Quốc Bảo",
    studentId: "SV2026089",
    essayTitle: "Chiến lược định giá nền tảng số & Hiệu ứng mạng lưới",
    submittedAt: "Hôm nay, 11:05",
    understandingScore: 35,
    status: "warning",
    questions: [
      {
        q: "Trong bài bạn viết về trợ giá chéo (Cross-subsidization), bên nào được trợ giá?",
        summary: "Lúng túng, giải thích ngược với nội dung đã viết trong tiểu luận.",
      },
      {
        q: "Điểm khác biệt giữa chi phí biên bằng 0 và chi phí cố định ban đầu?",
        summary: "Không trả lời được số liệu minh họa mà chính bài nộp đã trích dẫn.",
      },
      {
        q: "Cho một ví dụ nền tảng hai phía tại Việt Nam?",
        summary: "Trả lời chung chung, có dấu hiệu dùng AI viết hộ phần lớn bài.",
      },
    ],
  },
  {
    id: "od_3",
    studentName: "Lê Thảo Vy",
    studentId: "SV2026042",
    essayTitle: "Ứng dụng Just-In-Time kết hợp IoT trong kho vận",
    submittedAt: "Hôm qua, 20:45",
    understandingScore: 88,
    status: "verified",
    questions: [
      {
        q: "Khi cảng biển tắc nghẽn, JIT thuần túy gặp rủi ro gì?",
        summary: "Phân tích tốt sự đánh đổi giữa tinh gọn (Lean) và tồn kho đệm (Just-In-Case).",
      },
      {
        q: "Cảm biến IoT giúp gì cho việc kiểm soát hàng cận date?",
        summary: "Nêu rõ cảnh báo nhiệt độ và FIFO tự động.",
      },
      {
        q: "Ví dụ doanh nghiệp Việt Nam nào làm tốt mô hình này?",
        summary: "Dẫn chứng chính xác hệ thống DMS của Vinamilk.",
      },
    ],
  },
];

export function LecturerWorkspace({
  notebook,
  onOpenUpload,
}: LecturerWorkspaceProps) {
  const bloomRef = useRef<HTMLDivElement>(null);
  const defenseRef = useRef<HTMLDivElement>(null);

  const [exportingSlide, setExportingSlide] = useState(false);
  const [exportingWeakSlide, setExportingWeakSlide] = useState(false);
  const [exportingDocx, setExportingDocx] = useState(false);

  // Bloom sliders (default 30 / 30 / 25 / 15)
  const [dist, setDist] = useState<BloomDistribution>({
    remember: 30,
    understand: 30,
    apply: 25,
    analyze: 15,
  });
  const [totalQuestions, setTotalQuestions] = useState(40);
  const [examCodes, setExamCodes] = useState(4);

  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    SAMPLE_ORAL_DEFENSES[0].id
  );

  const totalPct =
    dist.remember + dist.understand + dist.apply + dist.analyze;

  const handleExportOneClickSlide = async () => {
    setExportingSlide(true);
    try {
      await exportSlideDeckToPptx(notebook.slideDeck);
    } finally {
      setExportingSlide(false);
    }
  };

  const handleExportWeakReviewSlides = async () => {
    setExportingWeakSlide(true);
    try {
      const reviewDeck: SlideDeck = {
        title: "Ôn tập Chương 3: Định giá nền tảng số (Lớp KTS-01)",
        subtitle: "3 Slide củng cố phần 68% sinh viên đang nhầm lẫn",
        slides: [
          {
            id: "weak_1",
            title: "Ôn tập trọng tâm: Định giá nền tảng số",
            subtitle: "Giải đáp điểm 68% lớp KTS-01 còn nhầm lẫn",
            bullets: [],
            speakerNotes:
              "Thầy cô dùng 5 phút đầu giờ để nhắc lại cấu trúc nền tảng hai phía và lý do không thu phí đồng đều.",
            layout: "title",
          },
          {
            id: "weak_2",
            title: "1. Trợ giá chéo (Subsidy Side vs. Money Side)",
            subtitle: "Bên nào được miễn phí, bên nào trả tiền?",
            bullets: [
              "Bên nhạy cảm với giá (Người mua / Người xem) → Được trợ giá hoặc miễn phí.",
              "Bên có giá trị cao từ mạng lưới (Nhà bán / Nhà quảng cáo) → Trả phí chính.",
              "Mục tiêu: Kích hoạt Hiệu ứng mạng lưới chéo nhanh nhất.",
            ],
            speakerNotes: "Lấy ví dụ Shopee miễn phí người mua nhưng thu phí hoa hồng người bán.",
            layout: "content",
          },
          {
            id: "weak_3",
            title: "2. Bài tập nhanh kiểm tra lại hiểu bài",
            subtitle: "Câu hỏi thảo luận 2 phút tại lớp",
            bullets: [
              "Nếu Grab thu phí cao với hành khách nhưng miễn phí tài xế, điều gì xảy ra?",
              "Khi nào nền tảng chuyển từ giai đoạn 'đốt tiền trợ giá' sang 'tối ưu lợi nhuận'?",
            ],
            speakerNotes: "Mời 2 sinh viên trả lời nhanh để kiểm tra mức độ nắm bài của lớp.",
            layout: "summary",
          },
        ],
        predictedQA: [],
      };
      await exportSlideDeckToPptx(reviewDeck);
    } finally {
      setExportingWeakSlide(false);
    }
  };

  const handleExportDocx = async () => {
    setExportingDocx(true);
    try {
      await exportBloomExamToDocx({
        notebook,
        distribution: dist,
        totalQuestions,
        examCodes,
      });
    } finally {
      setExportingDocx(false);
    }
  };

  const selectedDefense =
    SAMPLE_ORAL_DEFENSES.find((s) => s.id === selectedStudentId) ||
    SAMPLE_ORAL_DEFENSES[0];

  const cRemember = Math.round((totalQuestions * dist.remember) / 100);
  const cUnderstand = Math.round((totalQuestions * dist.understand) / 100);
  const cApply = Math.round((totalQuestions * dist.apply) / 100);
  const cAnalyze = Math.max(0, totalQuestions - cRemember - cUnderstand - cApply);

  return (
    <div className="space-y-8">
      {/* ===================================================================
          1. BẢNG ĐIỀU KHIỂN "1 CHẠM" (ZERO-PROMPT ACTION BAR)
         =================================================================== */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-sm font-extrabold uppercase tracking-wider text-[#1E3A5F]">
            Bảng điều khiển &ldquo;1 chạm&rdquo; (Không cần viết Prompt)
          </h2>
          <span className="font-mono-badge text-xs text-[#0D9488] font-semibold">
            Zero-Prompt UI
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={onOpenUpload}
            className="lumi-card-interactive p-5 sm:p-6 text-left flex items-center gap-4 border-l-4 border-l-[#0D9488]"
          >
            <div className="h-12 w-12 rounded-xl bg-[#ECFDF5] text-[#0D9488] flex items-center justify-center shrink-0">
              <Upload className="h-5 w-5" />
            </div>
            <div>
              <div className="font-heading text-sm font-bold text-[#1E3A5F]">
                1. Tải giáo trình / Bài giảng
              </div>
              <div className="text-xs text-[#64748B] mt-1">
                PDF, Word, Slide có sẵn
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={handleExportOneClickSlide}
            disabled={exportingSlide}
            className="lumi-card-interactive p-5 sm:p-6 text-left flex items-center gap-4 border-l-4 border-l-[#F59E0B]"
          >
            <div className="h-12 w-12 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center shrink-0">
              {exportingSlide ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Presentation className="h-5 w-5" />
              )}
            </div>
            <div>
              <div className="font-heading text-sm font-bold text-[#1E3A5F]">
                2. Tạo Slide giảng dạy (1 chạm)
              </div>
              <div className="text-xs text-[#64748B] mt-1">
                Xuất ngay file .pptx chuẩn
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              bloomRef.current?.scrollIntoView({ behavior: "smooth" })
            }
            className="lumi-card-interactive p-5 sm:p-6 text-left flex items-center gap-4 border-l-4 border-l-[#1E3A5F]"
          >
            <div className="h-12 w-12 rounded-xl bg-[#EFF6FF] text-[#1E3A5F] flex items-center justify-center shrink-0">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <div className="font-heading text-sm font-bold text-[#1E3A5F]">
                3. Sinh Ngân hàng đề (Bloom)
              </div>
              <div className="text-xs text-[#64748B] mt-1">
                Kéo thanh trượt &amp; xuất Word
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              defenseRef.current?.scrollIntoView({ behavior: "smooth" })
            }
            className="lumi-card-interactive p-5 sm:p-6 text-left flex items-center gap-4 border-l-4 border-l-[#0F766E]"
          >
            <div className="h-12 w-12 rounded-xl bg-[#ECFDF5] text-[#0F766E] flex items-center justify-center shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="font-heading text-sm font-bold text-[#1E3A5F]">
                4. Kiểm tra chống sao chép
              </div>
              <div className="text-xs text-[#64748B] mt-1">
                AI Oral Defense 2 phút
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* ===================================================================
          2. PHÂN TÍCH LỖ HỔNG LỚP HỌC (CLASS GAP HEATMAP)
         =================================================================== */}
      <section className="lumi-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#1E3A5F] text-white flex items-center justify-center">
              <Users className="h-5 w-5 text-[#F59E0B]" />
            </div>
            <div>
              <h2 className="font-heading text-base sm:text-lg font-extrabold text-[#1E3A5F]">
                Phân tích Lỗ hổng Lớp học — Lớp KTS-01 (45 Sinh viên)
              </h2>
              <p className="text-xs sm:text-sm text-[#475569]">
                Tổng hợp tự động từ bài luyện tập Quiz &amp; Flashcard của sinh viên
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportWeakReviewSlides}
            disabled={exportingWeakSlide}
            className="lumi-btn inline-flex items-center gap-2 px-4 py-2 bg-[#F59E0B] hover:bg-[#D97706] text-[#1E3A5F] font-heading text-xs sm:text-sm font-extrabold shadow-sm"
          >
            {exportingWeakSlide ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Tạo nhanh 3 slide ôn tập phần lớp đang yếu
          </button>
        </div>

        {/* Highlight Alert */}
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 flex items-center gap-2.5 text-xs sm:text-sm text-rose-900">
          <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0" />
          <span>
            <strong>Cảnh báo trọng tâm:</strong> 68% sinh viên đang nhầm lẫn ở{" "}
            <strong>Chương 3: Định giá nền tảng số</strong>. Nên dành 5–10 phút đầu buổi tới để giải đáp lại phần Trợ giá chéo.
          </span>
        </div>

        {/* Heatmap Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {SAMPLE_HEATMAP.map((item) => {
            const palette =
              item.level === "critical"
                ? {
                    badge: "bg-rose-100 text-rose-800 border-rose-300",
                    bar: "bg-gradient-to-r from-orange-500 to-rose-600",
                    label: "Hổng nặng",
                  }
                : item.level === "review"
                  ? {
                      badge: "bg-amber-100 text-amber-800 border-amber-300",
                      bar: "bg-amber-500",
                      label: "Cần ôn",
                    }
                  : {
                      badge: "bg-emerald-100 text-emerald-800 border-emerald-300",
                      bar: "bg-emerald-500",
                      label: "Vững",
                    };

            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-heading text-sm font-bold text-[#1E3A5F]">
                    {item.chapter}: {item.concept}
                  </span>
                  <span
                    className={`font-mono-badge text-[11px] font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${palette.badge}`}
                  >
                    {item.missRate}% sai • {palette.label}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${palette.bar}`}
                    style={{ width: `${item.missRate}%` }}
                  />
                </div>
                <p className="text-xs text-[#475569]">{item.note}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ===================================================================
          3. TRÌNH TẠO ĐỀ THI THEO THANG BLOOM (SLIDERS + MATRIX + .DOCX)
         =================================================================== */}
      <section ref={bloomRef} className="lumi-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#0D9488] text-white flex items-center justify-center">
              <SlidersHorizontal className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-heading text-base sm:text-lg font-extrabold text-[#1E3A5F]">
                Trình tạo Đề thi theo Thang Bloom (Không cần gõ chữ)
              </h2>
              <p className="text-xs sm:text-sm text-[#475569]">
                Kéo thanh trượt chọn tỷ lệ mức độ tư duy, số mã đề trộn sẵn và xuất Word
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportDocx}
            disabled={exportingDocx}
            className="lumi-btn inline-flex items-center gap-2 px-4 py-2.5 bg-[#0D9488] hover:bg-[#0F766E] text-white font-heading text-xs sm:text-sm font-bold shadow-sm"
          >
            {exportingDocx ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileDown className="h-4 w-4" />
            )}
            Xuất file Word (.docx)
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: 4 Bloom Sliders + Exam Codes */}
          <div className="lg:col-span-6 space-y-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-heading font-bold text-[#1E3A5F]">
                Tỷ lệ phân bổ 4 mức độ Bloom
              </span>
              <span
                className={`font-mono-badge font-bold px-2 py-0.5 rounded-full ${
                  totalPct === 100
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                Tổng: {totalPct}% {totalPct !== 100 && "(Nên chỉnh về 100%)"}
              </span>
            </div>

            {[
              { key: "remember" as const, label: "Nhận biết", color: "accent-[#0D9488]" },
              { key: "understand" as const, label: "Thông hiểu", color: "accent-[#1D4ED8]" },
              { key: "apply" as const, label: "Vận dụng", color: "accent-[#F59E0B]" },
              { key: "analyze" as const, label: "Vận dụng cao", color: "accent-[#1E3A5F]" },
            ].map((item) => (
              <div
                key={item.key}
                className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3 flex items-center gap-3"
              >
                <span className="font-heading text-xs font-bold text-[#1E3A5F] w-28 shrink-0">
                  {item.label}
                </span>
                <input
                  type="range"
                  min={0}
                  max={70}
                  step={5}
                  value={dist[item.key]}
                  onChange={(e) =>
                    setDist((prev) => ({
                      ...prev,
                      [item.key]: Number(e.target.value),
                    }))
                  }
                  className={`flex-1 ${item.color}`}
                />
                <span className="font-mono-badge text-xs font-extrabold text-[#0D9488] w-12 text-right">
                  {dist[item.key]}%
                </span>
              </div>
            ))}

            {/* Selectors for Total Questions & Exam Codes */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3">
                <span className="block text-[11px] font-heading font-bold text-[#64748B] mb-1.5">
                  Số lượng mã đề trộn sẵn
                </span>
                <div className="flex gap-1.5">
                  {[2, 4, 6].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setExamCodes(n)}
                      className={`flex-1 py-1.5 rounded-lg font-mono-badge text-xs font-bold transition ${
                        examCodes === n
                          ? "bg-[#1E3A5F] text-white"
                          : "bg-white border border-slate-200 text-[#1E3A5F]"
                      }`}
                    >
                      {n} mã
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3">
                <span className="block text-[11px] font-heading font-bold text-[#64748B] mb-1.5">
                  Tổng số câu hỏi / đề
                </span>
                <div className="flex gap-1.5">
                  {[20, 40, 60].map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setTotalQuestions(q)}
                      className={`flex-1 py-1.5 rounded-lg font-mono-badge text-xs font-bold transition ${
                        totalQuestions === q
                          ? "bg-[#0D9488] text-white"
                          : "bg-white border border-slate-200 text-[#1E3A5F]"
                      }`}
                    >
                      {q} câu
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Exam Matrix Preview Table */}
          <div className="lg:col-span-6 rounded-xl border border-slate-200 overflow-hidden bg-white">
            <div className="px-4 py-3 bg-[#1E3A5F] text-white flex items-center justify-between">
              <span className="font-heading text-xs sm:text-sm font-bold">
                Xem trước Ma trận đề thi ({examCodes} mã đề trộn sẵn)
              </span>
              <span className="font-mono-badge text-xs text-[#F59E0B] font-bold">
                {totalQuestions} câu
              </span>
            </div>
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-slate-200 text-[#1E3A5F] font-heading">
                  <th className="px-4 py-2.5">Mức độ Bloom</th>
                  <th className="px-4 py-2.5 text-center">Tỷ lệ</th>
                  <th className="px-4 py-2.5 text-right">Số câu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="px-4 py-2.5 font-medium">1. Nhận biết</td>
                  <td className="px-4 py-2.5 text-center font-mono-badge">{dist.remember}%</td>
                  <td className="px-4 py-2.5 text-right font-mono-badge font-bold text-[#0D9488]">{cRemember} câu</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-medium">2. Thông hiểu</td>
                  <td className="px-4 py-2.5 text-center font-mono-badge">{dist.understand}%</td>
                  <td className="px-4 py-2.5 text-right font-mono-badge font-bold text-[#1D4ED8]">{cUnderstand} câu</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-medium">3. Vận dụng</td>
                  <td className="px-4 py-2.5 text-center font-mono-badge">{dist.apply}%</td>
                  <td className="px-4 py-2.5 text-right font-mono-badge font-bold text-[#D97706]">{cApply} câu</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-medium">4. Vận dụng cao</td>
                  <td className="px-4 py-2.5 text-center font-mono-badge">{dist.analyze}%</td>
                  <td className="px-4 py-2.5 text-right font-mono-badge font-bold text-[#1E3A5F]">{cAnalyze} câu</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ===================================================================
          4. XÁC THỰC HIỂU BÀI CHỐNG SAO CHÉP (AI ORAL DEFENSE)
         =================================================================== */}
      <section ref={defenseRef} className="lumi-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#1E3A5F] text-white flex items-center justify-center">
              <ShieldCheck className="h-5 w-5 text-[#F59E0B]" />
            </div>
            <div>
              <h2 className="font-heading text-base sm:text-lg font-extrabold text-[#1E3A5F]">
                Xác thực Hiểu bài Chống sao chép (AI Oral Defense)
              </h2>
              <p className="text-xs sm:text-sm text-[#475569]">
                Mỗi sinh viên nộp tiểu luận đều trải qua &ldquo;Bảo vệ nhanh 2 phút&rdquo; với Lumi để đo độ hiểu thật
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Student Submissions List */}
          <div className="lg:col-span-5 space-y-2.5">
            {SAMPLE_ORAL_DEFENSES.map((item) => {
              const isSelected = item.id === selectedDefense.id;
              const isVerified = item.status === "verified";
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedStudentId(item.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                    isSelected
                      ? "border-[#0D9488] bg-[#ECFDF5]/50 shadow-xs"
                      : "border-slate-200 bg-white hover:border-[#0D9488]/50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-heading text-sm font-bold text-[#1E3A5F]">
                      {item.studentName}
                    </span>
                    <span
                      className={`font-mono-badge text-[11px] font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 ${
                        isVerified
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-900 border border-amber-300"
                      }`}
                    >
                      {isVerified ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <MessageSquareWarning className="h-3 w-3" />
                      )}
                      {item.understandingScore}% —{" "}
                      {isVerified ? "Tự làm" : "Cần hỏi thêm"}
                    </span>
                  </div>
                  <p className="text-xs text-[#475569] mt-1 line-clamp-1">
                    {item.essayTitle}
                  </p>
                  <div className="font-mono-badge text-[10px] text-[#64748B] mt-1.5">
                    {item.studentId} • Đã bảo vệ nhanh 2 phút với Lumi • {item.submittedAt}
                  </div>
                </button>
              );
            })}
          </div>

          {/* 3 Probing Questions Lumi Asked */}
          <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-mono-badge text-[11px] font-bold uppercase text-[#0D9488]">
                  Biên bản 3 câu hỏi vặn của Lumi
                </span>
                <h3 className="font-heading text-base font-bold text-[#1E3A5F]">
                  {selectedDefense.studentName} ({selectedDefense.studentId})
                </h3>
              </div>

              <span
                className={`font-mono-badge text-xs font-extrabold px-3 py-1 rounded-full ${
                  selectedDefense.status === "verified"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-rose-100 text-rose-800"
                }`}
              >
                Hiểu thật: {selectedDefense.understandingScore}%
              </span>
            </div>

            <div className="space-y-2.5">
              {selectedDefense.questions.map((qa, i) => (
                <div
                  key={i}
                  className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-1"
                >
                  <p className="font-heading text-xs sm:text-sm font-bold text-[#1E3A5F]">
                    Câu {i + 1}: {qa.q}
                  </p>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    <strong className="text-[#0D9488]">Đánh giá phản hồi:</strong>{" "}
                    {qa.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

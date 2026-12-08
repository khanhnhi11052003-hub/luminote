"use client";

import React, { useState } from "react";
import {
  LayoutDashboard,
  BookMarked,
  FolderOpen,
  Sparkles,
  FileSpreadsheet,
  ClipboardCheck,
  BarChart3,
  Upload,
  Presentation,
  ShieldCheck,
  AlertTriangle,
  FileDown,
  Users,
  CheckCircle2,
  MessageSquareWarning,
  Loader2,
  SlidersHorizontal,
  FileText,
} from "lucide-react";
import { SlideDeck, StudyNotebook } from "@/types/luminote";
import { exportSlideDeckToPptx } from "@/lib/pptx-export";
import { BloomDistribution, exportBloomExamToDocx } from "@/lib/docx-export";
import { SlideStudio } from "@/components/SlideStudio";

type TeacherSection =
  | "overview"
  | "courses"
  | "documents"
  | "lesson_gen"
  | "question_bank"
  | "quiz_mgmt"
  | "analytics";

interface LecturerWorkspaceProps {
  notebooks: StudyNotebook[];
  notebook: StudyNotebook;
  onSelectNotebook: (id: string) => void;
  onOpenUpload: () => void;
}

const SAMPLE_COURSES = [
  {
    id: "c_kts01",
    code: "KTS-01",
    name: "Quản trị Chuỗi cung ứng & Kinh tế số",
    students: 45,
    completion: 78,
    status: "Đang giảng dạy",
  },
  {
    id: "c_ktqt02",
    code: "KTQT-02",
    name: "Kinh tế Quốc tế & Chính sách Thương mại",
    students: 52,
    completion: 64,
    status: "Đang giảng dạy",
  },
  {
    id: "c_ptdl03",
    code: "PTDL-03",
    name: "Phân tích Dữ liệu Kinh doanh ứng dụng",
    students: 38,
    completion: 91,
    status: "Sắp thi cuối kỳ",
  },
];

const SAMPLE_HEATMAP = [
  {
    id: "hm_1",
    chapter: "Chương 1",
    concept: "3 dòng chảy & Dữ liệu thời gian thực",
    missRate: 12,
    level: "solid" as const,
    note: "88% lớp nắm vững",
  },
  {
    id: "hm_2",
    chapter: "Chương 2",
    concept: "Hiệu ứng Roi da (Bullwhip Effect)",
    missRate: 38,
    level: "review" as const,
    note: "38% nhầm lẫn nguyên nhân gom đơn theo lô",
  },
  {
    id: "hm_3",
    chapter: "Chương 3",
    concept: "Định giá nền tảng số",
    missRate: 68,
    level: "critical" as const,
    note: "68% sinh viên đang nhầm lẫn ở Chương 3: Định giá nền tảng số",
  },
  {
    id: "hm_4",
    chapter: "Chương 4",
    concept: "Mô hình VMI & Chi phí tồn kho",
    missRate: 22,
    level: "solid" as const,
    note: "78% lớp làm đúng bài tập VMI",
  },
];

const SAMPLE_ORAL_DEFENSES = [
  {
    id: "od_1",
    studentName: "Nguyễn Khánh Nhi",
    studentId: "SV2026014",
    essayTitle: "Phân tích mô hình VMI tại chuỗi bán lẻ FMCG Việt Nam",
    submittedAt: "Hôm nay, 14:20",
    understandingScore: 92,
    status: "verified" as const,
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
    status: "warning" as const,
    questions: [
      {
        q: "Trong bài bạn viết về trợ giá chéo, bên nào được trợ giá?",
        summary: "Lúng túng, giải thích ngược với nội dung đã viết trong tiểu luận.",
      },
      {
        q: "Điểm khác biệt giữa chi phí biên bằng 0 và chi phí cố định ban đầu?",
        summary: "Không giải thích được số liệu minh họa mà chính bài nộp đã trích dẫn.",
      },
      {
        q: "Cho một ví dụ nền tảng hai phía tại Việt Nam?",
        summary: "Trả lời chung chung, cần giảng viên hỏi vấn đáp thêm.",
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
    status: "verified" as const,
    questions: [
      {
        q: "Khi cảng biển tắc nghẽn, JIT thuần túy gặp rủi ro gì?",
        summary: "Phân tích tốt sự đánh đổi giữa tinh gọn (Lean) và tồn kho đệm.",
      },
      {
        q: "Cảm biến IoT giúp gì cho việc kiểm soát hàng cận date?",
        summary: "Nêu rõ cảnh báo nhiệt độ và quy tắc FIFO tự động.",
      },
      {
        q: "Ví dụ doanh nghiệp Việt Nam nào làm tốt mô hình này?",
        summary: "Dẫn chứng chính xác hệ thống DMS của Vinamilk.",
      },
    ],
  },
];

export function LecturerWorkspace({
  notebooks,
  notebook,
  onSelectNotebook,
  onOpenUpload,
}: LecturerWorkspaceProps) {
  const [section, setSection] = useState<TeacherSection>("overview");
  const [exportingSlide, setExportingSlide] = useState(false);
  const [exportingWeakSlide, setExportingWeakSlide] = useState(false);
  const [exportingDocx, setExportingDocx] = useState(false);

  const [dist, setDist] = useState<BloomDistribution>({
    remember: 30,
    understand: 30,
    apply: 25,
    analyze: 15,
  });
  const [totalQuestions, setTotalQuestions] = useState(40);
  const [examCodes, setExamCodes] = useState(4);
  const [selectedStudentId, setSelectedStudentId] = useState(
    SAMPLE_ORAL_DEFENSES[0].id
  );

  const totalPct = dist.remember + dist.understand + dist.apply + dist.analyze;
  const cRemember = Math.round((totalQuestions * dist.remember) / 100);
  const cUnderstand = Math.round((totalQuestions * dist.understand) / 100);
  const cApply = Math.round((totalQuestions * dist.apply) / 100);
  const cAnalyze = Math.max(0, totalQuestions - cRemember - cUnderstand - cApply);

  const selectedDefense =
    SAMPLE_ORAL_DEFENSES.find((s) => s.id === selectedStudentId) ||
    SAMPLE_ORAL_DEFENSES[0];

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
            speakerNotes: "Dành 5 phút đầu giờ nhắc lại cấu trúc nền tảng hai phía.",
            layout: "title",
          },
          {
            id: "weak_2",
            title: "1. Trợ giá chéo (Subsidy Side vs. Money Side)",
            subtitle: "Bên nào miễn phí, bên nào trả tiền?",
            bullets: [
              "Bên nhạy cảm với giá → Được trợ giá hoặc miễn phí.",
              "Bên hưởng lợi lớn từ mạng lưới → Trả phí chính.",
              "Mục tiêu: Kích hoạt Hiệu ứng mạng lưới chéo nhanh nhất.",
            ],
            speakerNotes: "Lấy ví dụ Shopee miễn phí người mua nhưng thu phí người bán.",
            layout: "content",
          },
          {
            id: "weak_3",
            title: "2. Câu hỏi kiểm tra nhanh tại lớp",
            subtitle: "Thảo luận 2 phút",
            bullets: [
              "Nếu Grab thu phí cao hành khách nhưng miễn phí tài xế, điều gì xảy ra?",
              "Khi nào nền tảng chuyển từ trợ giá sang tối ưu lợi nhuận?",
            ],
            speakerNotes: "Mời 2 sinh viên trả lời nhanh để kiểm tra hiểu bài.",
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

  const navItems: {
    id: TeacherSection;
    label: string;
    icon: React.ReactNode;
  }[] = [
    { id: "overview", label: "Tổng quan", icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: "courses", label: "Học phần", icon: <BookMarked className="h-4 w-4" /> },
    { id: "documents", label: "Thư viện", icon: <FolderOpen className="h-4 w-4" /> },
    { id: "lesson_gen", label: "Soạn bài AI", icon: <Sparkles className="h-4 w-4" /> },
    { id: "question_bank", label: "Ngân hàng đề", icon: <FileSpreadsheet className="h-4 w-4" /> },
    { id: "quiz_mgmt", label: "Quản lý Quiz & Oral", icon: <ClipboardCheck className="h-4 w-4" /> },
    { id: "analytics", label: "Phân tích lớp", icon: <BarChart3 className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-6">
      {/* Structured Teacher Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-1" role="tablist">
          {navItems.map((item) => {
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSection(item.id)}
                className={`whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-heading text-xs sm:text-[13px] font-semibold transition ${
                  active
                    ? "bg-[#0F2544] text-white shadow-xs"
                    : "text-[#475569] hover:bg-[#EEF4FB] hover:text-[#0F2544]"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div key={section} className="lumi-tab-panel space-y-6">
        {/* =================================================================
            1. TEACHING OVERVIEW
           ================================================================= */}
        {section === "overview" && (
          <div className="space-y-6">
            {/* KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Học phần phụ trách", value: "3 lớp", sub: "135 sinh viên đang học", bg: "bg-[#EEF4FB]", icon: <BookMarked className="h-5 w-5 text-[#1E3A5F]" /> },
                { label: "Học liệu giảng dạy", value: `${notebooks.length}`, sub: "Giáo trình & Slide đồng bộ", bg: "bg-[#ECFEFF]", icon: <FolderOpen className="h-5 w-5 text-[#0891B2]" /> },
                { label: "Cần xem lại (Oral)", value: "1 bài", sub: "Cảnh báo mức hiểu 35%", bg: "bg-[#F3EEFF]", icon: <ShieldCheck className="h-5 w-5 text-[#7C3AED]" /> },
                { label: "Điểm trung bình lớp", value: "78%", sub: "Lớp KTS-01 (45 SV)", bg: "bg-[#EEF4FB]", icon: <BarChart3 className="h-5 w-5 text-[#1E3A5F]" /> },
              ].map((kpi, i) => (
                <div key={i} className="lumi-card p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-heading font-semibold text-[#64748B]">{kpi.label}</span>
                    <div className={`h-9 w-9 rounded-lg ${kpi.bg} flex items-center justify-center`}>{kpi.icon}</div>
                  </div>
                  <div>
                    <div className="font-mono-badge text-2xl font-extrabold text-[#0F2544]">{kpi.value}</div>
                    <div className="text-xs text-[#64748B] mt-0.5">{kpi.sub}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Zero-Prompt 1-Click Action Bar */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-base font-bold text-[#0F2544]">
                  Tác vụ 1 chạm (Zero-Prompt)
                </h2>
                <span className="font-mono-badge text-xs text-[#7C3AED] font-semibold">
                  Không cần viết câu lệnh AI
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <button
                  type="button"
                  onClick={onOpenUpload}
                  className="lumi-card-interactive p-5 text-left flex items-center gap-3.5"
                >
                  <div className="h-11 w-11 rounded-xl bg-[#EEF4FB] text-[#1E3A5F] flex items-center justify-center shrink-0">
                    <Upload className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-heading text-sm font-bold text-[#0F2544]">Tải giáo trình mới</div>
                    <div className="text-xs text-[#64748B] mt-0.5">PDF, Word, ảnh chụp</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={handleExportOneClickSlide}
                  disabled={exportingSlide}
                  className="lumi-card-interactive p-5 text-left flex items-center gap-3.5"
                >
                  <div className="h-11 w-11 rounded-xl bg-[#ECFEFF] text-[#0891B2] flex items-center justify-center shrink-0">
                    {exportingSlide ? <Loader2 className="h-5 w-5 animate-spin" /> : <Presentation className="h-5 w-5" />}
                  </div>
                  <div>
                    <div className="font-heading text-sm font-bold text-[#0F2544]">Xuất Slide giảng dạy</div>
                    <div className="text-xs text-[#64748B] mt-0.5">Tải ngay file .pptx</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSection("question_bank")}
                  className="lumi-card-interactive p-5 text-left flex items-center gap-3.5"
                >
                  <div className="h-11 w-11 rounded-xl bg-[#F3EEFF] text-[#7C3AED] flex items-center justify-center shrink-0">
                    <FileSpreadsheet className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-heading text-sm font-bold text-[#0F2544]">Sinh đề thi Bloom</div>
                    <div className="text-xs text-[#64748B] mt-0.5">Kéo thanh trượt → .docx</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSection("analytics")}
                  className="lumi-card-interactive p-5 text-left flex items-center gap-3.5"
                >
                  <div className="h-11 w-11 rounded-xl bg-[#EEF4FB] text-[#1E3A5F] flex items-center justify-center shrink-0">
                    <BarChart3 className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-heading text-sm font-bold text-[#0F2544]">Xem lỗ hổng lớp học</div>
                    <div className="text-xs text-[#64748B] mt-0.5">Lớp KTS-01 (45 SV)</div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================
            2. COURSE MANAGEMENT
           ================================================================= */}
        {section === "courses" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {SAMPLE_COURSES.map((c) => (
              <div key={c.id} className="lumi-card-interactive p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono-badge text-xs font-bold px-2.5 py-1 rounded-full bg-[#EEF4FB] text-[#1E3A5F]">
                    {c.code}
                  </span>
                  <span className="text-xs font-semibold text-[#0891B2]">{c.status}</span>
                </div>
                <h3 className="font-heading text-base font-bold text-[#0F2544]">{c.name}</h3>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-[#64748B]">
                    <span>{c.students} sinh viên</span>
                    <span className="font-mono-badge font-bold text-[#0F2544]">{c.completion}% hoàn thành</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full rounded-full bg-[#1E3A5F]" style={{ width: `${c.completion}%` }} />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSection("analytics")}
                  className="w-full py-2 rounded-xl border border-slate-200 hover:border-[#1E3A5F] font-heading text-xs font-bold text-[#0F2544] transition"
                >
                  Xem phân tích lớp học →
                </button>
              </div>
            ))}
          </div>
        )}

        {/* =================================================================
            3. DOCUMENT LIBRARY
           ================================================================= */}
        {section === "documents" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-[#0F2544]">
                Thư viện giáo trình &amp; học liệu ({notebooks.length})
              </h2>
              <button
                type="button"
                onClick={onOpenUpload}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F2544] text-white font-heading text-xs font-semibold"
              >
                <Upload className="h-4 w-4 text-[#22D3EE]" /> Tải giáo trình mới
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {notebooks.map((nb) => (
                <div
                  key={nb.id}
                  onClick={() => {
                    onSelectNotebook(nb.id);
                    setSection("lesson_gen");
                  }}
                  className={`cursor-pointer lumi-card-interactive p-5 space-y-2 ${
                    nb.id === notebook.id ? "ring-2 ring-[#1E3A5F]" : ""
                  }`}
                >
                  <div className="flex items-center gap-2 text-[#1E3A5F]">
                    <FileText className="h-4 w-4" />
                    <span className="font-heading text-sm font-bold truncate">{nb.title}</span>
                  </div>
                  <p className="text-xs text-[#64748B] truncate">{nb.sourceName}</p>
                  <div className="font-mono-badge text-[11px] text-[#0891B2] pt-1">
                    {nb.outline.sections.length} chương/mục • {nb.quiz.length} câu hỏi • {nb.slideDeck?.slides?.length || 0} slide
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =================================================================
            4. AI LESSON GENERATOR (Slide Studio + Speaker Notes)
           ================================================================= */}
        {section === "lesson_gen" && <SlideStudio notebook={notebook} />}

        {/* =================================================================
            5. QUESTION BANK (Bloom Exam Generator + Word .docx Export)
           ================================================================= */}
        {section === "question_bank" && (
          <div className="lumi-card p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-[#F3EEFF] text-[#7C3AED] flex items-center justify-center">
                  <SlidersHorizontal className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-heading text-lg font-extrabold text-[#0F2544]">
                    Ngân hàng đề thi theo Thang Bloom
                  </h2>
                  <p className="text-xs sm:text-sm text-[#475569]">
                    Kéo thanh trượt chọn tỷ lệ câu hỏi, chọn số mã đề trộn sẵn và xuất file Word (.docx)
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleExportDocx}
                disabled={exportingDocx}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F2544] hover:bg-[#1E3A5F] text-white font-heading text-xs sm:text-sm font-semibold shadow-xs transition"
              >
                {exportingDocx ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4 text-[#22D3EE]" />}
                Xuất file Word (.docx)
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-6 space-y-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-heading font-bold text-[#0F2544]">Tỷ lệ 4 mức độ Bloom</span>
                  <span
                    className={`font-mono-badge font-bold px-2.5 py-0.5 rounded-full ${
                      totalPct === 100 ? "bg-[#ECFEFF] text-[#0E7490]" : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    Tổng: {totalPct}%
                  </span>
                </div>

                {[
                  { key: "remember" as const, label: "Nhận biết", color: "accent-[#0891B2]" },
                  { key: "understand" as const, label: "Thông hiểu", color: "accent-[#1E3A5F]" },
                  { key: "apply" as const, label: "Vận dụng", color: "accent-[#7C3AED]" },
                  { key: "analyze" as const, label: "Vận dụng cao", color: "accent-[#0F2544]" },
                ].map((item) => (
                  <div key={item.key} className="rounded-xl bg-[#F8FAFD] border border-slate-200 p-3.5 flex items-center gap-3">
                    <span className="font-heading text-xs font-bold text-[#0F2544] w-28 shrink-0">{item.label}</span>
                    <input
                      type="range"
                      min={0}
                      max={70}
                      step={5}
                      value={dist[item.key]}
                      onChange={(e) => setDist((prev) => ({ ...prev, [item.key]: Number(e.target.value) }))}
                      className={`flex-1 ${item.color}`}
                    />
                    <span className="font-mono-badge text-xs font-extrabold text-[#1E3A5F] w-12 text-right">
                      {dist[item.key]}%
                    </span>
                  </div>
                ))}

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="rounded-xl bg-[#F8FAFD] border border-slate-200 p-3">
                    <span className="block text-[11px] font-heading font-bold text-[#64748B] mb-1.5">Số mã đề trộn</span>
                    <div className="flex gap-1.5">
                      {[2, 4, 6].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setExamCodes(n)}
                          className={`flex-1 py-1.5 rounded-lg font-mono-badge text-xs font-bold ${
                            examCodes === n ? "bg-[#0F2544] text-white" : "bg-white border border-slate-200 text-[#0F2544]"
                          }`}
                        >
                          {n} mã
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F8FAFD] border border-slate-200 p-3">
                    <span className="block text-[11px] font-heading font-bold text-[#64748B] mb-1.5">Số câu / đề</span>
                    <div className="flex gap-1.5">
                      {[20, 40, 60].map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => setTotalQuestions(q)}
                          className={`flex-1 py-1.5 rounded-lg font-mono-badge text-xs font-bold ${
                            totalQuestions === q ? "bg-[#0891B2] text-white" : "bg-white border border-slate-200 text-[#0F2544]"
                          }`}
                        >
                          {q} câu
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 rounded-xl border border-slate-200 overflow-hidden bg-white">
                <div className="px-4 py-3 bg-[#0F2544] text-white flex items-center justify-between">
                  <span className="font-heading text-xs sm:text-sm font-bold">
                    Ma trận đề thi ({examCodes} mã đề trộn sẵn)
                  </span>
                  <span className="font-mono-badge text-xs text-[#22D3EE] font-bold">
                    {totalQuestions} câu
                  </span>
                </div>
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#F8FAFD] border-b border-slate-200 text-[#0F2544] font-heading">
                      <th className="px-4 py-3">Mức độ Bloom</th>
                      <th className="px-4 py-3 text-center">Tỷ lệ</th>
                      <th className="px-4 py-3 text-right">Số câu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="px-4 py-3 font-medium">1. Nhận biết</td>
                      <td className="px-4 py-3 text-center font-mono-badge">{dist.remember}%</td>
                      <td className="px-4 py-3 text-right font-mono-badge font-bold text-[#0891B2]">{cRemember} câu</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-medium">2. Thông hiểu</td>
                      <td className="px-4 py-3 text-center font-mono-badge">{dist.understand}%</td>
                      <td className="px-4 py-3 text-right font-mono-badge font-bold text-[#1E3A5F]">{cUnderstand} câu</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-medium">3. Vận dụng</td>
                      <td className="px-4 py-3 text-center font-mono-badge">{dist.apply}%</td>
                      <td className="px-4 py-3 text-right font-mono-badge font-bold text-[#7C3AED]">{cApply} câu</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-medium">4. Vận dụng cao</td>
                      <td className="px-4 py-3 text-center font-mono-badge">{dist.analyze}%</td>
                      <td className="px-4 py-3 text-right font-mono-badge font-bold text-[#0F2544]">{cAnalyze} câu</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================
            6. QUIZ MANAGEMENT & AI ORAL DEFENSE
           ================================================================= */}
        {section === "quiz_mgmt" && (
          <div className="lumi-card p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
              <div className="h-10 w-10 rounded-xl bg-[#EEF4FB] text-[#1E3A5F] flex items-center justify-center">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-heading text-lg font-extrabold text-[#0F2544]">
                  Quản lý Quiz &amp; Xác thực hiểu bài (AI Oral Defense)
                </h2>
                <p className="text-xs sm:text-sm text-[#475569]">
                  Kiểm tra hiểu bài thực chất qua 3 câu hỏi vặn 2 phút sau khi sinh viên nộp bài
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-5 space-y-2.5">
                {SAMPLE_ORAL_DEFENSES.map((item) => {
                  const isSelected = item.id === selectedDefense.id;
                  const isVerified = item.status === "verified";
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedStudentId(item.id)}
                      className={`w-full text-left p-4 rounded-xl border transition ${
                        isSelected
                          ? "border-[#1E3A5F] bg-[#EEF4FB]/60"
                          : "border-slate-200 bg-white hover:border-[#1E3A5F]/40"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-heading text-sm font-bold text-[#0F2544]">{item.studentName}</span>
                        <span
                          className={`font-mono-badge text-[11px] font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 ${
                            isVerified ? "bg-[#ECFEFF] text-[#0E7490]" : "bg-rose-50 text-rose-700 border border-rose-200"
                          }`}
                        >
                          {isVerified ? <CheckCircle2 className="h-3 w-3" /> : <MessageSquareWarning className="h-3 w-3" />}
                          {item.understandingScore}% — {isVerified ? "Tự làm" : "Cần hỏi thêm"}
                        </span>
                      </div>
                      <p className="text-xs text-[#475569] mt-1 line-clamp-1">{item.essayTitle}</p>
                      <div className="font-mono-badge text-[10px] text-[#64748B] mt-1.5">
                        {item.studentId} • {item.submittedAt}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-[#F8FAFD] p-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-mono-badge text-[11px] font-bold uppercase text-[#7C3AED]">
                      3 câu hỏi vặn 2 phút từ Lumi
                    </span>
                    <h3 className="font-heading text-base font-bold text-[#0F2544]">
                      {selectedDefense.studentName} ({selectedDefense.studentId})
                    </h3>
                  </div>
                  <span className="font-mono-badge text-xs font-extrabold px-3 py-1 rounded-full bg-white border border-slate-200 text-[#0F2544]">
                    Hiểu thật: {selectedDefense.understandingScore}%
                  </span>
                </div>
                <div className="space-y-2.5">
                  {selectedDefense.questions.map((qa, i) => (
                    <div key={i} className="rounded-xl bg-white border border-slate-200 p-4 space-y-1">
                      <p className="font-heading text-xs sm:text-sm font-bold text-[#0F2544]">
                        Câu {i + 1}: {qa.q}
                      </p>
                      <p className="text-xs text-[#475569]">
                        <strong className="text-[#0891B2]">Đánh giá:</strong> {qa.summary}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================
            7. STUDENT PERFORMANCE ANALYTICS (Class Gap Heatmap)
           ================================================================= */}
        {section === "analytics" && (
          <div className="lumi-card p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-[#0F2544] text-white flex items-center justify-center">
                  <Users className="h-5 w-5 text-[#22D3EE]" />
                </div>
                <div>
                  <h2 className="font-heading text-lg font-extrabold text-[#0F2544]">
                    Phân tích Hiệu suất Lớp học — Lớp KTS-01 (45 Sinh viên)
                  </h2>
                  <p className="text-xs sm:text-sm text-[#475569]">
                    Bản đồ nhiệt lỗ hổng kiến thức theo từng chương
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleExportWeakReviewSlides}
                disabled={exportingWeakSlide}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-heading text-xs sm:text-sm font-semibold shadow-xs transition"
              >
                {exportingWeakSlide ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                Tạo nhanh 3 slide ôn tập phần lớp đang yếu
              </button>
            </div>

            <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 flex items-center gap-2.5 text-xs sm:text-sm text-rose-900">
              <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0" />
              <span>
                <strong>Cảnh báo trọng tâm:</strong> 68% sinh viên đang nhầm lẫn ở{" "}
                <strong>Chương 3: Định giá nền tảng số</strong>.
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SAMPLE_HEATMAP.map((item) => {
                const palette =
                  item.level === "critical"
                    ? { badge: "bg-rose-100 text-rose-800", bar: "bg-rose-500", label: "Hổng nặng" }
                    : item.level === "review"
                      ? { badge: "bg-amber-100 text-amber-800", bar: "bg-amber-500", label: "Cần ôn" }
                      : { badge: "bg-[#ECFEFF] text-[#0E7490]", bar: "bg-[#0891B2]", label: "Vững" };
                return (
                  <div key={item.id} className="rounded-xl border border-slate-200 bg-[#F8FAFD] p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-heading text-sm font-bold text-[#0F2544]">
                        {item.chapter}: {item.concept}
                      </span>
                      <span className={`font-mono-badge text-[11px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${palette.badge}`}>
                        {item.missRate}% sai • {palette.label}
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div className={`h-full rounded-full ${palette.bar}`} style={{ width: `${item.missRate}%` }} />
                    </div>
                    <p className="text-xs text-[#475569]">{item.note}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

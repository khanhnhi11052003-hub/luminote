"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Upload,
  FileText,
  Youtube,
  Presentation,
  BookOpen,
  Layers,
  Mic,
  GraduationCap,
  HeartHandshake,
  User,
  ArrowRight,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  ChevronDown,
  BrainCircuit,
  BarChart3,
  Clock,
  Star,
} from "lucide-react";
import { StudyNotebook, UserRole } from "@/types/luminote";
import { createPresetNotebook } from "@/lib/preset-samples";
import {
  loadCustomApiKey,
  loadNotebooks,
  saveNotebooks,
  saveRole,
} from "@/lib/storage";
import { ingestMultipleSources } from "@/lib/client-ingest";

const ROLES: { id: UserRole; label: string }[] = [
  { id: "student", label: "Sinh viên" },
  { id: "lecturer", label: "Giảng viên" },
  { id: "parent", label: "Phụ huynh" },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Tải lên đa nguồn",
    desc: "Kéo thả nhiều file PDF, Word, ảnh chụp vở viết, file ghi âm hoặc dán link YouTube bài giảng.",
    accent: "text-[#0F2544] bg-[#EEF4FB] border-[#D8E4F2]",
    icon: <Upload className="h-5 w-5 text-[#1E3A5F]" />,
  },
  {
    step: "02",
    title: "Phân tích & Trích dẫn RAG",
    desc: "Gemini AI bóc tách cấu trúc kiến thức, gắn nhãn tách bạch [Từ tài liệu gốc] và [Lumi Mở rộng].",
    accent: "text-[#6D28D9] bg-[#F3EEFF] border-[#DDD6FE]",
    icon: <BrainCircuit className="h-5 w-5 text-[#7C3AED]" />,
  },
  {
    step: "03",
    title: "Tạo học liệu tức thì",
    desc: "Tự động sinh Đề cương Cornell, Flashcard FSRS, Quiz Bloom, Podcast 2 MC và Slide .pptx.",
    accent: "text-[#0E7490] bg-[#ECFEFF] border-[#A5F3FC]",
    icon: <Layers className="h-5 w-5 text-[#0891B2]" />,
  },
  {
    step: "04",
    title: "Luyện tập & Đồng hành",
    desc: "Sinh viên ôn chủ động, Giảng viên xem bản đồ lỗ hổng lớp học, Phụ huynh theo dõi có phân quyền.",
    accent: "text-[#0F2544] bg-[#EEF4FB] border-[#D8E4F2]",
    icon: <BarChart3 className="h-5 w-5 text-[#1E3A5F]" />,
  },
];

const TESTIMONIALS = [
  {
    quote:
      "Trước mùa thi mình phải mở cùng lúc 4 ứng dụng. Với LumiNote, mình tải 3 file slide lên là có ngay đề cương Cornell kèm trích dẫn trang gốc và bộ thẻ FSRS ôn mỗi tối.",
    name: "Nguyễn Khánh Nhi",
    role: "Sinh viên năm 3 • Kinh tế Đối ngoại",
    badge: "Sinh viên",
    badgeCls: "bg-[#ECFEFF] text-[#0E7490]",
  },
  {
    quote:
      "Tôi không rành viết prompt AI nhưng giao diện 1 chạm của LumiNote giúp tạo ma trận đề thi theo thang Bloom và xuất file Word chỉ trong 2 phút, tiết kiệm rất nhiều thời gian soạn giảng.",
    name: "TS. Trần Quang Minh",
    role: "Giảng viên Đại học • Quản trị Kinh doanh",
    badge: "Giảng viên",
    badgeCls: "bg-[#EEF4FB] text-[#1E3A5F]",
  },
  {
    quote:
      "Tôi thích nhất là báo cáo tuần rất gọn gàng, không gây áp lực điểm số, lại chỉ hiển thị những thông tin con cho phép chia sẻ nên hai mẹ con trao đổi rất thoải mái.",
    name: "Chị Lê Thu Hương",
    role: "Phụ huynh học sinh lớp 11 • Hà Nội",
    badge: "Phụ huynh",
    badgeCls: "bg-[#F3EEFF] text-[#6D28D9]",
  },
];

const FAQS = [
  {
    q: "LumiNote hỗ trợ những định dạng tài liệu nào?",
    a: "Bạn có thể tải cùng lúc nhiều file PDF (bao gồm cả PDF dạng ảnh chụp/scan nhờ Gemini OCR), Word (.docx), TXT/Markdown, ảnh chụp vở viết hoặc bảng phấn (.png, .jpg), file ghi âm và link YouTube bài giảng.",
  },
  {
    q: "Làm sao LumiNote tránh tình trạng AI bịa kiến thức (ảo giác)?",
    a: "Mọi mục đề cương và câu hỏi đều bám sát văn bản bạn tải lên, đi kèm nhãn [Từ tài liệu gốc - Trang X] cho phép bấm đối chiếu trực tiếp. Phần ví dụ mở rộng luôn được tách riêng bằng nhãn [Lumi Mở rộng].",
  },
  {
    q: "Phụ huynh có thể xem những thông tin nào của học sinh/sinh viên?",
    a: "LumiNote áp dụng cơ chế phân quyền theo độ tuổi và sự đồng ý của học sinh. Phụ huynh chỉ xem được các mục đã được tài khoản học sinh liên kết cấp phép (tiến độ ôn tập, báo cáo tuần, giờ học).",
  },
  {
    q: "Giảng viên có cần biết viết câu lệnh (Prompt) không?",
    a: "Không. Không gian Giảng viên được thiết kế theo mô hình Zero-Prompt: chỉ cần tải giáo trình, kéo thanh trượt chọn tỷ lệ thang Bloom và bấm xuất trực tiếp ra file PowerPoint (.pptx) hoặc Word (.docx).",
  },
  {
    q: "LumiNote có miễn phí để dùng thử không?",
    a: "Có. Bạn có thể bắt đầu ngay miễn phí với các học liệu mẫu có sẵn hoặc tải tài liệu của riêng bạn lên để trải nghiệm toàn bộ 3 không gian Sinh viên, Giảng viên và Phụ huynh.",
  },
];

export default function LandingPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [role, setRole] = useState<UserRole>("student");
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [previewNb, setPreviewNb] = useState<StudyNotebook | null>(null);
  const [activePresetKey, setActivePresetKey] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const goToWorkspace = (targetRole: UserRole, notebook?: StudyNotebook) => {
    saveRole(targetRole);
    if (notebook) {
      const existing = loadNotebooks();
      const next = [notebook, ...existing.filter((n) => n.id !== notebook.id)];
      saveNotebooks(next);
      router.push(`/workspace?role=${targetRole}&nb=${notebook.id}`);
      return;
    }
    router.push(`/workspace?role=${targetRole}`);
  };

  const handleSampleClick = (
    presetKey: "kinh-te-so" | "chuoi-cung-ung" | "youtube-ai"
  ) => {
    setUploadError(null);
    setActivePresetKey(presetKey);
    setPreviewNb(createPresetNotebook(presetKey));
  };

  const handleRealFileUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploadError(null);
    setUploading(true);
    setUploadStatus(`Đang xử lý ${fileList.length} tệp...`);
    try {
      const notebook = await ingestMultipleSources({
        files: Array.from(fileList),
        enrichmentEnabled: true,
        customApiKey: loadCustomApiKey(),
        onProgress: (msg) => setUploadStatus(msg),
      });
      goToWorkspace(role, notebook);
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : "Không thể xử lý tài liệu. Hãy thử lại với .pdf, .docx, .txt hoặc ảnh."
      );
    } finally {
      setUploading(false);
      setUploadStatus(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FB] text-[#1E293B]">
      {/* =====================================================================
          1. MODERN MINIMALIST NAVBAR
         ===================================================================== */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-2.5 shrink-0">
            <div className="h-9 w-9 rounded-xl bg-[#0F2544] flex items-center justify-center shadow-xs">
              <Sparkles className="h-4 w-4 text-[#22D3EE]" />
            </div>
            <span className="font-heading text-lg font-extrabold tracking-[-0.02em] text-[#0F2544] whitespace-nowrap">
              LumiNote
            </span>
          </a>

          <nav className="hidden lg:flex items-center gap-7 text-sm font-heading font-semibold text-[#475569]">
            <a href="#roles" className="whitespace-nowrap hover:text-[#0F2544] transition">
              Vai trò
            </a>
            <a href="#features" className="whitespace-nowrap hover:text-[#0F2544] transition">
              Tính năng
            </a>
            <a href="#workflow" className="whitespace-nowrap hover:text-[#0F2544] transition">
              Quy trình AI
            </a>
            <a href="#testimonials" className="whitespace-nowrap hover:text-[#0F2544] transition">
              Đánh giá
            </a>
            <a href="#faq" className="whitespace-nowrap hover:text-[#0F2544] transition">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden md:flex items-center gap-0.5 p-1 rounded-xl bg-[#F4F7FB] border border-slate-200">
              {ROLES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRole(r.id)}
                  className={`whitespace-nowrap px-3 py-1 rounded-lg font-heading text-xs font-semibold transition ${
                    role === r.id
                      ? "bg-white text-[#0F2544] shadow-xs"
                      : "text-[#64748B] hover:text-[#0F2544]"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => goToWorkspace(role)}
              className="whitespace-nowrap inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F2544] hover:bg-[#1E3A5F] text-white font-heading text-xs sm:text-sm font-semibold shadow-xs transition"
            >
              <span>Bắt đầu miễn phí</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
          </div>
        </div>
      </header>

      {/* =====================================================================
          2. HERO SECTION & INTERACTIVE UPLOAD DROPZONE
         ===================================================================== */}
      <section id="top" className="pt-12 pb-16 sm:pt-16 sm:pb-20 px-4 sm:px-6 bg-white border-b border-slate-200/70">
        <div className="max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F3EEFF] border border-[#DDD6FE] text-xs font-heading font-semibold text-[#6D28D9]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Nền tảng EdTech AI chuẩn sư phạm cho Sinh viên, Giảng viên &amp; Phụ huynh</span>
          </div>

          <h1 className="font-heading text-3xl sm:text-5xl lg:text-[52px] font-extrabold tracking-[-0.025em] text-[#0F2544] leading-[1.15] max-w-4xl mx-auto">
            Tải tài liệu một lần.
            <br />
            <span className="text-[#1E3A5F]">Sáng tỏ mọi kiến thức</span> cùng AI.
          </h1>

          <p className="text-base sm:text-lg text-[#475569] max-w-2xl mx-auto leading-relaxed">
            Biến giáo trình PDF, Word, ảnh chụp vở viết hay link YouTube thành Đề cương có trích dẫn, Flashcard FSRS, Quiz luyện thi, Podcast 2 MC và Slide thuyết trình trong vài giây.
          </p>

          {/* Interactive Dropzone */}
          <div className="pt-2 max-w-3xl mx-auto">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleRealFileUpload(e.dataTransfer.files);
              }}
              className={`rounded-2xl border-2 border-dashed p-6 sm:p-8 bg-[#F8FAFD] transition-all duration-200 ${
                isDragging
                  ? "border-[#7C3AED] bg-[#F3EEFF]/50"
                  : "border-slate-300 hover:border-[#1E3A5F]"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.docx,.txt,.md,.png,.jpg,.jpeg,.webp,.mp3,.wav,.m4a,.webm"
                className="hidden"
                onChange={(e) => {
                  handleRealFileUpload(e.target.files);
                  e.target.value = "";
                }}
              />

              <div
                onClick={() => !uploading && fileInputRef.current?.click()}
                className="cursor-pointer flex flex-col items-center gap-3 py-1"
              >
                <div className="h-12 w-12 rounded-xl bg-[#0F2544] text-white flex items-center justify-center shadow-xs">
                  {uploading ? (
                    <Loader2 className="h-6 w-6 animate-spin text-[#22D3EE]" />
                  ) : (
                    <Upload className="h-5 w-5 text-[#22D3EE]" />
                  )}
                </div>

                <div>
                  <p className="font-heading text-sm sm:text-base font-bold text-[#0F2544]">
                    {uploading
                      ? uploadStatus || "Đang phân tích tài liệu..."
                      : "Kéo thả nhiều file PDF, Word, ảnh chụp cùng lúc hoặc bấm để chọn"}
                  </p>
                  <p className="font-mono-badge text-xs text-[#64748B] mt-1">
                    Không giới hạn số lượng tệp &amp; số chữ • Tự động trích dẫn nguồn gốc
                  </p>
                </div>
              </div>

              {uploadError && (
                <p className="mt-3 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl py-2 px-3">
                  {uploadError}
                </p>
              )}

              {/* Quick Sample Triggers */}
              <div className="mt-5 pt-5 border-t border-slate-200/80 space-y-2.5">
                <p className="text-xs font-heading font-semibold text-[#64748B]">
                  Hoặc xem trước ngay với học liệu mẫu:
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSampleClick("kinh-te-so")}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-heading font-semibold transition ${
                      activePresetKey === "kinh-te-so"
                        ? "border-[#1E3A5F] bg-[#0F2544] text-white"
                        : "border-slate-200 bg-white hover:border-[#1E3A5F] text-[#0F2544]"
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5 text-[#0891B2]" />
                    Giáo trình Kinh tế số.pdf
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSampleClick("chuoi-cung-ung")}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-heading font-semibold transition ${
                      activePresetKey === "chuoi-cung-ung"
                        ? "border-[#1E3A5F] bg-[#0F2544] text-white"
                        : "border-slate-200 bg-white hover:border-[#1E3A5F] text-[#0F2544]"
                    }`}
                  >
                    <Presentation className="h-3.5 w-3.5 text-[#7C3AED]" />
                    Bài giảng Chuỗi cung ứng.pptx
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSampleClick("youtube-ai")}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-heading font-semibold transition ${
                      activePresetKey === "youtube-ai"
                        ? "border-[#1E3A5F] bg-[#0F2544] text-white"
                        : "border-slate-200 bg-white hover:border-[#1E3A5F] text-[#0F2544]"
                    }`}
                  >
                    <Youtube className="h-3.5 w-3.5 text-rose-600" />
                    Link YouTube bài giảng
                  </button>
                </div>
              </div>

              {/* Instant 4-Output Preview */}
              {previewNb && (
                <div className="mt-5 text-left rounded-xl bg-white border border-slate-200 p-4 sm:p-5 space-y-4 shadow-xs lumi-subtab-panel">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono-badge text-[11px] font-semibold text-[#0891B2]">
                        Xem trước kết quả AI
                      </span>
                      <h3 className="font-heading text-sm sm:text-base font-bold text-[#0F2544]">
                        {previewNb.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => goToWorkspace(role, previewNb)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F2544] hover:bg-[#1E3A5F] text-white font-heading text-xs font-semibold transition"
                    >
                      <span>Mở trong Dashboard</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                    <div className="rounded-xl bg-[#F8FAFD] border border-slate-200/80 p-3 space-y-1">
                      <div className="font-heading font-bold text-[#0F2544]">1. Đề cương</div>
                      <p className="text-[#475569] line-clamp-2">{previewNb.outline.sections[0]?.heading}</p>
                    </div>
                    <div className="rounded-xl bg-[#F8FAFD] border border-slate-200/80 p-3 space-y-1">
                      <div className="font-heading font-bold text-[#0891B2]">2. Flashcard FSRS</div>
                      <p className="text-[#475569] line-clamp-2">{previewNb.flashcards[0]?.front}</p>
                    </div>
                    <div className="rounded-xl bg-[#F8FAFD] border border-slate-200/80 p-3 space-y-1">
                      <div className="font-heading font-bold text-[#6D28D9]">3. Quiz Bloom</div>
                      <p className="text-[#475569] line-clamp-2">{previewNb.quiz[0]?.question}</p>
                    </div>
                    <div className="rounded-xl bg-[#F8FAFD] border border-slate-200/80 p-3 space-y-1">
                      <div className="font-heading font-bold text-[#0F2544]">4. Slide .pptx</div>
                      <p className="text-[#475569] line-clamp-2">{previewNb.slideDeck.title}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Trust Stats Bar */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs font-medium text-[#64748B]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#0891B2]" />
              Trích dẫn từng trang chống ảo giác AI
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#7C3AED]" />
              Phân quyền riêng tư minh bạch cho 3 vai trò
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-[#1E3A5F]" />
              Tiết kiệm 70% thời gian tổng hợp &amp; soạn bài
            </span>
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. THREE ROLE-SELECTION CARDS (STUDENT, TEACHER, PARENT)
         ===================================================================== */}
      <section id="roles" className="py-16 sm:py-20 px-4 sm:px-6 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2.5">
          <span className="font-mono-badge text-xs font-semibold uppercase tracking-wider text-[#0891B2]">
            Hệ sinh thái 3 vai trò
          </span>
          <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-[#0F2544]">
            Một nền tảng — Ba không gian chuyên biệt
          </h2>
          <p className="text-sm sm:text-base text-[#475569]">
            Mỗi vai trò sở hữu bảng điều khiển và công cụ riêng biệt trên cùng một hệ thống thiết kế thống nhất.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Student Card */}
          <button
            type="button"
            onClick={() => goToWorkspace("student")}
            className="group text-left lumi-card-interactive p-7 flex flex-col justify-between gap-6"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-12 w-12 rounded-xl bg-[#ECFEFF] text-[#0891B2] flex items-center justify-center">
                  <User className="h-6 w-6" />
                </div>
                <span className="font-mono-badge text-xs font-semibold px-2.5 py-1 rounded-full bg-[#ECFEFF] text-[#0E7490]">
                  Student Dashboard
                </span>
              </div>
              <h3 className="font-heading text-xl font-bold text-[#0F2544]">
                Dành cho Sinh viên &amp; Học sinh
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Quản lý tài liệu cá nhân, học sâu bằng đề cương Cornell, Flashcard FSRS, Quiz Bloom, Podcast 2 MC và luyện nói Feynman với gia sư Socratic.
              </p>
              <ul className="space-y-2 text-xs text-[#334155]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#0891B2] shrink-0" />
                  Đề cương trích dẫn &amp; Flashcard lặp lại ngắt quãng
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#0891B2] shrink-0" />
                  Theo dõi tiến độ học tập &amp; lộ trình ôn thi ngược
                </li>
              </ul>
            </div>
            <div className="pt-4 border-t border-slate-100 inline-flex items-center gap-2 font-heading text-sm font-bold text-[#0F2544] group-hover:text-[#0891B2] transition">
              <span>Mở không gian Sinh viên</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" />
            </div>
          </button>

          {/* Teacher Card */}
          <button
            type="button"
            onClick={() => goToWorkspace("lecturer")}
            className="group text-left lumi-card-interactive p-7 flex flex-col justify-between gap-6"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-12 w-12 rounded-xl bg-[#EEF4FB] text-[#1E3A5F] flex items-center justify-center">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <span className="font-mono-badge text-xs font-semibold px-2.5 py-1 rounded-full bg-[#EEF4FB] text-[#1E3A5F]">
                  Teacher Dashboard
                </span>
              </div>
              <h3 className="font-heading text-xl font-bold text-[#0F2544]">
                Dành cho Giảng viên &amp; Giáo viên
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Quản lý học phần, thư viện tài liệu, sinh giáo án &amp; slide 1 chạm, tạo ngân hàng đề thi theo thang Bloom xuất Word và phân tích lỗ hổng lớp học.
              </p>
              <ul className="space-y-2 text-xs text-[#334155]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#1E3A5F] shrink-0" />
                  Giao diện Zero-Prompt — xuất .pptx và .docx trực tiếp
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#1E3A5F] shrink-0" />
                  Bản đồ nhiệt lỗ hổng lớp &amp; xác thực hiểu bài 2 phút
                </li>
              </ul>
            </div>
            <div className="pt-4 border-t border-slate-100 inline-flex items-center gap-2 font-heading text-sm font-bold text-[#0F2544] group-hover:text-[#1E3A5F] transition">
              <span>Mở không gian Giảng viên</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" />
            </div>
          </button>

          {/* Parent Card */}
          <button
            type="button"
            onClick={() => goToWorkspace("parent")}
            className="group text-left lumi-card-interactive p-7 flex flex-col justify-between gap-6"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-12 w-12 rounded-xl bg-[#F3EEFF] text-[#7C3AED] flex items-center justify-center">
                  <HeartHandshake className="h-6 w-6" />
                </div>
                <span className="font-mono-badge text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F3EEFF] text-[#6D28D9]">
                  Parent Dashboard
                </span>
              </div>
              <h3 className="font-heading text-xl font-bold text-[#0F2544]">
                Dành cho Phụ huynh
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Đồng hành nhẹ nhàng qua báo cáo tuần 3 dòng, theo dõi sức khỏe giờ học, nhận thông báo kịp thời và chỉ xem dữ liệu được học sinh cấp quyền.
              </p>
              <ul className="space-y-2 text-xs text-[#334155]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#7C3AED] shrink-0" />
                  Quản lý nhiều hồ sơ học sinh liên kết minh bạch
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#7C3AED] shrink-0" />
                  Nghe báo cáo giọng nói &amp; gợi ý câu đố vui bàn ăn
                </li>
              </ul>
            </div>
            <div className="pt-4 border-t border-slate-100 inline-flex items-center gap-2 font-heading text-sm font-bold text-[#0F2544] group-hover:text-[#7C3AED] transition">
              <span>Mở không gian Phụ huynh</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" />
            </div>
          </button>
        </div>
      </section>

      {/* =====================================================================
          4. FEATURE INTRODUCTION
         ===================================================================== */}
      <section id="features" className="py-16 sm:py-20 px-4 sm:px-6 bg-white border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2.5">
            <span className="font-mono-badge text-xs font-semibold uppercase tracking-wider text-[#7C3AED]">
              Bộ công cụ học tập AI
            </span>
            <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-[#0F2544]">
              Đầy đủ mọi công cụ trong một trải nghiệm gọn gàng
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: <BookOpen className="h-5 w-5 text-[#1E3A5F]" />,
                iconBg: "bg-[#EEF4FB]",
                title: "Đề cương trích dẫn 2 cột",
                desc: "Chuyển đổi mượt giữa Ghi chú Cornell, Sơ đồ tư duy và Tóm tắt 1 trang; bấm trích dẫn để đối chiếu đúng trang gốc.",
              },
              {
                icon: <Layers className="h-5 w-5 text-[#0891B2]" />,
                iconBg: "bg-[#ECFEFF]",
                title: "Flashcard FSRS & Quiz Bloom",
                desc: "Tự tính lịch ôn theo đường cong trí nhớ, kết hợp trắc nghiệm 4 mức tư duy kèm giải thích và mẹo ghi nhớ nhanh.",
              },
              {
                icon: <Mic className="h-5 w-5 text-[#7C3AED]" />,
                iconBg: "bg-[#F3EEFF]",
                title: "Podcast 2 MC & Luyện nói",
                desc: "Giọng đọc Neural 2 MC tiếng Việt tự nhiên và chế độ giảng lại bài (Feynman) giúp phát hiện lỗ hổng tư duy.",
              },
              {
                icon: <Presentation className="h-5 w-5 text-[#1E3A5F]" />,
                iconBg: "bg-[#EEF4FB]",
                title: "Studio Slide & Đề thi",
                desc: "Tạo slide thuyết trình kèm kịch bản nói, 5 câu hỏi phản biện Q&A và xuất thẳng ra PowerPoint (.pptx) hoặc Word (.docx).",
              },
            ].map((f, i) => (
              <div key={i} className="lumi-card p-6 space-y-3.5">
                <div className={`h-11 w-11 rounded-xl ${f.iconBg} flex items-center justify-center`}>
                  {f.icon}
                </div>
                <h3 className="font-heading text-base font-bold text-[#0F2544]">
                  {f.title}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. AI LEARNING WORKFLOW ILLUSTRATION
         ===================================================================== */}
      <section id="workflow" className="py-16 sm:py-20 px-4 sm:px-6 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2.5">
          <span className="font-mono-badge text-xs font-semibold uppercase tracking-wider text-[#0891B2]">
            Kiến trúc học tập thông minh
          </span>
          <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-[#0F2544]">
            Quy trình AI từ tài liệu thô đến hiểu sâu bản chất
          </h2>
          <p className="text-sm sm:text-base text-[#475569]">
            4 bước khép kín giúp bạn không còn học vẹt mà làm chủ hoàn toàn kiến thức.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 relative">
          {WORKFLOW_STEPS.map((w, idx) => (
            <div key={w.step} className="lumi-card p-6 space-y-4 relative">
              <div className="flex items-center justify-between">
                <div className={`h-11 w-11 rounded-xl border flex items-center justify-center ${w.accent}`}>
                  {w.icon}
                </div>
                <span className="font-mono-badge text-xs font-bold text-[#94A3B8]">
                  BƯỚC {w.step}
                </span>
              </div>
              <h3 className="font-heading text-base font-bold text-[#0F2544]">
                {w.title}
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed">{w.desc}</p>
              {idx < WORKFLOW_STEPS.length - 1 && (
                <div className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 h-6 w-6 rounded-full bg-white border border-slate-200 items-center justify-center text-[#94A3B8]">
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================================
          6. TESTIMONIALS SECTION
         ===================================================================== */}
      <section id="testimonials" className="py-16 sm:py-20 px-4 sm:px-6 bg-white border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2.5">
            <span className="font-mono-badge text-xs font-semibold uppercase tracking-wider text-[#7C3AED]">
              Phản hồi thực tế
            </span>
            <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-[#0F2544]">
              Được tin dùng bởi người học, giảng viên và gia đình
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, idx) => (
              <div key={idx} className="lumi-card p-6 sm:p-7 flex flex-col justify-between gap-5">
                <div className="space-y-3.5">
                  <div className="flex items-center gap-1 text-[#0891B2]">
                    {Array.from({ length: 5 }).map((_, s) => (
                      <Star key={s} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-[#334155] leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-heading text-sm font-bold text-[#0F2544]">
                      {t.name}
                    </div>
                    <div className="text-xs text-[#64748B]">{t.role}</div>
                  </div>
                  <span className={`font-heading text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0 ${t.badgeCls}`}>
                    {t.badge}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          7. FAQ SECTION
         ===================================================================== */}
      <section id="faq" className="py-16 sm:py-20 px-4 sm:px-6 max-w-4xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2.5">
          <span className="font-mono-badge text-xs font-semibold uppercase tracking-wider text-[#0891B2]">
            Câu hỏi thường gặp
          </span>
          <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-[#0F2544]">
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
                  className="w-full px-6 py-4.5 text-left flex items-center justify-between gap-4 font-heading text-sm sm:text-base font-bold text-[#0F2544] hover:bg-[#F8FAFD] transition"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#64748B] shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#0F2544]" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-[#475569] leading-relaxed border-t border-slate-100 pt-3.5 lumi-subtab-panel">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          8. PROFESSIONAL FOOTER
         ===================================================================== */}
      <footer className="mt-auto bg-[#0F2544] text-slate-300 py-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-white/10">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-white/10 flex items-center justify-center">
                <Sparkles className="h-4 w-4 text-[#22D3EE]" />
              </div>
              <span className="font-heading text-lg font-extrabold text-white">
                LumiNote
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Hệ sinh thái học tập, giảng dạy và đồng hành ứng dụng AI theo chuẩn sư phạm Socratic cho giáo dục hiện đại.
            </p>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="font-heading font-bold text-white uppercase tracking-wider">
              Sản phẩm
            </div>
            <ul className="space-y-2">
              <li><a href="#features" className="hover:text-white transition">Đề cương trích dẫn</a></li>
              <li><a href="#features" className="hover:text-white transition">Flashcard FSRS &amp; Quiz</a></li>
              <li><a href="#features" className="hover:text-white transition">Podcast 2 MC &amp; Feynman</a></li>
              <li><a href="#features" className="hover:text-white transition">Studio Slide .pptx</a></li>
            </ul>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="font-heading font-bold text-white uppercase tracking-wider">
              Không gian vai trò
            </div>
            <ul className="space-y-2">
              <li>
                <button type="button" onClick={() => goToWorkspace("student")} className="hover:text-white transition">
                  Bảng điều khiển Sinh viên
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goToWorkspace("lecturer")} className="hover:text-white transition">
                  Bảng điều khiển Giảng viên
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goToWorkspace("parent")} className="hover:text-white transition">
                  Bảng điều khiển Phụ huynh
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="font-heading font-bold text-white uppercase tracking-wider">
              Hỗ trợ &amp; Bảo mật
            </div>
            <ul className="space-y-2">
              <li><a href="#workflow" className="hover:text-white transition">Kiến trúc chống ảo giác RAG</a></li>
              <li><a href="#faq" className="hover:text-white transition">Quyền riêng tư theo độ tuổi</a></li>
              <li><a href="#faq" className="hover:text-white transition">Câu hỏi thường gặp</a></li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <span>© 2026 LumiNote EdTech. Bảo lưu mọi quyền.</span>
          <span>Thiết kế cho trải nghiệm học tập chủ động &amp; minh bạch</span>
        </div>
      </footer>
    </div>
  );
}

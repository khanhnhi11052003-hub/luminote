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
  Zap,
  Mic,
  GraduationCap,
  HeartHandshake,
  User,
  ArrowRight,
  CheckCircle2,
  BookmarkCheck,
  Lightbulb,
  Loader2,
  Flame,
  Volume2,
  BarChart3,
} from "lucide-react";
import { StudyNotebook, UserRole } from "@/types/luminote";
import { createPresetNotebook } from "@/lib/preset-samples";
import { loadCustomApiKey, loadNotebooks, saveNotebooks, saveRole } from "@/lib/storage";
import { ingestMultipleSources } from "@/lib/client-ingest";

const ROLES: { id: UserRole; label: string; icon: React.ReactNode }[] = [
  { id: "student", label: "Sinh viên", icon: <User className="h-3.5 w-3.5" /> },
  { id: "lecturer", label: "Giảng viên", icon: <GraduationCap className="h-3.5 w-3.5" /> },
  { id: "parent", label: "Phụ huynh", icon: <HeartHandshake className="h-3.5 w-3.5" /> },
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
    const nb = createPresetNotebook(presetKey);
    setPreviewNb(nb);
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
          : "Không thể xử lý file. Hãy thử .pdf, .docx, .txt hoặc hình ảnh."
      );
    } finally {
      setUploading(false);
      setUploadStatus(null);
    }
  };

  return (
    <div
      data-role={role}
      className="lumi-shell min-h-screen flex flex-col bg-[#F8FAFC] text-[#1E293B]"
    >
      {/* =====================================================================
          1. STICKY GLASSMORPHISM NAVBAR
         ===================================================================== */}
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Left: Brand Logo + Warm Amber Lumi Spark */}
          <a href="#top" className="flex items-center gap-2.5 shrink-0 group">
            <div className="relative h-9 w-9 rounded-xl bg-gradient-to-br from-[#0D9488] to-[#0F766E] flex items-center justify-center shadow-sm group-hover:-translate-y-0.5 transition">
              <Sparkles className="h-5 w-5 text-[#F59E0B] fill-[#F59E0B]/30" />
            </div>
            <span className="font-heading text-xl font-extrabold tracking-[-0.02em] text-[#1E3A5F] whitespace-nowrap">
              LumiNote
            </span>
          </a>

          {/* Center: Navigation Links */}
          <nav className="hidden xl:flex items-center gap-6 text-sm font-heading font-semibold text-[#475569]">
            <a href="#features" className="whitespace-nowrap hover:text-[#0D9488] transition">
              Tính năng
            </a>
            <a href="#role-student" className="whitespace-nowrap hover:text-[#0D9488] transition">
              Sinh viên
            </a>
            <a href="#role-lecturer" className="whitespace-nowrap hover:text-[#0D9488] transition">
              Giảng viên
            </a>
            <a href="#role-parent" className="whitespace-nowrap hover:text-[#0D9488] transition">
              Phụ huynh
            </a>
          </nav>

          {/* Right: Quick Role Switcher + Primary CTA */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-[#F1F5F9] border border-slate-200">
              {ROLES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRole(r.id)}
                  className={`whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-heading text-xs font-semibold transition ${
                    role === r.id
                      ? "bg-[#0D9488] text-white shadow-2xs"
                      : "text-[#64748B] hover:text-[#1E3A5F]"
                  }`}
                >
                  {r.icon}
                  <span>{r.label}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => goToWorkspace(role)}
              className="whitespace-nowrap inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white font-heading text-xs sm:text-sm font-semibold shadow-sm hover:-translate-y-0.5 transition-all"
            >
              <span>Bắt đầu học miễn phí</span>
              <ArrowRight className="h-4 w-4 text-[#F59E0B] shrink-0" />
            </button>
          </div>
        </div>
      </header>

      {/* =====================================================================
          2. HERO SECTION + INTERACTIVE DROPZONE
         ===================================================================== */}
      <section
        id="top"
        className="relative overflow-hidden pt-8 pb-14 sm:pt-12 sm:pb-20 px-4 sm:px-6"
      >
        {/* Subtle Warm Ambient Glow */}
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-80 w-[680px] rounded-full bg-gradient-to-r from-[#0D9488]/15 via-[#F59E0B]/15 to-[#0D9488]/10 blur-3xl" />

        <div className="relative max-w-5xl mx-auto text-center space-y-5">
          {/* Duolingo-like motivation pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 shadow-2xs text-xs font-heading font-bold text-[#0F766E]">
            <Flame className="h-4 w-4 text-[#F59E0B] fill-[#F59E0B]" />
            <span>Thắp sáng tri thức • Chuẩn sư phạm Socratic Guardrails</span>
          </div>

          <h1 className="font-heading text-3xl sm:text-5xl font-extrabold tracking-[-0.02em] text-[#1E3A5F] leading-[1.18] max-w-4xl mx-auto">
            Thả tài liệu vào đây.
            <br />
            <span className="text-[#0D9488] whitespace-nowrap">Lumi thắp sáng</span> mọi kiến thức.
          </h1>

          <p className="text-base sm:text-lg text-[#475569] max-w-3xl mx-auto leading-relaxed">
            Tải lên PDF, Slide, link YouTube hay file ghi âm — tự động nhận{" "}
            <strong className="text-[#1E3A5F] font-semibold">
              Đề cương có trích dẫn
            </strong>
            ,{" "}
            <strong className="text-[#1E3A5F] font-semibold">
              Flashcard thông minh
            </strong>
            ,{" "}
            <strong className="text-[#1E3A5F] font-semibold">
              Quiz luyện thi
            </strong>{" "}
            và{" "}
            <strong className="text-[#1E3A5F] font-semibold">
              Slide thuyết trình
            </strong>{" "}
            trong 1 chạm.
          </p>

          {/* INTERACTIVE DROPZONE */}
          <div className="pt-4 max-w-3xl mx-auto">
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
              className={`rounded-3xl border-2 border-dashed p-6 sm:p-8 bg-white/95 backdrop-blur-sm transition-all duration-300 ${
                isDragging
                  ? "border-[#0D9488] bg-[#ECFDF5]/60 shadow-[0_0_40px_rgba(13,148,136,0.2)] scale-[1.01]"
                  : "border-[#0D9488]/45 shadow-[0_12px_40px_-10px_rgba(13,148,136,0.16)] hover:border-[#0D9488]"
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
                className="cursor-pointer flex flex-col items-center gap-3 py-2"
              >
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-[#0D9488] to-[#0F766E] text-white flex items-center justify-center shadow-md">
                  {uploading ? (
                    <Loader2 className="h-7 w-7 animate-spin text-[#F59E0B]" />
                  ) : (
                    <Upload className="h-7 w-7 text-[#F59E0B]" />
                  )}
                </div>

                <div>
                  <p className="font-heading text-base sm:text-lg font-bold text-[#1E3A5F]">
                    {uploading
                      ? uploadStatus || "Lumi đang phân tích tài liệu & tạo 4 đầu ra..."
                      : "Kéo thả nhiều PDF, Word, Hình ảnh cùng lúc hoặc bấm chọn"}
                  </p>
                  <p className="font-mono-badge text-xs text-[#64748B] mt-1">
                    Không giới hạn số lượng tệp &amp; số chữ • Hỗ trợ .PDF • .DOCX • Ảnh chụp • Ghi âm
                  </p>
                </div>
              </div>

              {uploadError && (
                <p className="mt-3 text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl py-2 px-3">
                  {uploadError}
                </p>
              )}

              {/* 3 Sample Document Quick-Try Buttons */}
              <div className="mt-6 pt-5 border-t border-slate-100 space-y-2.5">
                <p className="font-heading text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  Hoặc thử ngay với tài liệu mẫu (1 chạm xem trước 4 đầu ra):
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleSampleClick("kinh-te-so")}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-heading font-semibold transition hover:-translate-y-0.5 ${
                      activePresetKey === "kinh-te-so"
                        ? "border-[#0D9488] bg-[#ECFDF5] text-[#047857]"
                        : "border-slate-200 bg-[#F8FAFC] hover:border-[#0D9488] text-[#1E3A5F]"
                    }`}
                  >
                    <FileText className="h-4 w-4 text-[#1D4ED8]" />
                    Giáo trình Kinh tế số.pdf
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSampleClick("chuoi-cung-ung")}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-heading font-semibold transition hover:-translate-y-0.5 ${
                      activePresetKey === "chuoi-cung-ung"
                        ? "border-[#0D9488] bg-[#ECFDF5] text-[#047857]"
                        : "border-slate-200 bg-[#F8FAFC] hover:border-[#0D9488] text-[#1E3A5F]"
                    }`}
                  >
                    <Presentation className="h-4 w-4 text-[#F59E0B]" />
                    Bài giảng Chuỗi cung ứng.pptx
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSampleClick("youtube-ai")}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-heading font-semibold transition hover:-translate-y-0.5 ${
                      activePresetKey === "youtube-ai"
                        ? "border-[#0D9488] bg-[#ECFDF5] text-[#047857]"
                        : "border-slate-200 bg-[#F8FAFC] hover:border-[#0D9488] text-[#1E3A5F]"
                    }`}
                  >
                    <Youtube className="h-4 w-4 text-rose-600" />
                    Link YouTube bài giảng
                  </button>
                </div>
              </div>

              {/* Instant Preview of 1 Upload -> N Outputs */}
              {previewNb && (
                <div className="mt-6 text-left rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] p-4 sm:p-5 space-y-4 animate-in fade-in duration-200">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono-badge text-[11px] font-bold text-[#0D9488] uppercase">
                        Xem trước tức thì • 1 lần tải lên → 4 đầu ra
                      </span>
                      <h3 className="font-heading text-base font-bold text-[#1E3A5F]">
                        {previewNb.title}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => goToWorkspace(role, previewNb)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-heading text-xs sm:text-sm font-bold shadow-xs transition hover:-translate-y-0.5"
                    >
                      <span>Mở toàn bộ trong Studio</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                    <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-1">
                      <div className="font-heading font-bold text-[#1D4ED8] flex items-center gap-1">
                        <BookOpen className="h-3.5 w-3.5" />
                        1. Đề cương trích dẫn
                      </div>
                      <p className="text-[#475569] line-clamp-2">
                        {previewNb.outline.sections[0]?.heading}
                      </p>
                      <span className="badge-source inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold">
                        [{previewNb.outline.sections[0]?.citation}]
                      </span>
                    </div>

                    <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-1">
                      <div className="font-heading font-bold text-[#0D9488] flex items-center gap-1">
                        <Layers className="h-3.5 w-3.5" />
                        2. Flashcard FSRS
                      </div>
                      <p className="text-[#475569] line-clamp-2">
                        {previewNb.flashcards[0]?.front}
                      </p>
                      <span className="font-mono-badge text-[10px] font-semibold text-[#047857]">
                        {previewNb.flashcards.length} thẻ thông minh
                      </span>
                    </div>

                    <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-1">
                      <div className="font-heading font-bold text-[#B45309] flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#F59E0B]" />
                        3. Quiz thang Bloom
                      </div>
                      <p className="text-[#475569] line-clamp-2">
                        {previewNb.quiz[0]?.question}
                      </p>
                      <span className="font-mono-badge text-[10px] font-semibold text-[#B45309]">
                        {previewNb.quiz[0]?.bloomLevel}
                      </span>
                    </div>

                    <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-1">
                      <div className="font-heading font-bold text-[#1E3A5F] flex items-center gap-1">
                        <Presentation className="h-3.5 w-3.5" />
                        4. Slide .pptx + Notes
                      </div>
                      <p className="text-[#475569] line-clamp-2">
                        {previewNb.slideDeck.slides[1]?.title || previewNb.slideDeck.title}
                      </p>
                      <span className="font-mono-badge text-[10px] font-semibold text-[#64748B]">
                        {previewNb.slideDeck.slides.length} slide + Q&amp;A
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. BENTO GRID: "1 LẦN TẢI LÊN — N ĐẦU RA"
         ===================================================================== */}
      <section id="features" className="py-16 px-4 sm:px-6 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <span className="font-mono-badge text-xs font-bold uppercase tracking-widest text-[#0D9488]">
            Workflow 2.0 • Chống học vẹt
          </span>
          <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-[#1E3A5F]">
            1 Lần Tải Lên — N Đầu Ra Đồng Bộ
          </h2>
          <p className="text-sm sm:text-base text-[#64748B]">
            Không còn phải chắp vá 4–5 ứng dụng rời rạc. Mọi tài liệu được biến thành hệ sinh thái học tập hoàn chỉnh.
          </p>
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Card 1 (Wide 7 cols): Cornell & Mindmap + Source Labels */}
          <div className="md:col-span-7 lumi-card-interactive p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <div className="h-11 w-11 rounded-2xl bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center">
                <BookOpen className="h-6 w-6" />
              </div>
              <h3 className="font-heading text-xl font-bold text-[#1E3A5F]">
                1. Đề cương Cornell &amp; Mindmap có gắn nhãn nguồn
              </h3>
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                Tự động biên soạn 4 định dạng (Cornell, Sơ đồ tư duy, Bảng so sánh, Cheat Sheet 1 trang). Mọi kiến thức đều được tách bạch minh bạch chống ảo giác AI.
              </p>
            </div>

            <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge-source inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold">
                  <BookmarkCheck className="h-3.5 w-3.5" />
                  [Từ tài liệu gốc - Trang 1]
                </span>
                <span className="text-xs text-[#475569]">
                  Định nghĩa chuẩn xác theo giáo trình của giảng viên
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge-enrichment inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold">
                  <Lightbulb className="h-3.5 w-3.5" />
                  [Lumi Mở rộng]
                </span>
                <span className="text-xs text-[#475569]">
                  Ví dụ thực tế tại Việt Nam giúp hiểu sâu ngay lập tức
                </span>
              </div>
            </div>
          </div>

          {/* Card 2 (5 cols): FSRS Flashcard & Quiz */}
          <div className="md:col-span-5 lumi-card-interactive p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <div className="h-11 w-11 rounded-2xl bg-[#ECFDF5] text-[#0D9488] flex items-center justify-center">
                <Layers className="h-6 w-6" />
              </div>
              <h3 className="font-heading text-xl font-bold text-[#1E3A5F]">
                2. Flashcard FSRS &amp; Quiz mẹo nhớ
              </h3>
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                Thuật toán lặp lại ngắt quãng FSRS tự tính đường cong quên lãng, kết hợp Quiz thang Bloom có giải thích chi tiết và Memory Tip.
              </p>
            </div>

            <div className="grid grid-cols-4 gap-1.5 font-mono-badge text-[11px] font-bold text-center">
              <div className="py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200">
                Quên • 15m
              </div>
              <div className="py-2 rounded-xl bg-amber-50 text-[#B45309] border border-amber-200">
                Khó • 12h
              </div>
              <div className="py-2 rounded-xl bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]">
                Tốt • 2d
              </div>
              <div className="py-2 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
                Dễ • 5d
              </div>
            </div>
          </div>

          {/* Card 3 (5 cols): Slide Studio .pptx */}
          <div className="md:col-span-5 lumi-card-interactive p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <div className="h-11 w-11 rounded-2xl bg-amber-50 text-[#D97706] flex items-center justify-center">
                <Presentation className="h-6 w-6" />
              </div>
              <h3 className="font-heading text-xl font-bold text-[#1E3A5F]">
                3. Studio Slide .pptx kèm kịch bản nói
              </h3>
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                Xuất thẳng file PowerPoint (.pptx) chuẩn bố cục, viết sẵn Speaker Notes từng slide và dự đoán 5 câu hỏi phản biện từ hội đồng.
              </p>
            </div>

            <div className="rounded-2xl bg-[#1E3A5F] text-white p-4 flex items-center justify-between">
              <div>
                <div className="font-mono-badge text-[10px] text-[#F59E0B] uppercase font-bold">
                  1-Click Export
                </div>
                <div className="font-heading text-sm font-bold">
                  Slide_Thuyet_Trinh.pptx
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-[#F59E0B] text-[#1E3A5F] font-mono-badge text-xs font-extrabold">
                + Q&amp;A
              </span>
            </div>
          </div>

          {/* Card 4 (Wide 7 cols): LumiShorts & Podcast 2 MC */}
          <div className="md:col-span-7 lumi-card-interactive p-6 sm:p-7 flex flex-col justify-between gap-5 bg-gradient-to-br from-white to-[#ECFDF5]/50">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <div className="h-11 w-11 rounded-2xl bg-[#0D9488] text-white flex items-center justify-center">
                  <Zap className="h-6 w-6 text-[#F59E0B]" />
                </div>
                <div className="h-11 w-11 rounded-2xl bg-[#1E3A5F] text-white flex items-center justify-center">
                  <Mic className="h-5 w-5 text-[#F59E0B]" />
                </div>
              </div>
              <h3 className="font-heading text-xl font-bold text-[#1E3A5F]">
                4. LumiShorts &amp; Podcast 2 MC tiếng Việt
              </h3>
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                Biến 20 trang đề cương khô khan thành chuỗi thẻ lướt dọc 30 giây tương tác (LumiShorts) và bản Audio Podcast 2 MC đối thoại tự nhiên để ôn bài mọi lúc mọi nơi.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 font-heading text-xs font-bold text-[#1E3A5F]">
                <Flame className="h-4 w-4 text-[#F59E0B]" />
                LumiShorts 30s/thẻ
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 font-heading text-xs font-bold text-[#0D9488]">
                <Volume2 className="h-4 w-4" />
                Audio Overview 2 MC
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. 3-ROLE INTERACTIVE SHOWCASE (Click -> Direct to Dashboard)
         ===================================================================== */}
      <section className="py-16 px-4 sm:px-6 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <span className="font-mono-badge text-xs font-bold uppercase tracking-widest text-[#0D9488]">
            Adaptive UI/UX • Cá nhân hóa theo vai trò
          </span>
          <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-[#1E3A5F]">
            Chọn Không Gian Của Riêng Bạn
          </h2>
          <p className="text-sm sm:text-base text-[#64748B]">
            Bấm vào từng thẻ để trải nghiệm ngay giao diện, cỡ chữ và bộ công cụ được thiết kế riêng cho từng đối tượng.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card 1: Sinh viên (Teal #0D9488) */}
          <button
            id="role-student"
            type="button"
            onClick={() => goToWorkspace("student")}
            className="group text-left rounded-3xl p-7 bg-gradient-to-br from-[#0D9488] to-[#0F766E] text-white shadow-lg hover:-translate-y-1.5 hover:shadow-xl transition-all duration-200 flex flex-col justify-between gap-6"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-12 w-12 rounded-2xl bg-white/15 flex items-center justify-center">
                  <User className="h-6 w-6 text-[#F59E0B]" />
                </div>
                <span className="font-mono-badge text-xs font-semibold px-3 py-1 rounded-full bg-white/15">
                  15.5px • Dark/Light
                </span>
              </div>

              <h3 className="font-heading text-2xl font-extrabold">
                Giới trẻ &amp; Sinh viên
              </h3>
              <p className="text-sm sm:text-base text-teal-50/90 leading-relaxed">
                Học như chơi với <strong>LumiShorts</strong>, <strong>Dạy lại cho Lumi</strong> (Feynman), Đấu trường Quiz &amp; <strong>Lộ trình ôn thi ngược</strong>.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 font-heading text-sm font-extrabold text-[#F59E0B] group-hover:translate-x-1 transition">
              <span>Vào không gian Sinh viên</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </button>

          {/* Card 2: Giảng viên (Deep Navy #1E3A5F) */}
          <button
            id="role-lecturer"
            type="button"
            onClick={() => goToWorkspace("lecturer")}
            className="group text-left rounded-3xl p-7 bg-gradient-to-br from-[#1E3A5F] to-[#132944] text-white shadow-lg hover:-translate-y-1.5 hover:shadow-xl transition-all duration-200 flex flex-col justify-between gap-6"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-12 w-12 rounded-2xl bg-white/12 flex items-center justify-center">
                  <GraduationCap className="h-6 w-6 text-[#F59E0B]" />
                </div>
                <span className="font-mono-badge text-xs font-semibold px-3 py-1 rounded-full bg-white/12 inline-flex items-center gap-1">
                  <BarChart3 className="h-3.5 w-3.5" />
                  Zero-Prompt
                </span>
              </div>

              <h3 className="font-heading text-2xl font-extrabold">
                Giảng viên &amp; Giáo viên
              </h3>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                Giao diện 1 chạm không cần Prompt: <strong>Tạo Slide giảng dạy</strong>, <strong>Ngân hàng đề Bloom</strong> &amp; <strong>Bản đồ nhiệt lỗ hổng lớp học</strong>.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 font-heading text-sm font-extrabold text-[#F59E0B] group-hover:translate-x-1 transition">
              <span>Vào không gian Giảng viên</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </button>

          {/* Card 3: Phụ huynh (Warm Amber #F59E0B) */}
          <button
            id="role-parent"
            type="button"
            onClick={() => goToWorkspace("parent")}
            className="group text-left rounded-3xl p-7 bg-gradient-to-br from-[#FEF3C7] via-[#FDE68A] to-[#F59E0B]/85 text-[#152C48] border border-amber-300 shadow-lg hover:-translate-y-1.5 hover:shadow-xl transition-all duration-200 flex flex-col justify-between gap-6"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-12 w-12 rounded-2xl bg-white/75 flex items-center justify-center">
                  <HeartHandshake className="h-6 w-6 text-[#0D9488]" />
                </div>
                <span className="font-mono-badge text-xs font-bold px-3 py-1 rounded-full bg-white/75 text-[#152C48]">
                  Chữ lớn 18.5px
                </span>
              </div>

              <h3 className="font-heading text-2xl font-extrabold">
                Bậc Phụ huynh
              </h3>
              <p className="text-sm sm:text-base text-[#1E293B] leading-relaxed">
                <strong>Báo cáo 3 dòng</strong> tinh gọn qua Zalo/Email, <strong>Bộ câu hỏi đố vui cùng con</strong> trên bàn ăn &amp; <strong>Nghe tóm tắt bằng giọng nói</strong>.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 font-heading text-sm font-extrabold text-[#0F766E] group-hover:translate-x-1 transition">
              <span>Vào Góc Phụ huynh</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-8 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-[#64748B]">
          <div className="flex items-center gap-2 font-heading font-bold text-[#1E3A5F]">
            <Sparkles className="h-4 w-4 text-[#F59E0B]" />
            <span>LumiNote — Thắp sáng tri thức</span>
          </div>
          <p>
            Thiết kế cho hệ sinh thái học tập Việt Nam • Học chủ động theo triết lý Socratic
          </p>
        </div>
      </footer>
    </div>
  );
}

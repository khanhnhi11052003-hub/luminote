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
  RotateCcw,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Info,
  X,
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

type MiniPreviewTab = "cornell" | "flashcard" | "rag";

interface RagPreviewClaim {
  id: string;
  title: string;
  claim: string;
  citation: string;
  isEnrichment: boolean;
}

interface SourceSegment {
  tag: string;
  body: string;
}

function parseSourceSegments(rawText: string): SourceSegment[] {
  const parts = rawText
    .split(/(?=\[(?:Trang|Slide|\d{2}:\d{2})[^\]]*\])/g)
    .map((s) => s.trim())
    .filter(Boolean);

  return parts.map((part, idx) => {
    const match = part.match(/^\[([^\]]+)\]\s*([\s\S]*)$/);
    if (match) {
      return { tag: match[1].trim(), body: match[2].trim() };
    }
    return { tag: `Đoạn ${idx + 1}`, body: part };
  });
}

function buildRagPreviewClaims(nb: StudyNotebook): RagPreviewClaim[] {
  const claims: RagPreviewClaim[] = [];
  const usedCitations = new Set<string>();

  for (const sec of nb.outline.sections) {
    if (sec.sourceType === "source") {
      claims.push({
        id: sec.id,
        title: sec.heading,
        claim: sec.content,
        citation: sec.citation,
        isEnrichment: false,
      });
      usedCitations.add(sec.citation);
    }
  }

  for (const card of nb.flashcards) {
    if (
      card.citation &&
      !card.citation.includes("Mở rộng") &&
      !usedCitations.has(card.citation)
    ) {
      claims.push({
        id: card.id,
        title: card.front,
        claim: card.back,
        citation: card.citation,
        isEnrichment: false,
      });
      usedCitations.add(card.citation);
    }
  }

  const enrichmentSec = nb.outline.sections.find(
    (s) => s.sourceType === "enrichment"
  );
  if (enrichmentSec) {
    claims.push({
      id: enrichmentSec.id,
      title: enrichmentSec.heading,
      claim: enrichmentSec.content,
      citation: enrichmentSec.citation || "Lumi Mở rộng",
      isEnrichment: true,
    });
  }

  return claims;
}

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
  const [previewTab, setPreviewTab] = useState<MiniPreviewTab>("cornell");
  const [cornellMaskNotes, setCornellMaskNotes] = useState(false);
  const [revealedCornellIds, setRevealedCornellIds] = useState<string[]>([]);
  const [miniCardIdx, setMiniCardIdx] = useState(0);
  const [miniCardFlipped, setMiniCardFlipped] = useState(false);
  const [miniShowHint, setMiniShowHint] = useState(false);
  const [miniFsrsFeedback, setMiniFsrsFeedback] = useState<string | null>(null);
  const [selectedRagIdx, setSelectedRagIdx] = useState(0);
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
    setCornellMaskNotes(false);
    setRevealedCornellIds([]);
    setMiniCardIdx(0);
    setMiniCardFlipped(false);
    setMiniShowHint(false);
    setMiniFsrsFeedback(null);
    setSelectedRagIdx(0);
  };

  const handleMiniFsrsRate = (label: string, interval: string) => {
    if (!previewNb || previewNb.flashcards.length === 0) return;
    const total = previewNb.flashcards.length;
    const nextIdx = (miniCardIdx + 1) % total;
    setMiniFsrsFeedback(
      `Đã ghi nhận "${label}" → hẹn ôn lại sau ${interval}${
        total > 1 ? ` • Đã chuyển sang thẻ ${nextIdx + 1}/${total}` : ""
      }`
    );
    setMiniCardFlipped(false);
    setMiniShowHint(false);
    if (total > 1) {
      setMiniCardIdx(nextIdx);
    }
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

          <nav className="hidden lg:flex items-center gap-6 text-sm font-heading font-semibold text-[#475569]">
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
            <a href="#pricing" className="whitespace-nowrap hover:text-[#0F2544] transition">
              Bảng giá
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
          2. HERO SECTION & INTERACTIVE UPLOAD DROPZONE (COMPACT LAPTOP FIT)
         ===================================================================== */}
      <section id="top" className="pt-7 pb-10 sm:pt-9 sm:pb-12 px-4 sm:px-6 bg-white border-b border-slate-200/70">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F3EEFF] border border-[#DDD6FE] text-[11px] sm:text-xs font-heading font-semibold text-[#6D28D9]">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>Nền tảng EdTech AI chuẩn sư phạm cho Sinh viên, Giảng viên &amp; Phụ huynh</span>
          </div>

          <h1 className="font-heading text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-[-0.025em] text-[#0F2544] leading-[1.16] max-w-3xl mx-auto">
            Tải tài liệu một lần.{" "}
            <span className="text-[#1E3A5F] block sm:inline">Sáng tỏ mọi kiến thức cùng AI.</span>
          </h1>

          <p className="text-sm sm:text-[15px] text-[#475569] max-w-2xl mx-auto leading-relaxed line-clamp-2">
            Biến PDF, Word, ảnh chụp bài giảng hay YouTube thành Đề cương Cornell,
            <br className="hidden sm:inline" /> Flashcard FSRS, Quiz, Podcast 2 MC và Slide .pptx có trích dẫn chỉ trong vài giây.
          </p>

          {/* Interactive Dropzone */}
          <div className="pt-1 max-w-3xl mx-auto">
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
              className={`rounded-2xl border-2 border-dashed p-4 sm:p-6 bg-[#F8FAFD] transition-all duration-200 ${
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
                className="cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-3.5 py-1 text-center sm:text-left"
              >
                <div className="h-11 w-11 rounded-xl bg-[#0F2544] text-white flex items-center justify-center shadow-xs shrink-0">
                  {uploading ? (
                    <Loader2 className="h-5 w-5 animate-spin text-[#22D3EE]" />
                  ) : (
                    <Upload className="h-5 w-5 text-[#22D3EE]" />
                  )}
                </div>

                <div>
                  <p className="font-heading text-sm sm:text-[15px] font-bold text-[#0F2544]">
                    {uploading
                      ? uploadStatus || "Đang phân tích tài liệu..."
                      : "Kéo thả file PDF, Word, ảnh chụp bài giảng hoặc bấm để tải lên"}
                  </p>
                  <p className="font-mono-badge text-[11px] sm:text-xs text-[#64748B] mt-0.5">
                    Hỗ trợ tải nhiều tệp cùng lúc • Tự động OCR trang scan &amp; trích dẫn nguồn gốc
                  </p>
                </div>
              </div>

              {uploadError && (
                <p className="mt-3 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl py-2 px-3">
                  {uploadError}
                </p>
              )}

              {/* Quick Sample Triggers */}
              <div className="mt-4 pt-3.5 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-center gap-2">
                <span className="text-xs font-heading font-semibold text-[#64748B] whitespace-nowrap">
                  Bấm thử học liệu mẫu:
                </span>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSampleClick("kinh-te-so")}
                    className={`whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-heading font-semibold transition ${
                      activePresetKey === "kinh-te-so"
                        ? "border-[#0F2544] bg-[#0F2544] text-white shadow-xs"
                        : "border-slate-200 bg-white hover:border-[#1E3A5F] text-[#0F2544]"
                    }`}
                  >
                    <FileText
                      className={`h-3.5 w-3.5 shrink-0 ${
                        activePresetKey === "kinh-te-so" ? "text-[#22D3EE]" : "text-[#0891B2]"
                      }`}
                    />
                    Giáo trình Kinh tế số.pdf
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSampleClick("chuoi-cung-ung")}
                    className={`whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-heading font-semibold transition ${
                      activePresetKey === "chuoi-cung-ung"
                        ? "border-[#0F2544] bg-[#0F2544] text-white shadow-xs"
                        : "border-slate-200 bg-white hover:border-[#1E3A5F] text-[#0F2544]"
                    }`}
                  >
                    <Presentation
                      className={`h-3.5 w-3.5 shrink-0 ${
                        activePresetKey === "chuoi-cung-ung" ? "text-[#C4B5FD]" : "text-[#7C3AED]"
                      }`}
                    />
                    Bài giảng Chuỗi cung ứng.pptx
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSampleClick("youtube-ai")}
                    className={`whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-heading font-semibold transition ${
                      activePresetKey === "youtube-ai"
                        ? "border-[#0F2544] bg-[#0F2544] text-white shadow-xs"
                        : "border-slate-200 bg-white hover:border-[#1E3A5F] text-[#0F2544]"
                    }`}
                  >
                    <Youtube
                      className={`h-3.5 w-3.5 shrink-0 ${
                        activePresetKey === "youtube-ai" ? "text-rose-300" : "text-rose-600"
                      }`}
                    />
                    Link YouTube
                  </button>
                </div>
              </div>

              {/* Interactive 3-Tab Mini-Preview */}
              {previewNb && (() => {
                const currentCard =
                  previewNb.flashcards[miniCardIdx] || previewNb.flashcards[0];
                const ragClaims = buildRagPreviewClaims(previewNb);
                const activeClaim = ragClaims[selectedRagIdx] || ragClaims[0];
                const sourceSegments = parseSourceSegments(previewNb.rawText);

                return (
                  <div className="mt-4 text-left rounded-2xl bg-white border border-slate-200/90 p-4 sm:p-5 space-y-3.5 shadow-sm lumi-subtab-panel">
                    {/* Header + Tab Switcher + Open CTA */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                      <div className="min-w-0 flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#ECFEFF] text-[#0E7490] font-mono-badge text-[10px] font-semibold">
                              Xem trước tương tác
                            </span>
                            <span className="font-mono-badge text-[11px] text-[#64748B] truncate">
                              {previewNb.sourceName}
                            </span>
                          </div>
                          <h3 className="font-heading text-sm sm:text-[15px] font-bold text-[#0F2544] truncate mt-0.5">
                            {previewNb.title}
                          </h3>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setPreviewNb(null);
                            setActivePresetKey(null);
                          }}
                          title="Đóng xem trước"
                          className="md:hidden p-1.5 rounded-lg text-[#64748B] hover:text-[#0F2544] hover:bg-slate-100 transition"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F4F7FB] border border-slate-200/80 overflow-x-auto max-w-full">
                          <button
                            type="button"
                            onClick={() => setPreviewTab("cornell")}
                            className={`whitespace-nowrap px-2.5 py-1.5 rounded-lg font-heading text-xs font-semibold transition ${
                              previewTab === "cornell"
                                ? "bg-[#0F2544] text-white shadow-xs"
                                : "text-[#475569] hover:text-[#0F2544]"
                            }`}
                          >
                            Đề cương Cornell
                          </button>
                          <button
                            type="button"
                            onClick={() => setPreviewTab("flashcard")}
                            className={`whitespace-nowrap px-2.5 py-1.5 rounded-lg font-heading text-xs font-semibold transition ${
                              previewTab === "flashcard"
                                ? "bg-[#0F2544] text-white shadow-xs"
                                : "text-[#475569] hover:text-[#0F2544]"
                            }`}
                          >
                            Flashcard FSRS
                          </button>
                          <button
                            type="button"
                            onClick={() => setPreviewTab("rag")}
                            className={`whitespace-nowrap px-2.5 py-1.5 rounded-lg font-heading text-xs font-semibold transition ${
                              previewTab === "rag"
                                ? "bg-[#0F2544] text-white shadow-xs"
                                : "text-[#475569] hover:text-[#0F2544]"
                            }`}
                          >
                            Trích dẫn RAG
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => goToWorkspace(role, previewNb)}
                          className="whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F2544] hover:bg-[#1E3A5F] text-white font-heading text-xs font-semibold transition"
                        >
                          <span>Mở trọn bộ</span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setPreviewNb(null);
                            setActivePresetKey(null);
                          }}
                          title="Thu gọn khung xem trước"
                          className="hidden md:inline-flex p-1.5 rounded-lg text-[#64748B] hover:text-[#0F2544] hover:bg-slate-100 transition"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* TAB 1: CORNELL OUTLINE */}
                    {previewTab === "cornell" && (
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <p className="text-[#475569]">
                            Cấu trúc <strong className="text-[#0F2544]">Cornell 2 cột</strong> giúp tự đặt câu hỏi gợi mở và chủ động dò bài trước kỳ thi.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setCornellMaskNotes((v) => !v);
                              setRevealedCornellIds([]);
                            }}
                            className={`whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-heading text-[11px] font-semibold transition ${
                              cornellMaskNotes
                                ? "border-[#7C3AED] bg-[#F3EEFF] text-[#6D28D9]"
                                : "border-slate-200 bg-[#F8FAFD] text-[#1E3A5F] hover:border-[#1E3A5F]"
                            }`}
                          >
                            {cornellMaskNotes ? (
                              <>
                                <Eye className="h-3.5 w-3.5" />
                                <span>Hiện lại toàn bộ ghi chép</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-3.5 w-3.5" />
                                <span>Thử che ghi chép để tự dò bài</span>
                              </>
                            )}
                          </button>
                        </div>

                        <div className="rounded-xl border border-slate-200 overflow-hidden divide-y divide-slate-200">
                          <div className="hidden sm:grid sm:grid-cols-12 bg-[#F4F7FB] text-[11px] font-heading font-bold text-[#1E3A5F]">
                            <div className="col-span-4 px-3.5 py-2 border-r border-slate-200">
                              Câu hỏi gợi mở (Cue)
                            </div>
                            <div className="col-span-8 px-3.5 py-2">
                              Ghi chép &amp; Luận điểm cốt lõi (Notes)
                            </div>
                          </div>

                          {previewNb.outline.sections.map((sec) => {
                            const isMasked =
                              cornellMaskNotes && !revealedCornellIds.includes(sec.id);
                            const isSource = sec.sourceType === "source";

                            return (
                              <div
                                key={sec.id}
                                className="grid grid-cols-1 sm:grid-cols-12 bg-white text-xs"
                              >
                                <div className="sm:col-span-4 p-3 sm:border-r border-slate-100 bg-[#FAFBFD] space-y-2">
                                  <p className="font-heading font-semibold text-[#0F2544] leading-snug">
                                    {sec.cue}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const matchIdx = ragClaims.findIndex(
                                        (c) => c.id === sec.id
                                      );
                                      if (matchIdx >= 0) setSelectedRagIdx(matchIdx);
                                      setPreviewTab("rag");
                                    }}
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono-badge text-[10px] font-semibold transition ${
                                      isSource
                                        ? "bg-[#ECFEFF] text-[#0E7490] hover:bg-[#CFFAFE]"
                                        : "bg-[#F3EEFF] text-[#6D28D9] hover:bg-[#EDE9FE]"
                                    }`}
                                  >
                                    <span>[{sec.citation}]</span>
                                    <span className="underline">Đối chiếu</span>
                                  </button>
                                </div>

                                <div className="sm:col-span-8 p-3 space-y-1.5 relative">
                                  <div className="font-heading font-bold text-[#0F2544]">
                                    {sec.heading}
                                  </div>
                                  {isMasked ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setRevealedCornellIds((prev) => [...prev, sec.id])
                                      }
                                      className="w-full py-3 px-3 rounded-lg border border-dashed border-[#C4B5FD] bg-[#F3EEFF]/50 text-[#6D28D9] font-heading text-xs font-semibold hover:bg-[#F3EEFF] transition text-center"
                                    >
                                      Hãy tự nhẩm câu trả lời từ cột trái • Bấm để mở đáp án
                                    </button>
                                  ) : (
                                    <>
                                      <p className="text-[#475569] leading-relaxed">
                                        {sec.content}
                                      </p>
                                      <ul className="space-y-1 pt-0.5 text-[#334155]">
                                        {sec.keyPoints.map((kp, i) => (
                                          <li key={i} className="flex items-start gap-1.5">
                                            <span className="h-1.5 w-1.5 rounded-full bg-[#0891B2] mt-1.5 shrink-0" />
                                            <span>{kp}</span>
                                          </li>
                                        ))}
                                      </ul>
                                    </>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* TAB 2: FLASHCARD FSRS */}
                    {previewTab === "flashcard" && currentCard && (
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-mono-badge text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-[#EEF4FB] text-[#1E3A5F]">
                              Thẻ {miniCardIdx + 1} / {previewNb.flashcards.length}
                            </span>
                            <span className="text-[#64748B]">
                              Bấm trực tiếp vào thẻ để lật Mặt trước ↔ Mặt sau
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {currentCard.hint && (
                              <button
                                type="button"
                                onClick={() => setMiniShowHint((v) => !v)}
                                className="whitespace-nowrap inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-[#F8FAFD] hover:border-[#1E3A5F] text-[11px] font-heading font-semibold text-[#1E3A5F] transition"
                              >
                                <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                                <span>{miniShowHint ? "Ẩn gợi ý" : "Gợi ý"}</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setMiniCardIdx((prev) =>
                                  prev === 0
                                    ? previewNb.flashcards.length - 1
                                    : prev - 1
                                );
                                setMiniCardFlipped(false);
                                setMiniShowHint(false);
                              }}
                              className="p-1 rounded-lg border border-slate-200 hover:bg-slate-50 text-[#1E3A5F]"
                              title="Thẻ trước"
                            >
                              <ChevronLeft className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setMiniCardIdx(
                                  (prev) => (prev + 1) % previewNb.flashcards.length
                                );
                                setMiniCardFlipped(false);
                                setMiniShowHint(false);
                              }}
                              className="p-1 rounded-lg border border-slate-200 hover:bg-slate-50 text-[#1E3A5F]"
                              title="Thẻ tiếp theo"
                            >
                              <ChevronRight className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setMiniCardFlipped((v) => !v)}
                          className={`w-full text-left rounded-xl border p-4 sm:p-5 transition-all cursor-pointer ${
                            miniCardFlipped
                              ? "bg-[#0F2544] border-[#0F2544] text-white"
                              : "bg-[#F8FAFD] border-slate-200 hover:border-[#1E3A5F] text-[#0F2544]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span
                              className={`font-mono-badge text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                                miniCardFlipped
                                  ? "bg-white/15 text-[#22D3EE]"
                                  : "bg-[#ECFEFF] text-[#0E7490]"
                              }`}
                            >
                              {miniCardFlipped ? "Mặt sau • Đáp án" : "Mặt trước • Câu hỏi"}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 text-[11px] font-heading font-semibold ${
                                miniCardFlipped ? "text-slate-300" : "text-[#64748B]"
                              }`}
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              <span>Bấm để lật thẻ</span>
                            </span>
                          </div>

                          <p className="font-heading text-sm sm:text-base font-bold leading-relaxed">
                            {miniCardFlipped ? currentCard.back : currentCard.front}
                          </p>

                          {!miniCardFlipped && miniShowHint && currentCard.hint && (
                            <p className="mt-2.5 text-xs text-[#6D28D9] bg-[#F3EEFF] border border-[#DDD6FE] rounded-lg px-3 py-1.5">
                              Gợi ý: {currentCard.hint}
                            </p>
                          )}

                          {miniCardFlipped && currentCard.citation && (
                            <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between gap-2 text-[11px]">
                              <span className="font-mono-badge text-[#22D3EE]">
                                Nguồn: [{currentCard.citation}]
                              </span>
                              <span className="text-slate-300">
                                Chọn mức độ nhớ bên dưới để FSRS tính lịch ôn
                              </span>
                            </div>
                          )}
                        </button>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {[
                            {
                              label: "Quên",
                              interval: "10 phút",
                              cls: "border-rose-200 bg-rose-50/70 text-rose-800 hover:bg-rose-100",
                            },
                            {
                              label: "Khó",
                              interval: "1 ngày",
                              cls: "border-amber-200 bg-amber-50/70 text-amber-800 hover:bg-amber-100",
                            },
                            {
                              label: "Tốt",
                              interval: "4 ngày",
                              cls: "border-[#A5F3FC] bg-[#ECFEFF] text-[#0E7490] hover:bg-[#CFFAFE]",
                            },
                            {
                              label: "Dễ",
                              interval: "7 ngày",
                              cls: "border-[#DDD6FE] bg-[#F3EEFF] text-[#6D28D9] hover:bg-[#EDE9FE]",
                            },
                          ].map((btn) => (
                            <button
                              key={btn.label}
                              type="button"
                              onClick={() => handleMiniFsrsRate(btn.label, btn.interval)}
                              className={`whitespace-nowrap px-3 py-2 rounded-xl border font-heading text-xs font-semibold transition flex items-center justify-between ${btn.cls}`}
                            >
                              <span>{btn.label}</span>
                              <span className="font-mono-badge text-[11px] opacity-85">
                                {btn.interval}
                              </span>
                            </button>
                          ))}
                        </div>

                        {miniFsrsFeedback && (
                          <div className="flex items-center gap-2 text-xs font-medium text-[#0E7490] bg-[#ECFEFF] border border-[#A5F3FC] rounded-xl px-3 py-2">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0891B2]" />
                            <span>{miniFsrsFeedback}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* TAB 3: RAG CITATION VERIFIER */}
                    {previewTab === "rag" && activeClaim && (
                      <div className="space-y-2.5">
                        <p className="text-xs text-[#475569]">
                          Bấm chọn từng luận điểm AI bên trái để <strong className="text-[#0F2544]">đối chiếu trực tiếp với đoạn trích tài liệu gốc</strong> bên phải — kiểm chứng chống ảo giác trong 1 giây.
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                          {/* Left: AI Claims */}
                          <div className="md:col-span-5 space-y-2">
                            {ragClaims.map((item, idx) => {
                              const selected = idx === selectedRagIdx;
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  onClick={() => setSelectedRagIdx(idx)}
                                  className={`w-full text-left rounded-xl border p-3 transition space-y-1.5 ${
                                    selected
                                      ? "border-[#0F2544] bg-[#EEF4FB] shadow-xs"
                                      : "border-slate-200 bg-white hover:border-slate-300"
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span
                                      className={`font-mono-badge text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                                        item.isEnrichment
                                          ? "bg-[#F3EEFF] text-[#6D28D9]"
                                          : "bg-[#ECFEFF] text-[#0E7490]"
                                      }`}
                                    >
                                      [{item.citation}]
                                    </span>
                                    {selected && (
                                      <span className="text-[10px] font-heading font-bold text-[#0F2544]">
                                        Đang đối chiếu →
                                      </span>
                                    )}
                                  </div>
                                  <div className="font-heading text-xs font-bold text-[#0F2544] line-clamp-1">
                                    {item.title}
                                  </div>
                                  <p className="text-[11px] text-[#475569] line-clamp-2 leading-relaxed">
                                    {item.claim}
                                  </p>
                                </button>
                              );
                            })}
                          </div>

                          {/* Right: Original Source Passage */}
                          <div className="md:col-span-7 rounded-xl border border-slate-200 bg-[#F8FAFD] p-3.5 space-y-2.5">
                            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
                              <span className="font-heading text-xs font-bold text-[#0F2544]">
                                Văn bản trích xuất từ {previewNb.sourceName}
                              </span>
                              <span className="font-mono-badge text-[10px] font-semibold text-[#0891B2]">
                                Zero-Hallucination RAG
                              </span>
                            </div>

                            {activeClaim.isEnrichment && (
                              <div className="rounded-xl border border-[#DDD6FE] bg-[#F3EEFF] p-3 text-xs space-y-1">
                                <div className="font-heading font-bold text-[#6D28D9]">
                                  [Lumi Mở rộng] — Tri thức liên hệ thực tiễn được tách bạch
                                </div>
                                <p className="text-[#4C1D95] leading-relaxed">
                                  Mục này không nằm trong trang gốc mà được AI bổ sung để mở rộng ví dụ thực tế Việt Nam, luôn gắn nhãn riêng để người học không nhầm với nội dung thi trong giáo trình.
                                </p>
                              </div>
                            )}

                            <div className="space-y-2">
                              {sourceSegments.map((seg) => {
                                const isMatched =
                                  !activeClaim.isEnrichment &&
                                  activeClaim.citation.includes(seg.tag);

                                return (
                                  <div
                                    key={seg.tag}
                                    className={`rounded-xl border p-2.5 text-xs transition-all ${
                                      isMatched
                                        ? "border-[#0891B2] bg-[#ECFEFF]/90 text-[#0F2544] ring-1 ring-[#0891B2]/30"
                                        : "border-slate-200/70 bg-white/70 text-[#64748B]"
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-2 mb-1">
                                      <span
                                        className={`font-mono-badge text-[10px] font-bold px-2 py-0.5 rounded ${
                                          isMatched
                                            ? "bg-[#0F2544] text-[#22D3EE]"
                                            : "bg-slate-100 text-[#475569]"
                                        }`}
                                      >
                                        [{seg.tag}]
                                      </span>
                                      {isMatched && (
                                        <span className="inline-flex items-center gap-1 font-heading text-[11px] font-bold text-[#0E7490]">
                                          <CheckCircle2 className="h-3.5 w-3.5 text-[#0891B2]" />
                                          <span>Khớp nguồn tài liệu gốc</span>
                                        </span>
                                      )}
                                    </div>
                                    <p className="leading-relaxed whitespace-pre-line">
                                      {seg.body}
                                    </p>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Trust Stats Bar */}
          <div className="pt-1 flex flex-wrap items-center justify-center gap-x-7 gap-y-1.5 text-xs font-medium text-[#64748B]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#0891B2]" />
              Trích dẫn từng trang chống ảo giác AI
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#7C3AED]" />
              Phân quyền riêng tư minh bạch cho 3 vai trò
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#1E3A5F]" />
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
          4. FEATURE INTRODUCTION — ASYMMETRIC 4-CELL BENTO GRID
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

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* BENTO CELL 1 — LARGE (7 COLS): ĐỀ CƯƠNG TRÍCH DẪN */}
            <div className="group md:col-span-7 relative rounded-2xl bg-[#F8FAFD] hover:bg-white border border-slate-200/90 hover:border-[#1E3A5F]/35 p-6 sm:p-7 flex flex-col justify-between gap-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="h-11 w-11 rounded-xl bg-[#EEF4FB] border border-[#D8E4F2] flex items-center justify-center shrink-0">
                    <BookOpen className="h-5 w-5 text-[#1E3A5F]" />
                  </div>

                  {/* Corner Mini UI Illustration: 2-Column Cornell + Source Pill */}
                  <div
                    aria-hidden="true"
                    className="rounded-xl bg-white border border-slate-200/90 px-2.5 py-2 shadow-2xs transition-transform duration-200 group-hover:scale-[1.03] select-none"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-6 space-y-1 border-r border-slate-200 pr-1.5">
                        <div className="h-1.5 w-full rounded-full bg-[#1E3A5F]/70" />
                        <div className="h-1.5 w-3.5 rounded-full bg-slate-300" />
                      </div>
                      <div className="w-14 space-y-1">
                        <div className="h-1.5 w-full rounded-full bg-slate-300" />
                        <div className="h-1.5 w-10 rounded-full bg-slate-200" />
                      </div>
                      <span className="font-mono-badge text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Tr.14
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="font-heading text-lg sm:text-xl font-bold text-[#0F2544]">
                    Đề cương trích dẫn
                  </h3>
                  <p className="text-xs font-medium text-[#94A3B8]">
                    Tóm tắt 2 cột rõ ràng, bấm một chạm mở đúng trang sách gốc
                  </p>
                </div>

                <p className="text-sm text-[#475569] leading-relaxed">
                  Chuyển đổi mượt giữa Ghi chú Cornell 2 cột, Sơ đồ tư duy và Tóm tắt 1 trang; mọi luận điểm đều gắn nhãn đối chiếu trực tiếp giúp chống ảo giác AI.
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200/70 flex flex-wrap items-center gap-2 text-[11px] font-mono-badge text-[#475569]">
                <span className="px-2.5 py-0.5 rounded-md bg-white border border-slate-200/80">
                  Cornell 2 cột
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-white border border-slate-200/80">
                  Sơ đồ tư duy
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-white border border-slate-200/80">
                  Tóm tắt 1 trang
                </span>
              </div>
            </div>

            {/* BENTO CELL 2 — SMALL (5 COLS): FLASHCARD FSRS & QUIZ BLOOM */}
            <div className="group md:col-span-5 relative rounded-2xl bg-[#F8FAFD] hover:bg-white border border-slate-200/90 hover:border-[#0891B2]/40 p-6 sm:p-7 flex flex-col justify-between gap-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="h-11 w-11 rounded-xl bg-[#ECFEFF] border border-[#A5F3FC] flex items-center justify-center shrink-0">
                    <Layers className="h-5 w-5 text-[#0891B2]" />
                  </div>

                  {/* Corner Mini UI Illustration: Stacked Flashcard + FSRS Interval */}
                  <div
                    aria-hidden="true"
                    className="relative rounded-xl bg-white border border-slate-200/90 px-2.5 py-1.5 shadow-2xs transition-transform duration-200 group-hover:scale-[1.03] select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-[#0891B2]" />
                      <span className="font-mono-badge text-[10px] font-bold text-[#0E7490]">
                        FSRS • 4 ngày
                      </span>
                    </div>
                    <div className="mt-1 h-1 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full w-3/4 rounded-full bg-[#0891B2]" />
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="font-heading text-lg font-bold text-[#0F2544]">
                    Flashcard FSRS &amp; Quiz Bloom
                  </h3>
                  <p className="text-xs font-medium text-[#94A3B8]">
                    Tự nhắc ôn đúng thời điểm vàng sắp quên
                  </p>
                </div>

                <p className="text-sm text-[#475569] leading-relaxed">
                  Tính lịch lặp lại theo đường cong trí nhớ cá nhân, kết hợp trắc nghiệm 4 mức tư duy Bloom kèm giải thích và mẹo ghi nhớ nhanh.
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between text-[11px] font-mono-badge text-[#0E7490]">
                <span>Lật thẻ 3D • 4 mức nhớ</span>
                <span>Thang Bloom</span>
              </div>
            </div>

            {/* BENTO CELL 3 — SMALL (5 COLS): PODCAST 2 MC & FEYNMAN */}
            <div className="group md:col-span-5 relative rounded-2xl bg-[#F8FAFD] hover:bg-white border border-slate-200/90 hover:border-[#7C3AED]/40 p-6 sm:p-7 flex flex-col justify-between gap-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="h-11 w-11 rounded-xl bg-[#F3EEFF] border border-[#DDD6FE] flex items-center justify-center shrink-0">
                    <Mic className="h-5 w-5 text-[#7C3AED]" />
                  </div>

                  {/* Corner Mini UI Illustration: Mini Audio Waveform Pill */}
                  <div
                    aria-hidden="true"
                    className="rounded-xl bg-white border border-slate-200/90 px-2.5 py-2 shadow-2xs transition-transform duration-200 group-hover:scale-[1.03] select-none flex items-center gap-2"
                  >
                    <div className="flex items-end gap-0.5 h-3.5">
                      <span className="w-0.5 h-1.5 rounded-full bg-[#7C3AED]" />
                      <span className="w-0.5 h-3.5 rounded-full bg-[#7C3AED]" />
                      <span className="w-0.5 h-2 rounded-full bg-[#7C3AED]/70" />
                      <span className="w-0.5 h-3 rounded-full bg-[#7C3AED]" />
                      <span className="w-0.5 h-1.5 rounded-full bg-[#7C3AED]/70" />
                    </div>
                    <span className="font-mono-badge text-[10px] font-bold text-[#6D28D9]">
                      2 MC • Live
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="font-heading text-lg font-bold text-[#0F2544]">
                    Podcast 2 MC &amp; Feynman
                  </h3>
                  <p className="text-xs font-medium text-[#94A3B8]">
                    Nghe thảo luận rảnh tay và tập giảng lại bài bằng giọng nói
                  </p>
                </div>

                <p className="text-sm text-[#475569] leading-relaxed">
                  Giọng đọc Neural 2 MC Hoàng Nam &amp; Khánh Nhi đối thoại tự nhiên, đi kèm chế độ giảng lại bài (Feynman) giúp phát hiện ngay lỗ hổng tư duy.
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between text-[11px] font-mono-badge text-[#6D28D9]">
                <span>Gemini Multi-Speaker</span>
                <span>Phản biện Socratic</span>
              </div>
            </div>

            {/* BENTO CELL 4 — LARGE (7 COLS): STUDIO SLIDE .PPTX */}
            <div className="group md:col-span-7 relative rounded-2xl bg-[#F8FAFD] hover:bg-white border border-slate-200/90 hover:border-[#1E3A5F]/35 p-6 sm:p-7 flex flex-col justify-between gap-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="h-11 w-11 rounded-xl bg-[#EEF4FB] border border-[#D8E4F2] flex items-center justify-center shrink-0">
                    <Presentation className="h-5 w-5 text-[#1E3A5F]" />
                  </div>

                  {/* Corner Mini UI Illustration: 16:9 Slide Canvas + .PPTX Badge */}
                  <div
                    aria-hidden="true"
                    className="rounded-xl bg-white border border-slate-200/90 px-2.5 py-2 shadow-2xs transition-transform duration-200 group-hover:scale-[1.03] select-none flex items-center gap-2"
                  >
                    <div className="w-10 h-6 rounded border border-slate-200 bg-[#F4F7FB] p-1 flex flex-col justify-between">
                      <div className="h-1 w-6 rounded-full bg-[#0F2544]" />
                      <div className="flex items-center gap-1">
                        <div className="h-1.5 w-4 rounded-xs bg-[#0891B2]/50" />
                        <div className="h-1.5 w-3 rounded-xs bg-slate-300" />
                      </div>
                    </div>
                    <span className="font-mono-badge text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#0F2544] text-white">
                      .PPTX
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="font-heading text-lg sm:text-xl font-bold text-[#0F2544]">
                    Studio Slide .pptx
                  </h3>
                  <p className="text-xs font-medium text-[#94A3B8]">
                    Xuất file thuyết trình kèm kịch bản nói chỉ với một cú nhấp
                  </p>
                </div>

                <p className="text-sm text-[#475569] leading-relaxed">
                  Tự động thiết kế bố cục slide thuyết trình, soạn sẵn lời dẫn diễn giả (Speaker Notes), dự đoán 5 câu hỏi phản biện Q&amp;A và xuất thẳng ra PowerPoint (.pptx) hoặc đề thi Word (.docx).
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200/70 flex flex-wrap items-center gap-2 text-[11px] font-mono-badge text-[#475569]">
                <span className="px-2.5 py-0.5 rounded-md bg-white border border-slate-200/80">
                  Bố cục 16:9 chuẩn
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-white border border-slate-200/80">
                  Kịch bản thuyết trình
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-white border border-slate-200/80">
                  5 câu hỏi Q&amp;A dự phòng
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. AI LEARNING WORKFLOW ILLUSTRATION
         ===================================================================== */}
      <section id="workflow" className="py-16 sm:py-20 px-4 sm:px-6 max-w-7xl mx-auto w-full space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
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
            <div
              key={w.step}
              className={`lumi-card p-6 space-y-4 relative ${
                w.step === "02" ? "ring-1 ring-[#7C3AED]/35 border-[#DDD6FE]" : ""
              }`}
            >
              <div className="flex items-center justify-between">
                <div className={`h-11 w-11 rounded-xl border flex items-center justify-center ${w.accent}`}>
                  {w.icon}
                </div>
                <span
                  className={`font-mono-badge text-xs font-bold ${
                    w.step === "02" ? "text-[#6D28D9]" : "text-[#94A3B8]"
                  }`}
                >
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

        {/* Step 02 Spotlight: Side-by-Side Text + Real UI Mockup Card */}
        <div className="rounded-2xl bg-white border border-slate-200/90 p-6 sm:p-8 lg:p-10 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Text Column */}
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F3EEFF] border border-[#DDD6FE] font-mono-badge text-xs font-semibold text-[#6D28D9]">
                <BrainCircuit className="h-3.5 w-3.5" />
                <span>BƯỚC 02 • PHÂN TÍCH &amp; TRÍCH DẪN RAG</span>
              </div>

              <h3 className="font-heading text-xl sm:text-2xl font-extrabold text-[#0F2544] leading-snug">
                Chống ảo giác AI bằng hệ thống huy hiệu nguồn kép minh bạch
              </h3>

              <p className="text-sm text-[#475569] leading-relaxed">
                Khi ôn thi, nỗi lo lớn nhất là AI trộn lẫn kiến thức ngoài lề vào nội dung giáo trình. LumiNote giải quyết triệt để bằng cơ chế gắn nhãn phân tầng trực quan trên từng đoạn tóm tắt:
              </p>

              <ul className="space-y-2.5 text-xs sm:text-sm text-[#334155]">
                <li className="flex items-start gap-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                  <span>
                    <strong className="text-[#0F2544]">Huy hiệu Xanh lá:</strong> Khẳng định kiến thức trích xuất chuẩn xác từ trang tài liệu gốc của bạn.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#7C3AED] mt-1.5 shrink-0" />
                  <span>
                    <strong className="text-[#0F2544]">Huy hiệu Tím:</strong> Tách riêng phần liên hệ thực tế do AI mở rộng để hiểu sâu mà không nhầm khi làm bài thi.
                  </span>
                </li>
              </ul>

              <p className="font-mono-badge text-[11px] text-[#64748B] pt-1">
                💡 Di chuột vào 2 huy hiệu bên cạnh để xem giải thích chi tiết.
              </p>
            </div>

            {/* Right UI Mockup Card */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-slate-200 bg-[#F8FAFD] p-4 sm:p-5 shadow-sm overflow-visible">
                {/* Mockup Window Top Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-4 border-b border-slate-200/80">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                      <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                      <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                    </div>
                    <span className="font-mono-badge text-xs font-semibold text-[#0F2544] ml-1">
                      Giao_trinh_Kinh_te_vi_mo.pdf
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono-badge text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                    <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                    Đã kiểm chứng RAG
                  </span>
                </div>

                {/* Sample Study Passage with Contrast Badges & Hover Tooltips */}
                <div className="rounded-xl bg-white border border-slate-200/90 p-4 sm:p-5 space-y-4 overflow-visible">
                  <div className="font-heading text-sm sm:text-base font-bold text-[#0F2544]">
                    Chương 4: Cơ chế Lạm phát Chi phí đẩy (Cost-Push Inflation)
                  </div>

                  {/* Source-backed Paragraph with Green Badge & Tooltip */}
                  <div className="rounded-xl bg-emerald-50/45 border border-emerald-200/80 p-3.5 space-y-2 overflow-visible">
                    <div className="relative inline-block group">
                      <span
                        tabIndex={0}
                        className="cursor-help inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-300 font-mono-badge text-[11px] font-bold shadow-2xs transition hover:bg-emerald-200/80 focus:outline-none"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                        <span>[Từ tài liệu gốc • Trang 14]</span>
                        <Info className="h-3 w-3 text-emerald-700 opacity-80" />
                      </span>

                      {/* Hover Tooltip */}
                      <div
                        role="tooltip"
                        className="pointer-events-none invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-150 absolute left-0 bottom-full mb-2.5 w-64 sm:w-72 z-30 rounded-xl bg-[#0F2544] text-white p-3 text-xs leading-relaxed shadow-lg"
                      >
                        <div className="font-heading font-bold text-emerald-300 mb-0.5">
                          Trích xuất nguyên bản • Trang 14
                        </div>
                        Nội dung được đối chiếu trực tiếp từ đoạn 2, trang 14 của tài liệu bạn tải lên. Bấm vào để mở trang gốc kiểm chứng — đảm bảo 0% ảo giác AI.
                        <span className="absolute left-5 top-full border-[6px] border-transparent border-t-[#0F2544]" />
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-[#1E293B] leading-relaxed">
                      Lạm phát chi phí đẩy xảy ra khi chi phí sản xuất đầu vào (nguyên liệu, năng lượng, tiền lương) tăng lên, làm đường tổng cung ngắn hạn dịch chuyển sang trái khiến mức giá chung tăng trong khi sản lượng sụt giảm.
                    </p>
                  </div>

                  {/* AI Enrichment Paragraph with Purple Badge & Tooltip */}
                  <div className="rounded-xl bg-[#F3EEFF]/55 border border-[#DDD6FE] p-3.5 space-y-2 overflow-visible">
                    <div className="relative inline-block group">
                      <span
                        tabIndex={0}
                        className="cursor-help inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F3EEFF] text-[#6D28D9] border border-[#C4B5FD] font-mono-badge text-[11px] font-bold shadow-2xs transition hover:bg-[#EDE9FE] focus:outline-none"
                      >
                        <Sparkles className="h-3 w-3 text-[#7C3AED]" />
                        <span>[Lumi Mở rộng • Ví dụ thực tế]</span>
                        <Info className="h-3 w-3 text-[#6D28D9] opacity-80" />
                      </span>

                      {/* Hover Tooltip */}
                      <div
                        role="tooltip"
                        className="pointer-events-none invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-150 absolute left-0 bottom-full mb-2.5 w-64 sm:w-72 z-30 rounded-xl bg-[#0F2544] text-white p-3 text-xs leading-relaxed shadow-lg"
                      >
                        <div className="font-heading font-bold text-[#C4B5FD] mb-0.5">
                          Tri thức bổ trợ thực tiễn từ AI
                        </div>
                        Ví dụ liên hệ đời sống do LumiNote gợi mở thêm để bạn dễ hiểu bài. Được đóng khung màu tím tách biệt để không nhầm với định nghĩa trong sách giáo khoa.
                        <span className="absolute left-5 top-full border-[6px] border-transparent border-t-[#0F2544]" />
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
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
          7. FLEXIBLE PRICING SECTION
         ===================================================================== */}
      <section id="pricing" className="py-16 sm:py-20 px-4 sm:px-6 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2.5">
          <span className="font-mono-badge text-xs font-semibold uppercase tracking-wider text-[#0891B2]">
            Bảng giá linh hoạt
          </span>
          <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-[#0F2544]">
            Chi phí hợp lý cho từng nhu cầu học &amp; dạy
          </h2>
          <p className="text-sm sm:text-base text-[#475569]">
            Bắt đầu trải nghiệm miễn phí ngay hôm nay, nâng cấp linh hoạt khi bạn cần mở khóa toàn bộ sức mạnh AI.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {/* TIER 1: GÓI KHỞI ĐẦU */}
          <div className="rounded-2xl bg-white border border-slate-200/90 p-7 flex flex-col justify-between gap-6 shadow-xs hover:border-slate-300 transition">
            <div className="space-y-5">
              <div className="space-y-2">
                <span className="inline-block font-mono-badge text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#F4F7FB] text-[#475569] border border-slate-200">
                  Trải nghiệm cơ bản
                </span>
                <h3 className="font-heading text-xl font-bold text-[#0F2544]">
                  Gói Khởi đầu
                </h3>
                <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                  Dành cho trải nghiệm cơ bản, làm quen với phương pháp học chủ động có trích dẫn nguồn.
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-baseline gap-1.5">
                <span className="font-heading text-3xl sm:text-4xl font-extrabold text-[#0F2544]">
                  0đ
                </span>
                <span className="text-xs font-medium text-[#64748B]">/ tháng</span>
              </div>

              <ul className="space-y-3 text-xs sm:text-sm text-[#334155]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#1E3A5F] mt-0.5 shrink-0" />
                  <span>Giới hạn <strong>3 tài liệu / tháng</strong> (PDF, Word, YouTube)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#1E3A5F] mt-0.5 shrink-0" />
                  <span>Đề cương Cornell 2 cột kèm trích dẫn trang gốc RAG</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#1E3A5F] mt-0.5 shrink-0" />
                  <span>Tạo bộ Flashcard &amp; câu hỏi trắc nghiệm cơ bản</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#1E3A5F] mt-0.5 shrink-0" />
                  <span>Miễn phí liên kết cổng Phụ huynh đồng hành có phân quyền</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => goToWorkspace("student")}
              className="w-full py-3 px-4 rounded-xl border border-slate-300 hover:border-[#0F2544] bg-white hover:bg-[#F8FAFD] text-[#0F2544] font-heading text-sm font-bold transition inline-flex items-center justify-center gap-2"
            >
              <span>Bắt đầu miễn phí</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* TIER 2: GÓI SINH VIÊN PRO (HIGHLIGHTED) */}
          <div className="relative rounded-2xl bg-white border-2 border-[#0F2544] ring-4 ring-[#0F2544]/6 p-7 flex flex-col justify-between gap-6 shadow-md lg:-translate-y-1.5 transition">
            <div className="absolute -top-3.5 left-6 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0F2544] text-white font-heading text-[11px] font-bold shadow-xs">
              <Sparkles className="h-3 w-3 text-[#22D3EE]" />
              <span>Được chọn nhiều nhất</span>
            </div>

            <div className="space-y-5 pt-1">
              <div className="space-y-2">
                <span className="inline-block font-mono-badge text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#ECFEFF] text-[#0E7490] border border-[#A5F3FC]">
                  Ôn thi toàn diện
                </span>
                <h3 className="font-heading text-xl font-bold text-[#0F2544]">
                  Gói Sinh viên Pro
                </h3>
                <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                  Mở khóa không giới hạn bộ công cụ ghi nhớ dài hạn, nghe giảng rảnh tay và phản biện giọng nói.
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-baseline gap-1.5">
                <span className="font-heading text-3xl sm:text-4xl font-extrabold text-[#0F2544]">
                  49.000đ
                </span>
                <span className="text-xs font-medium text-[#64748B]">/ tháng</span>
              </div>

              <ul className="space-y-3 text-xs sm:text-sm text-[#1E293B]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#0891B2] mt-0.5 shrink-0" />
                  <span><strong>Không giới hạn</strong> số tài liệu tải lên &amp; OCR ảnh chụp vở viết</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#0891B2] mt-0.5 shrink-0" />
                  <span><strong>Không giới hạn Flashcard FSRS</strong> &amp; Đấu trường Quiz Bloom</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#0891B2] mt-0.5 shrink-0" />
                  <span>Nghe không giới hạn <strong>Podcast 2 MC</strong> (Hoàng Nam &amp; Khánh Nhi)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#0891B2] mt-0.5 shrink-0" />
                  <span><strong>Luyện nói Feynman</strong> với gia sư Socratic &amp; lộ trình Cram Mode</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => goToWorkspace("student")}
              className="w-full py-3 px-4 rounded-xl bg-[#0F2544] hover:bg-[#1E3A5F] text-white font-heading text-sm font-bold shadow-xs transition inline-flex items-center justify-center gap-2"
            >
              <span>Nâng cấp Sinh viên Pro</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* TIER 3: GÓI GIẢNG VIÊN */}
          <div className="rounded-2xl bg-white border border-slate-200/90 p-7 flex flex-col justify-between gap-6 shadow-xs hover:border-[#7C3AED]/40 transition">
            <div className="space-y-5">
              <div className="space-y-2">
                <span className="inline-block font-mono-badge text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#F3EEFF] text-[#6D28D9] border border-[#DDD6FE]">
                  Giảng dạy &amp; Soạn đề
                </span>
                <h3 className="font-heading text-xl font-bold text-[#0F2544]">
                  Gói Giảng viên
                </h3>
                <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                  Tự động hóa soạn giảng Zero-Prompt, xuất học liệu chuẩn định dạng và đo lường năng lực lớp học.
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-baseline gap-1.5">
                <span className="font-heading text-3xl sm:text-4xl font-extrabold text-[#0F2544]">
                  99.000đ
                </span>
                <span className="text-xs font-medium text-[#64748B]">/ tháng</span>
              </div>

              <ul className="space-y-3 text-xs sm:text-sm text-[#334155]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#7C3AED] mt-0.5 shrink-0" />
                  <span>Bao gồm toàn bộ tính năng của Gói Sinh viên Pro</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#7C3AED] mt-0.5 shrink-0" />
                  <span>Mở khóa <strong>Studio Slide .pptx</strong> kèm kịch bản diễn giả &amp; Q&amp;A</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#7C3AED] mt-0.5 shrink-0" />
                  <span>Tạo <strong>ma trận đề thi Bloom</strong> &amp; xuất thẳng file Word (.docx)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#7C3AED] mt-0.5 shrink-0" />
                  <span><strong>Bản đồ lỗ hổng lớp học</strong> &amp; vấn đáp xác thực hiểu bài 2 phút</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => goToWorkspace("lecturer")}
              className="w-full py-3 px-4 rounded-xl border border-[#D8E4F2] bg-[#EEF4FB] hover:bg-[#0F2544] text-[#0F2544] hover:text-white hover:border-[#0F2544] font-heading text-sm font-bold transition inline-flex items-center justify-center gap-2"
            >
              <span>Chọn Gói Giảng viên</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* =====================================================================
          8. FAQ SECTION
         ===================================================================== */}
      <section id="faq" className="py-16 sm:py-20 px-4 sm:px-6 bg-white border-t border-slate-200/70 w-full">
        <div className="max-w-4xl mx-auto">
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
        </div>
      </section>

      {/* =====================================================================
          9. PROFESSIONAL FOOTER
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
              <li><a href="#pricing" className="hover:text-white transition">Bảng giá linh hoạt</a></li>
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

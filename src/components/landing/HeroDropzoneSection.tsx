"use client";

import React, { useRef, useState } from "react";
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  FileText,
  GraduationCap,
  HeartHandshake,
  Layers,
  LayoutDashboard,
  Lightbulb,
  Loader2,
  MessageSquare,
  Presentation,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Upload,
  User,
  Users,
  X,
  Youtube,
} from "lucide-react";
import { StudyNotebook, UserRole } from "@/types/luminote";
import { createPresetNotebook } from "@/lib/preset-samples";
import { ingestMultipleSources } from "@/lib/client-ingest";
import { loadCustomApiKey } from "@/lib/storage";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/FeedbackStates";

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

interface HeroDropzoneSectionProps {
  role: UserRole;
  onOpenNotebook: (targetRole: UserRole, notebook: StudyNotebook) => void;
}

export function HeroDropzoneSection({
  role,
  onOpenNotebook,
}: HeroDropzoneSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [showcaseRole, setShowcaseRole] = useState<UserRole>("student");
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [lastFiles, setLastFiles] = useState<File[] | null>(null);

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

  const runFileUpload = async (files: File[]) => {
    if (files.length === 0) return;
    setLastFiles(files);
    setUploadError(null);
    setUploading(true);
    setUploadStatus(`Đang kiểm tra và xử lý ${files.length} tệp...`);
    try {
      const notebook = await ingestMultipleSources({
        files,
        enrichmentEnabled: true,
        customApiKey: loadCustomApiKey(),
        onProgress: (msg) => setUploadStatus(msg),
      });
      onOpenNotebook(role, notebook);
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : "Không thể xử lý tài liệu. Vui lòng kiểm tra định dạng (.pdf, .docx, .pptx, .txt, ảnh) và thử lại."
      );
    } finally {
      setUploading(false);
      setUploadStatus(null);
    }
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

  return (
    <section
      id="top"
      className="relative overflow-hidden pt-8 pb-12 sm:pt-11 sm:pb-16 px-4 sm:px-6 bg-white border-b border-[#E6E2F2]"
    >
      {/* Subtle SaaS Lavender Ambient Glow (SkillSync-inspired airy canvas) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[440px] opacity-70"
        style={{
          background:
            "radial-gradient(60% 55% at 50% 18%, #EFEAFF 0%, rgba(244, 240, 255, 0.45) 52%, rgba(255, 255, 255, 0) 100%)",
        }}
      />

      <div className="relative max-w-6xl mx-auto text-center space-y-5">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/90 border border-[#DDD4FA] text-[11px] sm:text-xs font-heading font-semibold text-[#6C55C7] shadow-2xs">
          <Sparkles className="h-3.5 w-3.5 shrink-0" />
          <span>
            LumiNote – Thắp sáng tri thức • Hệ sinh thái Sinh viên – Giảng viên – Phụ huynh
          </span>
        </div>

        <h1 className="font-heading text-3xl sm:text-4xl lg:text-[46px] font-extrabold tracking-[-0.025em] text-[#25233A] leading-[1.15] max-w-3xl mx-auto">
          Khai phóng tiềm năng học tập{" "}
          <span className="text-[#6C55C7] block sm:inline">
            cùng trí tuệ nhân tạo.
          </span>
        </h1>

        <p className="text-sm sm:text-[15px] text-[#585472] max-w-2xl mx-auto leading-relaxed line-clamp-2">
          Biến PDF, Word, PowerPoint, ảnh bài giảng hay YouTube thành Đề cương Cornell,
          <br className="hidden sm:inline" /> Flashcard FSRS, Quiz, Lumi AI Tutor, Podcast 2 MC và Slide .pptx chỉ trong vài giây.
        </p>

        {/* Compact Action Dropzone + 3 Sample Material Triggers */}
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
              if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                runFileUpload(Array.from(e.dataTransfer.files));
              }
            }}
            className={`rounded-2xl border-2 border-dashed p-4 sm:p-5 bg-white/95 shadow-sm transition-all duration-200 ${
              isDragging
                ? "border-[#6C55C7] bg-[#F4F0FF]/80"
                : "border-[#D2C9F0] hover:border-[#6C55C7]"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.docx,.pptx,.txt,.md,.png,.jpg,.jpeg,.webp,.mp3,.wav,.m4a,.webm"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  runFileUpload(Array.from(e.target.files));
                }
                e.target.value = "";
              }}
            />

            <div
              onClick={() => !uploading && fileInputRef.current?.click()}
              className="cursor-pointer flex flex-col sm:flex-row items-center justify-between gap-3.5 py-1 px-2 text-center sm:text-left"
            >
              <div className="flex flex-col sm:flex-row items-center gap-3.5">
                <div className="h-11 w-11 rounded-xl bg-[#6C55C7] text-white flex items-center justify-center shadow-xs shrink-0">
                  {uploading ? (
                    <Loader2 className="h-5 w-5 animate-spin text-white" />
                  ) : (
                    <Upload className="h-5 w-5 text-white" />
                  )}
                </div>

                <div>
                  <p className="font-heading text-sm sm:text-[15px] font-bold text-[#25233A]">
                    {uploading
                      ? uploadStatus || "Đang phân tích tài liệu..."
                      : "Kéo thả PDF, Word, PowerPoint (.pptx), ảnh chụp hoặc bấm để chọn"}
                  </p>
                  <p className="font-mono-badge text-[11px] text-[#7C7896] mt-0.5">
                    Kiểm tra định dạng tự động • Tách chương mục &amp; trích dẫn nguồn gốc
                  </p>
                </div>
              </div>

              <span className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#6C55C7] hover:bg-[#5B44B2] text-white font-heading text-xs font-bold shadow-2xs transition">
                <span>Tải tài liệu ngay</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>

            {uploadError && (
              <div className="mt-3 text-left">
                <ErrorState
                  title="Xử lý tài liệu chưa thành công"
                  message={uploadError}
                  onRetry={
                    lastFiles && lastFiles.length > 0
                      ? () => runFileUpload(lastFiles)
                      : undefined
                  }
                />
              </div>
            )}

            {/* 3 Sample Material Triggers */}
            <div className="mt-3.5 pt-3 border-t border-[#F1EFFA] flex flex-col sm:flex-row items-center justify-center gap-2">
              <span className="text-xs font-heading font-semibold text-[#6E6A89] whitespace-nowrap">
                Hoặc bấm thử trực tiếp:
              </span>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSampleClick("kinh-te-so")}
                  className={`whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-heading font-semibold transition ${
                    activePresetKey === "kinh-te-so"
                      ? "border-[#6C55C7] bg-[#6C55C7] text-white shadow-xs"
                      : "border-[#E6E2F2] bg-[#FAF9FE] hover:border-[#6C55C7] text-[#25233A]"
                  }`}
                >
                  <FileText
                    className={`h-3.5 w-3.5 shrink-0 ${
                      activePresetKey === "kinh-te-so"
                        ? "text-white"
                        : "text-[#299B72]"
                    }`}
                  />
                  Giáo trình Kinh tế số.pdf
                </button>

                <button
                  type="button"
                  onClick={() => handleSampleClick("chuoi-cung-ung")}
                  className={`whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-heading font-semibold transition ${
                    activePresetKey === "chuoi-cung-ung"
                      ? "border-[#6C55C7] bg-[#6C55C7] text-white shadow-xs"
                      : "border-[#E6E2F2] bg-[#FAF9FE] hover:border-[#6C55C7] text-[#25233A]"
                  }`}
                >
                  <Presentation
                    className={`h-3.5 w-3.5 shrink-0 ${
                      activePresetKey === "chuoi-cung-ung"
                        ? "text-white"
                        : "text-[#6C55C7]"
                    }`}
                  />
                  Bài giảng Chuỗi cung ứng.pptx
                </button>

                <button
                  type="button"
                  onClick={() => handleSampleClick("youtube-ai")}
                  className={`whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-heading font-semibold transition ${
                    activePresetKey === "youtube-ai"
                      ? "border-[#6C55C7] bg-[#6C55C7] text-white shadow-xs"
                      : "border-[#E6E2F2] bg-[#FAF9FE] hover:border-[#6C55C7] text-[#25233A]"
                  }`}
                >
                  <Youtube
                    className={`h-3.5 w-3.5 shrink-0 ${
                      activePresetKey === "youtube-ai"
                        ? "text-white"
                        : "text-[#DC4C64]"
                    }`}
                  />
                  Link YouTube
                </button>
              </div>
            </div>

            {/* Interactive 3-Tab Mini-Preview */}
            {previewNb &&
              (() => {
                const currentCard =
                  previewNb.flashcards[miniCardIdx] || previewNb.flashcards[0];
                const ragClaims = buildRagPreviewClaims(previewNb);
                const activeClaim = ragClaims[selectedRagIdx] || ragClaims[0];
                const sourceSegments = parseSourceSegments(previewNb.rawText);

                return (
                  <div className="mt-4 text-left rounded-2xl bg-white border border-[#E6E2F2] p-4 sm:p-5 space-y-3.5 shadow-sm lumi-subtab-panel">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-[#F1EFFA]">
                      <div className="min-w-0 flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EAF7F2] text-[#299B72] font-mono-badge text-[10px] font-semibold">
                              Xem trước tương tác
                            </span>
                            <span className="font-mono-badge text-[11px] text-[#7C7896] truncate">
                              {previewNb.sourceName}
                            </span>
                          </div>
                          <h3 className="font-heading text-sm sm:text-[15px] font-bold text-[#25233A] truncate mt-0.5">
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
                          className="md:hidden p-1.5 rounded-lg text-[#7C7896] hover:text-[#25233A] hover:bg-[#F4F0FF] transition"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F4F0FF] border border-[#DDD4FA] overflow-x-auto max-w-full">
                          {(
                            [
                              { id: "cornell", label: "Đề cương Cornell" },
                              { id: "flashcard", label: "Flashcard FSRS" },
                              { id: "rag", label: "Trích dẫn RAG" },
                            ] as { id: MiniPreviewTab; label: string }[]
                          ).map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => setPreviewTab(t.id)}
                              className={`whitespace-nowrap px-2.5 py-1.5 rounded-lg font-heading text-xs font-semibold transition ${
                                previewTab === t.id
                                  ? "bg-[#6C55C7] text-white shadow-2xs"
                                  : "text-[#585472] hover:text-[#25233A]"
                              }`}
                            >
                              {t.label}
                            </button>
                          ))}
                        </div>

                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => onOpenNotebook(role, previewNb)}
                          rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                        >
                          Mở trọn bộ
                        </Button>

                        <button
                          type="button"
                          onClick={() => {
                            setPreviewNb(null);
                            setActivePresetKey(null);
                          }}
                          title="Thu gọn khung xem trước"
                          className="hidden md:inline-flex p-1.5 rounded-lg text-[#7C7896] hover:text-[#25233A] hover:bg-[#F4F0FF] transition"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {previewTab === "cornell" && (
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <p className="text-[#585472]">
                            Cấu trúc <strong className="text-[#25233A]">Cornell 2 cột</strong> giúp tự đặt câu hỏi gợi mở và chủ động dò bài trước kỳ thi.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setCornellMaskNotes((v) => !v);
                              setRevealedCornellIds([]);
                            }}
                            className={`whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-heading text-[11px] font-semibold transition ${
                              cornellMaskNotes
                                ? "border-[#6C55C7] bg-[#F4F0FF] text-[#6C55C7]"
                                : "border-[#E6E2F2] bg-[#FAF9FE] text-[#25233A] hover:border-[#6C55C7]"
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

                        <div className="rounded-xl border border-[#E6E2F2] overflow-hidden divide-y divide-[#E6E2F2]">
                          <div className="hidden sm:grid sm:grid-cols-12 bg-[#F4F0FF] text-[11px] font-heading font-bold text-[#6C55C7]">
                            <div className="col-span-4 px-3.5 py-2 border-r border-[#E6E2F2]">
                              Câu hỏi gợi mở (Cue)
                            </div>
                            <div className="col-span-8 px-3.5 py-2">
                              Ghi chép &amp; Luận điểm cốt lõi (Notes)
                            </div>
                          </div>

                          {previewNb.outline.sections.map((sec) => {
                            const isMasked =
                              cornellMaskNotes &&
                              !revealedCornellIds.includes(sec.id);
                            const isSource = sec.sourceType === "source";

                            return (
                              <div
                                key={sec.id}
                                className="grid grid-cols-1 sm:grid-cols-12 bg-white text-xs"
                              >
                                <div className="sm:col-span-4 p-3 sm:border-r border-[#F1EFFA] bg-[#FAF9FE] space-y-2">
                                  <p className="font-heading font-semibold text-[#25233A] leading-snug">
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
                                        ? "bg-[#EAF7F2] text-[#1F7A58] hover:brightness-95"
                                        : "bg-[#F4F0FF] text-[#6C55C7] hover:bg-[#EAE3FF]"
                                    }`}
                                  >
                                    <span>[{sec.citation}]</span>
                                    <span className="underline">Đối chiếu</span>
                                  </button>
                                </div>

                                <div className="sm:col-span-8 p-3 space-y-1.5">
                                  <div className="font-heading font-bold text-[#25233A]">
                                    {sec.heading}
                                  </div>
                                  {isMasked ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setRevealedCornellIds((prev) => [
                                          ...prev,
                                          sec.id,
                                        ])
                                      }
                                      className="w-full py-3 px-3 rounded-lg border border-dashed border-[#D2C9F0] bg-[#F4F0FF]/60 text-[#6C55C7] font-heading text-xs font-semibold hover:bg-[#F4F0FF] transition text-center"
                                    >
                                      Hãy tự nhẩm câu trả lời từ cột trái • Bấm để mở đáp án
                                    </button>
                                  ) : (
                                    <>
                                      <p className="text-[#585472] leading-relaxed">
                                        {sec.content}
                                      </p>
                                      <ul className="space-y-1 pt-0.5 text-[#25233A]">
                                        {sec.keyPoints.map((kp, i) => (
                                          <li
                                            key={i}
                                            className="flex items-start gap-1.5"
                                          >
                                            <span className="h-1.5 w-1.5 rounded-full bg-[#6C55C7] mt-1.5 shrink-0" />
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

                    {previewTab === "flashcard" && currentCard && (
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-mono-badge text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-[#F4F0FF] text-[#6C55C7]">
                              Thẻ {miniCardIdx + 1} / {previewNb.flashcards.length}
                            </span>
                            <span className="text-[#7C7896]">
                              Bấm trực tiếp vào thẻ để lật Mặt trước ↔ Mặt sau
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {currentCard.hint && (
                              <button
                                type="button"
                                onClick={() => setMiniShowHint((v) => !v)}
                                className="whitespace-nowrap inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#E6E2F2] bg-[#FAF9FE] hover:border-[#6C55C7] text-[11px] font-heading font-semibold text-[#25233A] transition"
                              >
                                <Lightbulb className="h-3.5 w-3.5 text-[#E6A23C]" />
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
                              className="p-1 rounded-lg border border-[#E6E2F2] hover:border-[#6C55C7] text-[#25233A]"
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
                              className="p-1 rounded-lg border border-[#E6E2F2] hover:border-[#6C55C7] text-[#25233A]"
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
                              ? "bg-[#6C55C7] border-[#6C55C7] text-white"
                              : "bg-[#FAF9FE] border-[#E6E2F2] hover:border-[#6C55C7] text-[#25233A]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span
                              className={`font-mono-badge text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                                miniCardFlipped
                                  ? "bg-white/20 text-white"
                                  : "bg-[#F4F0FF] text-[#6C55C7]"
                              }`}
                            >
                              {miniCardFlipped
                                ? "Mặt sau • Đáp án"
                                : "Mặt trước • Câu hỏi"}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 text-[11px] font-heading font-semibold ${
                                miniCardFlipped ? "text-white/85" : "text-[#7C7896]"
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
                            <p className="mt-2.5 text-xs text-[#7D4F12] bg-[#FDF6EC] border border-[#F5DAB1] rounded-lg px-3 py-1.5">
                              Gợi ý: {currentCard.hint}
                            </p>
                          )}

                          {miniCardFlipped && currentCard.citation && (
                            <div className="mt-3 pt-2.5 border-t border-white/20 flex items-center justify-between gap-2 text-[11px]">
                              <span className="font-mono-badge text-white">
                                Nguồn: [{currentCard.citation}]
                              </span>
                              <span className="text-white/80">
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
                              cls: "border-[#F6C5CE] bg-[#FDF0F2] text-[#C83750] hover:bg-[#FADCE1]",
                            },
                            {
                              label: "Khó",
                              interval: "1 ngày",
                              cls: "border-[#F5DAB1] bg-[#FDF6EC] text-[#B8771D] hover:bg-[#FAECD8]",
                            },
                            {
                              label: "Tốt",
                              interval: "4 ngày",
                              cls: "border-[#B8E6D4] bg-[#EAF7F2] text-[#1F7A58] hover:bg-[#D7F0E6]",
                            },
                            {
                              label: "Dễ",
                              interval: "7 ngày",
                              cls: "border-[#DDD4FA] bg-[#F4F0FF] text-[#6C55C7] hover:bg-[#EAE3FF]",
                            },
                          ].map((btn) => (
                            <button
                              key={btn.label}
                              type="button"
                              onClick={() =>
                                handleMiniFsrsRate(btn.label, btn.interval)
                              }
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
                          <div className="flex items-center gap-2 text-xs font-medium text-[#1A5E45] bg-[#EAF7F2] border border-[#B8E6D4] rounded-xl px-3 py-2">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#299B72]" />
                            <span>{miniFsrsFeedback}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {previewTab === "rag" && activeClaim && (
                      <div className="space-y-2.5">
                        <p className="text-xs text-[#585472]">
                          Bấm chọn từng luận điểm AI bên trái để{" "}
                          <strong className="text-[#25233A]">
                            đối chiếu trực tiếp với đoạn trích tài liệu gốc
                          </strong>{" "}
                          bên phải — cam kết không tự bịa nội dung.
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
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
                                      ? "border-[#6C55C7] bg-[#F4F0FF] shadow-2xs"
                                      : "border-[#E6E2F2] bg-white hover:border-[#D2C9F0]"
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span
                                      className={`font-mono-badge text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                                        item.isEnrichment
                                          ? "bg-white text-[#6C55C7] border border-[#DDD4FA]"
                                          : "bg-[#EAF7F2] text-[#1F7A58]"
                                      }`}
                                    >
                                      [{item.citation}]
                                    </span>
                                    {selected && (
                                      <span className="text-[10px] font-heading font-bold text-[#6C55C7]">
                                        Đang đối chiếu →
                                      </span>
                                    )}
                                  </div>
                                  <div className="font-heading text-xs font-bold text-[#25233A] line-clamp-1">
                                    {item.title}
                                  </div>
                                  <p className="text-[11px] text-[#585472] line-clamp-2 leading-relaxed">
                                    {item.claim}
                                  </p>
                                </button>
                              );
                            })}
                          </div>

                          <div className="md:col-span-7 rounded-xl border border-[#E6E2F2] bg-[#FAF9FE] p-3.5 space-y-2.5">
                            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E6E2F2]">
                              <span className="font-heading text-xs font-bold text-[#25233A]">
                                Văn bản trích xuất từ {previewNb.sourceName}
                              </span>
                              <span className="font-mono-badge text-[10px] font-semibold text-[#299B72]">
                                Zero-Hallucination RAG
                              </span>
                            </div>

                            {activeClaim.isEnrichment && (
                              <div className="rounded-xl border border-[#DDD4FA] bg-[#F4F0FF] p-3 text-xs space-y-1">
                                <div className="font-heading font-bold text-[#6C55C7]">
                                  [Lumi Mở rộng] — Tri thức liên hệ thực tiễn được tách bạch
                                </div>
                                <p className="text-[#3E2E85] leading-relaxed">
                                  Mục này không nằm trong trang gốc mà được AI bổ sung để mở rộng ví dụ thực tế Việt Nam, luôn gắn nhãn tím riêng biệt để người học không nhầm với nội dung thi trong giáo trình.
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
                                        ? "border-[#299B72] bg-[#EAF7F2] text-[#25233A] ring-1 ring-[#299B72]/25"
                                        : "border-[#E6E2F2] bg-white/80 text-[#7C7896]"
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-2 mb-1">
                                      <span
                                        className={`font-mono-badge text-[10px] font-bold px-2 py-0.5 rounded ${
                                          isMatched
                                            ? "bg-[#299B72] text-white"
                                            : "bg-[#F4F0FF] text-[#585472]"
                                        }`}
                                      >
                                        [{seg.tag}]
                                      </span>
                                      {isMatched && (
                                        <span className="inline-flex items-center gap-1 font-heading text-[11px] font-bold text-[#1F7A58]">
                                          <CheckCircle2 className="h-3.5 w-3.5 text-[#299B72]" />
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

        {/* =====================================================================
            SKILLSYNC-STYLE FLOATING INTERACTIVE DASHBOARD WINDOW SHOWCASE
           ===================================================================== */}
        <div className="pt-5 max-w-5xl mx-auto">
          <div className="rounded-2xl border border-[#DDD4FA] bg-white shadow-xl overflow-hidden text-left">
            {/* Browser Top Chrome + Live Role Switcher */}
            <div className="px-4 py-2.5 bg-[#FAF9FE] border-b border-[#E6E2F2] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#F6C5CE]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#F5DAB1]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#B8E6D4]" />
                <div className="hidden sm:flex items-center gap-2 ml-3 px-3 py-1 rounded-lg bg-white border border-[#E6E2F2] text-[11px] text-[#7C7896]">
                  <Search className="h-3 w-3 text-[#6C55C7]" />
                  <span>Tìm kiếm học liệu, Lumi AI Tutor, lộ trình học...</span>
                </div>
              </div>

              <div className="flex items-center gap-1 p-0.5 rounded-xl bg-[#F4F0FF] border border-[#DDD4FA]">
                {(
                  [
                    {
                      id: "student",
                      label: "Giao diện Sinh viên",
                      icon: <User className="h-3 w-3" />,
                    },
                    {
                      id: "lecturer",
                      label: "Giao diện Giảng viên",
                      icon: <GraduationCap className="h-3 w-3" />,
                    },
                    {
                      id: "parent",
                      label: "Giao diện Phụ huynh",
                      icon: <HeartHandshake className="h-3 w-3" />,
                    },
                  ] as { id: UserRole; label: string; icon: React.ReactNode }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setShowcaseRole(tab.id)}
                    className={`whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-heading text-[11px] font-semibold transition ${
                      showcaseRole === tab.id
                        ? "bg-[#6C55C7] text-white shadow-2xs"
                        : "text-[#585472] hover:text-[#25233A]"
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Live Interactive Dashboard Preview Body */}
            {showcaseRole === "student" && (
              <div className="grid grid-cols-1 md:grid-cols-12 bg-[#FAF9FE] lumi-subtab-panel">
                <div className="hidden md:flex md:col-span-3 bg-white border-r border-[#E6E2F2] p-3.5 flex-col justify-between gap-4">
                  <div className="space-y-1">
                    {[
                      { label: "Tổng quan", active: true, icon: <LayoutDashboard className="h-3.5 w-3.5" /> },
                      { label: "Tài liệu & Đề cương", active: false, icon: <FileText className="h-3.5 w-3.5" /> },
                      { label: "Flashcard FSRS", active: false, icon: <Layers className="h-3.5 w-3.5" /> },
                      { label: "Lumi AI Tutor", active: false, icon: <MessageSquare className="h-3.5 w-3.5" /> },
                      { label: "Smart Learning Path", active: false, icon: <Award className="h-3.5 w-3.5" /> },
                      { label: "Study Space (Nhóm)", active: false, icon: <Users className="h-3.5 w-3.5" /> },
                    ].map((it, i) => (
                      <div
                        key={i}
                        className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-heading font-semibold ${
                          it.active
                            ? "bg-[#F4F0FF] text-[#6C55C7]"
                            : "text-[#6E6A89]"
                        }`}
                      >
                        {it.icon}
                        <span>{it.label}</span>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-xl bg-[#F4F0FF] p-2.5 text-[11px] text-[#6C55C7] font-semibold">
                    Cấp độ 12 • 1.730 XP
                  </div>
                </div>

                <div className="md:col-span-9 p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-heading text-base font-extrabold text-[#25233A]">
                        Chào buổi sáng, Khánh Nhi 👋
                      </div>
                      <div className="text-xs text-[#6E6A89]">
                        Lộ trình hôm nay: 6 thẻ FSRS đến hạn • 1 phiên tập trung Pomodoro
                      </div>
                    </div>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() =>
                        onOpenNotebook(
                          "student",
                          createPresetNotebook("kinh-te-so")
                        )
                      }
                      rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                    >
                      Trải nghiệm Phân hệ Sinh viên
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {[
                      { label: "Cần ôn hôm nay", val: "6 thẻ", sub: "FSRS đến hạn" },
                      { label: "Bộ học liệu", val: "9 bộ", sub: "Đã trích dẫn RAG" },
                      { label: "Buổi hoàn thành", val: "16 buổi", sub: "+4 tuần này" },
                      { label: "Điểm ghi nhớ", val: "89%", sub: "Đang tiến bộ" },
                    ].map((k, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl bg-white border border-[#E6E2F2] p-3 space-y-1"
                      >
                        <div className="text-[11px] text-[#6E6A89] font-semibold">
                          {k.label}
                        </div>
                        <div className="font-mono-badge text-lg font-extrabold text-[#25233A]">
                          {k.val}
                        </div>
                        <div className="text-[10px] text-[#299B72] font-semibold">
                          {k.sub}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[
                      { title: "Kinh tế số & Nền tảng", pct: 78, tag: "Đề cương + Quiz" },
                      { title: "Quản trị Chuỗi cung ứng", pct: 64, tag: "Flashcard FSRS" },
                      { title: "AI Tạo sinh & RAG", pct: 92, tag: "Podcast 2 MC" },
                    ].map((c, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl bg-white border border-[#E6E2F2] p-3 space-y-2"
                      >
                        <span className="font-mono-badge text-[10px] px-2 py-0.5 rounded bg-[#F4F0FF] text-[#6C55C7] font-semibold">
                          {c.tag}
                        </span>
                        <div className="font-heading text-xs font-bold text-[#25233A] truncate">
                          {c.title}
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[#F1EFFA] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#6C55C7]"
                            style={{ width: `${c.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {showcaseRole === "lecturer" && (
              <div className="grid grid-cols-1 md:grid-cols-12 bg-[#FAF9FE] lumi-subtab-panel">
                <div className="hidden md:flex md:col-span-3 bg-[#1F1C35] text-white p-3.5 flex-col justify-between gap-4">
                  <div className="space-y-1">
                    {[
                      { label: "Dashboard Giảng viên", active: true },
                      { label: "Lớp học (Classes)", active: false },
                      { label: "Sinh viên (273)", active: false },
                      { label: "Ngân hàng đề Bloom", active: false },
                      { label: "Giao bài kiểm tra", active: false },
                      { label: "Phân tích lỗ hổng", active: false },
                    ].map((it, i) => (
                      <div
                        key={i}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-heading font-semibold ${
                          it.active
                            ? "bg-[#6C55C7] text-white"
                            : "text-[#C5C0DC]"
                        }`}
                      >
                        {it.label}
                      </div>
                    ))}
                  </div>
                  <div className="text-[11px] text-[#C5C0DC]">
                    TS. Trần Quang Minh • Khoa QTKD
                  </div>
                </div>

                <div className="md:col-span-9 p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-heading text-base font-extrabold text-[#25233A]">
                        Chào mừng trở lại, Giảng viên
                      </div>
                      <div className="text-xs text-[#6E6A89]">
                        Tình hình giảng dạy hôm nay • 3 lớp đang hoạt động
                      </div>
                    </div>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() =>
                        onOpenNotebook(
                          "lecturer",
                          createPresetNotebook("chuoi-cung-ung")
                        )
                      }
                      rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                    >
                      Mở Phân hệ Giảng viên
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {[
                      { label: "Lớp quản lý", val: "3 lớp", trend: "+1 học kỳ này" },
                      { label: "Tổng sinh viên", val: "135 SV", trend: "91% chuyên cần" },
                      { label: "Đề kiểm tra Bloom", val: "14 đề", trend: "Xuất .docx chuẩn" },
                      { label: "Hoàn thành bài tập", val: "84%", trend: "+6% tuần này" },
                    ].map((k, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl bg-white border border-[#E6E2F2] p-3 space-y-1"
                      >
                        <div className="text-[11px] text-[#6E6A89] font-semibold">
                          {k.label}
                        </div>
                        <div className="font-mono-badge text-lg font-extrabold text-[#25233A]">
                          {k.val}
                        </div>
                        <div className="text-[10px] text-[#299B72] font-semibold">
                          {k.trend}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {showcaseRole === "parent" && (
              <div className="p-4 sm:p-5 bg-[#FAF9FE] space-y-4 lumi-subtab-panel">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-heading text-base font-extrabold text-[#25233A]">
                      Xin chào Phụ huynh 👋 — Đồng hành nhẹ nhàng cùng con
                    </div>
                    <div className="text-xs text-[#6E6A89]">
                      Chỉ hiển thị tiến độ, mục tiêu và kết quả kiểm tra đã được con cấp quyền chia sẻ
                    </div>
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() =>
                      onOpenNotebook(
                        "parent",
                        createPresetNotebook("kinh-te-so")
                      )
                    }
                    rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                  >
                    Mở Phân hệ Phụ huynh
                  </Button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { label: "Thời gian học tuần này", val: "6g 44p", icon: <Clock className="h-3.5 w-3.5 text-[#6C55C7]" /> },
                    { label: "Mục tiêu hoàn thành", val: "88%", icon: <Award className="h-3.5 w-3.5 text-[#299B72]" /> },
                    { label: "Môn đang tiến bộ", val: "3 môn", icon: <BookOpen className="h-3.5 w-3.5 text-[#6C55C7]" /> },
                    { label: "Thông báo mới", val: "2 mục", icon: <Bell className="h-3.5 w-3.5 text-[#E6A23C]" /> },
                  ].map((k, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-[#F4F0FF]/70 border border-[#DDD4FA] p-3 space-y-1"
                    >
                      <div className="flex items-center justify-between text-[11px] text-[#585472] font-semibold">
                        <span>{k.label}</span>
                        {k.icon}
                      </div>
                      <div className="font-mono-badge text-lg font-extrabold text-[#25233A]">
                        {k.val}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Trust Stats Bar */}
        <div className="pt-1 flex flex-wrap items-center justify-center gap-x-7 gap-y-1.5 text-xs font-medium text-[#6E6A89]">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#299B72]" />
            Trích dẫn từng trang chống ảo giác AI
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#6C55C7]" />
            Ba phân hệ độc lập &amp; kiểm tra phân quyền ở Backend
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[#E6A23C]" />
            Chỉnh sửa, đánh giá &amp; lưu lịch sử mọi kết quả AI
          </span>
        </div>
      </div>
    </section>
  );
}

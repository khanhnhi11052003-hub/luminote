"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ClipboardPaste,
  Clock,
  Edit3,
  FileText,
  History,
  Image as ImageIcon,
  Layers,
  Lightbulb,
  Loader2,
  Plus,
  Presentation,
  Sparkles,
  Trash2,
  Upload,
  X,
  Youtube,
} from "lucide-react";
import {
  ProcessingHistoryRecord,
  StudyMaterialKind,
  StudyNotebook,
} from "@/types/luminote";
import {
  ExtractedSourceBundle,
  extractSourcesWithChapters,
  generateFromExtractedBundle,
  validateUploadFiles,
} from "@/lib/client-ingest";
import { loadProcessingHistory } from "@/lib/storage";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/FeedbackStates";
import { useToast } from "@/components/ui/Toast";

interface UploadModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (notebook: StudyNotebook) => void;
  customApiKey: string;
}

const MATERIAL_OPTIONS: {
  id: StudyMaterialKind;
  label: string;
  desc: string;
}[] = [
  { id: "outline", label: "Đề cương", desc: "Cornell 2 cột & Tóm tắt 1 trang" },
  { id: "mindmap", label: "Mindmap", desc: "Sơ đồ tư duy phân nhánh" },
  { id: "flashcards", label: "Flashcard", desc: "Thẻ nhớ ngắn gọn + FSRS" },
  { id: "quiz", label: "Quiz", desc: "Trắc nghiệm đa mức độ Bloom" },
  { id: "slides", label: "Slide", desc: "Bài thuyết trình xuất .pptx" },
  { id: "podcast", label: "Podcast", desc: "Đối thoại 2 MC Hoàng Nam & Khánh Nhi" },
  { id: "shorts", label: "Nội dung ngắn", desc: "Thẻ LumiShorts ôn 60 giây" },
];

export function UploadModal({
  open,
  onClose,
  onCreated,
  customApiKey,
}: UploadModalProps) {
  const { notify } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [tab, setTab] = useState<"wizard" | "history">("wizard");
  const [wizardStage, setWizardStage] = useState<1 | 2 | 3>(1); // 1: Bước 1-2 Chọn & KT | 2: Bước 3-6 Tách chương & Chọn học liệu | 3: Bước 7-8 Xem/Chỉnh sửa & Lưu

  const [mode, setMode] = useState<"file" | "youtube" | "paste">("file");
  const [files, setFiles] = useState<File[]>([]);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [title, setTitle] = useState("");
  const [pastedText, setPastedText] = useState("");
  const [enrichmentEnabled, setEnrichmentEnabled] = useState(true);
  const [selectedOutputs, setSelectedOutputs] = useState<StudyMaterialKind[]>([
    "outline",
    "mindmap",
    "flashcards",
    "quiz",
    "slides",
    "podcast",
    "shorts",
  ]);

  const [extractedBundle, setExtractedBundle] =
    useState<ExtractedSourceBundle | null>(null);
  const [draftNotebook, setDraftNotebook] = useState<StudyNotebook | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editSummary, setEditSummary] = useState("");

  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progressText, setProgressText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<ProcessingHistoryRecord[]>([]);

  useEffect(() => {
    if (open) {
      setHistory(loadProcessingHistory());
    }
  }, [open, tab, wizardStage]);

  if (!open) return null;

  const resetAll = () => {
    setWizardStage(1);
    setFiles([]);
    setYoutubeUrl("");
    setTitle("");
    setPastedText("");
    setExtractedBundle(null);
    setDraftNotebook(null);
    setError(null);
    setProgressText(null);
  };

  const addFiles = (pickedList: FileList | null) => {
    if (!pickedList || pickedList.length === 0) return;
    const incoming = Array.from(pickedList);
    const errMsg = validateUploadFiles(incoming);
    if (errMsg) {
      setError(errMsg);
      return;
    }
    setError(null);
    setFiles((prev) => {
      const existingKeys = new Set(prev.map((f) => `${f.name}_${f.size}`));
      const uniqueNew = incoming.filter(
        (f) => !existingKeys.has(`${f.name}_${f.size}`)
      );
      return [...prev, ...uniqueNew];
    });
  };

  const toggleOutput = (kind: StudyMaterialKind) => {
    setSelectedOutputs((prev) =>
      prev.includes(kind)
        ? prev.length > 1
          ? prev.filter((k) => k !== kind)
          : prev
        : [...prev, kind]
    );
  };

  // Bước 2 -> 5: Kiểm tra tệp, trích xuất nội dung & tách chương mục
  const handleExtractStep = async () => {
    setError(null);
    const hasFiles = files.length > 0;
    const hasYoutube = youtubeUrl.trim().length > 0;
    const hasText = pastedText.trim().length >= 30;

    if (!hasFiles && !hasYoutube && !hasText) {
      setError(
        mode === "paste" && pastedText.trim().length > 0
          ? "Văn bản dán quá ngắn (cần tối thiểu 30 ký tự)."
          : "Vui lòng chọn tệp (PDF, Word, PowerPoint, Hình ảnh), dán link YouTube hoặc dán nội dung."
      );
      return;
    }

    setLoading(true);
    setProgressText("Bước 2–4: Đang kiểm tra định dạng & trích xuất văn bản...");
    try {
      const bundle = await extractSourcesWithChapters({
        files,
        pastedText: pastedText.trim() || undefined,
        youtubeUrl: youtubeUrl.trim() || undefined,
        title: title.trim() || undefined,
        customApiKey,
        onProgress: (msg) => setProgressText(msg),
      });
      setExtractedBundle(bundle);
      setWizardStage(2);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Trích xuất tài liệu thất bại. Vui lòng thử lại."
      );
    } finally {
      setLoading(false);
      setProgressText(null);
    }
  };

  // Bước 6 -> 7: AI tạo nội dung theo các học liệu đã chọn
  const handleGenerateStep = async () => {
    if (!extractedBundle) return;
    setError(null);
    setLoading(true);
    setProgressText("Bước 7: AI đang biên soạn các loại học liệu bạn đã chọn...");
    try {
      const nb = await generateFromExtractedBundle({
        bundle: extractedBundle,
        enrichmentEnabled,
        selectedOutputs,
        customApiKey,
        onProgress: (msg) => setProgressText(msg),
      });
      setDraftNotebook(nb);
      setEditTitle(nb.title);
      setEditSummary(nb.outline.summary);
      setWizardStage(3);
      setHistory(loadProcessingHistory());
    } catch (err) {
      setHistory(loadProcessingHistory());
      setError(
        err instanceof Error
          ? err.message
          : "AI không thể hoàn tất tạo học liệu. Bạn có thể bấm Thử lại ngay."
      );
    } finally {
      setLoading(false);
      setProgressText(null);
    }
  };

  // Bước 8: Người dùng xem, chỉnh sửa và lưu kết quả
  const handleFinalizeAndSave = () => {
    if (!draftNotebook) return;
    const finalized: StudyNotebook = {
      ...draftNotebook,
      title: editTitle.trim() || draftNotebook.title,
      outline: {
        ...draftNotebook.outline,
        summary: editSummary.trim() || draftNotebook.outline.summary,
      },
      updatedAt: new Date().toISOString(),
    };
    onCreated(finalized);
    notify({
      type: "success",
      title: "Đã lưu bộ học liệu mới",
      description: `"${finalized.title}" đã sẵn sàng trong thư viện cá nhân.`,
    });
    resetAll();
    onClose();
  };

  const isImageFile = (f: File) =>
    /\.(png|jpe?g|webp)$/i.test(f.name) || f.type.startsWith("image/");
  const isPptxFile = (f: File) => /\.pptx$/i.test(f.name);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#25233A]/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-3xl rounded-2xl bg-white text-[#25233A] shadow-2xl border border-[#E6E2F2] overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-[#E6E2F2] bg-[#FAF9FE] shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#F4F0FF] text-[#6C55C7] border border-[#DDD4FA] flex items-center justify-center">
              <Lightbulb className="h-5 w-5 text-[#6C55C7]" />
            </div>
            <div>
              <h2 className="font-heading text-base font-extrabold text-[#25233A]">
                Trình xử lý tài liệu thông minh 8 bước
              </h2>
              <p className="text-xs text-[#6E6A89]">
                PDF, Word (.docx), PowerPoint (.pptx), Hình ảnh &amp; YouTube • Có tách chương &amp; chỉnh sửa trước khi lưu
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex p-1 rounded-xl bg-[#F4F0FF] border border-[#DDD4FA]">
              <button
                type="button"
                onClick={() => setTab("wizard")}
                className={`px-3 py-1 rounded-lg font-heading text-xs font-semibold transition ${
                  tab === "wizard"
                    ? "bg-[#6C55C7] text-white"
                    : "text-[#585472] hover:text-[#25233A]"
                }`}
              >
                Tải tài liệu
              </button>
              <button
                type="button"
                onClick={() => setTab("history")}
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg font-heading text-xs font-semibold transition ${
                  tab === "history"
                    ? "bg-[#6C55C7] text-white"
                    : "text-[#585472] hover:text-[#25233A]"
                }`}
              >
                <History className="h-3.5 w-3.5" />
                <span>Lịch sử ({history.length})</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                if (!loading) onClose();
              }}
              disabled={loading}
              className="p-1.5 rounded-lg text-[#7C7896] hover:text-[#25233A] hover:bg-[#F4F0FF] transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {tab === "history" ? (
            <div className="space-y-3">
              <h3 className="font-heading text-sm font-bold text-[#25233A]">
                Lịch sử xử lý tài liệu gần đây
              </h3>
              {history.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#D2C9F0] p-8 text-center text-xs text-[#7C7896]">
                  Chưa có lịch sử xử lý nào được ghi nhận trên trình duyệt này.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {history.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-[#E6E2F2] bg-[#FAF9FE] p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-mono-badge text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              item.status === "completed"
                                ? "bg-[#EAF7F2] text-[#1F7A58]"
                                : "bg-[#FDF0F2] text-[#C83750]"
                            }`}
                          >
                            {item.status === "completed" ? "Thành công" : "Thất bại"}
                          </span>
                          <span className="font-heading font-bold text-[#25233A] truncate">
                            {item.fileName}
                          </span>
                        </div>
                        <p className="text-[#6E6A89]">
                          {item.chaptersCount} chương mục •{" "}
                          {item.charCount.toLocaleString("vi-VN")} ký tự •{" "}
                          {item.outputs.length} loại học liệu
                        </p>
                        {item.errorMessage && (
                          <p className="text-[#C83750]">{item.errorMessage}</p>
                        )}
                      </div>
                      <span className="font-mono-badge text-[11px] text-[#7C7896] inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(item.createdAt).toLocaleString("vi-VN")}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Visual 3-Phase / 8-Step Progress Bar */}
              <div className="grid grid-cols-3 gap-2 text-xs">
                {[
                  { id: 1, title: "Bước 1–4", desc: "Chọn tệp & Kiểm tra" },
                  { id: 2, title: "Bước 5–7", desc: "Chương mục & Chọn học liệu" },
                  { id: 3, title: "Bước 8", desc: "Xem, Chỉnh sửa & Lưu" },
                ].map((s) => {
                  const active = wizardStage === s.id;
                  const done = wizardStage > s.id;
                  return (
                    <div
                      key={s.id}
                      className={`rounded-xl border px-3 py-2.5 transition ${
                        active
                          ? "border-[#6C55C7] bg-[#F4F0FF] text-[#6C55C7]"
                          : done
                            ? "border-[#B8E6D4] bg-[#EAF7F2] text-[#1F7A58]"
                            : "border-[#E6E2F2] bg-[#FAF9FE] text-[#7C7896]"
                      }`}
                    >
                      <div className="font-mono-badge text-[10px] font-bold uppercase">
                        {s.title}
                      </div>
                      <div className="font-heading font-bold truncate mt-0.5">
                        {s.desc}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* STAGE 1: PICK & VALIDATE FILES */}
              {wizardStage === 1 && (
                <div className="space-y-4">
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Tên bộ học liệu (tuỳ chọn — ví dụ: Giáo trình Kinh tế Vĩ mô)"
                    className="w-full rounded-xl border border-[#E6E2F2] px-3.5 py-2.5 text-sm focus:border-[#6C55C7] focus:outline-none focus:ring-2 focus:ring-[#6C55C7]/20"
                  />

                  <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F4F0FF] rounded-xl border border-[#DDD4FA]">
                    <button
                      type="button"
                      onClick={() => {
                        setMode("file");
                        setError(null);
                      }}
                      className={`flex items-center justify-center gap-1.5 py-2 text-xs sm:text-sm font-heading font-semibold rounded-lg transition ${
                        mode === "file"
                          ? "bg-white text-[#6C55C7] shadow-2xs"
                          : "text-[#6E6A89] hover:text-[#25233A]"
                      }`}
                    >
                      <Upload className="h-4 w-4 shrink-0" />
                      <span>Tệp &amp; Ảnh ({files.length})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMode("youtube");
                        setError(null);
                      }}
                      className={`flex items-center justify-center gap-1.5 py-2 text-xs sm:text-sm font-heading font-semibold rounded-lg transition ${
                        mode === "youtube"
                          ? "bg-white text-[#6C55C7] shadow-2xs"
                          : "text-[#6E6A89] hover:text-[#25233A]"
                      }`}
                    >
                      <Youtube className="h-4 w-4 shrink-0 text-[#DC4C64]" />
                      <span>Link YouTube</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMode("paste");
                        setError(null);
                      }}
                      className={`flex items-center justify-center gap-1.5 py-2 text-xs sm:text-sm font-heading font-semibold rounded-lg transition ${
                        mode === "paste"
                          ? "bg-white text-[#6C55C7] shadow-2xs"
                          : "text-[#6E6A89] hover:text-[#25233A]"
                      }`}
                    >
                      <ClipboardPaste className="h-4 w-4 shrink-0" />
                      <span>Dán văn bản</span>
                    </button>
                  </div>

                  {mode === "file" ? (
                    <div className="space-y-3">
                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDragging(false);
                          addFiles(e.dataTransfer.files);
                        }}
                        onClick={() => fileInputRef.current?.click()}
                        className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition ${
                          isDragging
                            ? "border-[#6C55C7] bg-[#F4F0FF]/70"
                            : "border-[#D2C9F0] hover:border-[#6C55C7] hover:bg-[#FAF9FE]"
                        }`}
                      >
                        <input
                          ref={fileInputRef}
                          type="file"
                          multiple
                          accept=".pdf,.docx,.pptx,.txt,.md,.png,.jpg,.jpeg,.webp,.mp3,.wav,.m4a,.webm"
                          className="hidden"
                          onChange={(e) => {
                            addFiles(e.target.files);
                            e.target.value = "";
                          }}
                        />
                        <div className="flex flex-col items-center gap-2">
                          <div className="h-11 w-11 rounded-2xl bg-[#F4F0FF] text-[#6C55C7] flex items-center justify-center">
                            <Plus className="h-6 w-6" />
                          </div>
                          <p className="font-heading text-sm font-bold text-[#25233A]">
                            Kéo thả PDF, Word (.docx), PowerPoint (.pptx) hoặc Hình ảnh vào đây
                          </p>
                          <p className="text-xs text-[#6E6A89]">
                            Tự động kiểm tra định dạng &amp; dung lượng (≤ 15MB / tệp) • Hỗ trợ OCR trang scan
                          </p>
                        </div>
                      </div>

                      {files.length > 0 && (
                        <div className="rounded-xl border border-[#E6E2F2] bg-[#FAF9FE] p-3 space-y-2 max-h-44 overflow-y-auto">
                          <div className="flex items-center justify-between px-1 text-xs">
                            <span className="font-heading font-bold text-[#25233A]">
                              Đã kiểm tra hợp lệ ({files.length} tệp)
                            </span>
                            <button
                              type="button"
                              onClick={() => setFiles([])}
                              className="text-[#C83750] hover:underline font-semibold"
                            >
                              Xóa tất cả
                            </button>
                          </div>
                          {files.map((f, idx) => (
                            <div
                              key={`${f.name}_${idx}`}
                              className="flex items-center justify-between gap-2 bg-white border border-[#E6E2F2] rounded-xl px-3 py-2 text-xs"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                {isImageFile(f) ? (
                                  <ImageIcon className="h-4 w-4 text-[#299B72] shrink-0" />
                                ) : isPptxFile(f) ? (
                                  <Presentation className="h-4 w-4 text-[#E6A23C] shrink-0" />
                                ) : (
                                  <FileText className="h-4 w-4 text-[#6C55C7] shrink-0" />
                                )}
                                <span className="font-medium text-[#25233A] truncate">
                                  {f.name}
                                </span>
                                <span className="font-mono-badge text-[10px] px-1.5 py-0.5 rounded bg-[#EAF7F2] text-[#1F7A58] shrink-0">
                                  {(f.size / 1024).toFixed(0)} KB • Hợp lệ
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  setFiles((prev) =>
                                    prev.filter((_, i) => i !== idx)
                                  )
                                }
                                className="p-1 rounded-lg text-[#7C7896] hover:text-[#C83750]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : mode === "youtube" ? (
                    <div className="space-y-2">
                      <label className="block font-heading text-xs font-bold text-[#25233A]">
                        Đường dẫn video bài giảng YouTube
                      </label>
                      <input
                        type="url"
                        value={youtubeUrl}
                        onChange={(e) => setYoutubeUrl(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="w-full rounded-xl border border-[#E6E2F2] px-3.5 py-3 text-sm focus:border-[#6C55C7] focus:outline-none"
                      />
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <textarea
                        rows={6}
                        value={pastedText}
                        onChange={(e) => setPastedText(e.target.value)}
                        placeholder="Dán nội dung bài giảng hoặc giáo trình vào đây..."
                        className="w-full rounded-xl border border-[#E6E2F2] px-3.5 py-2.5 text-sm focus:border-[#6C55C7] focus:outline-none"
                      />
                      <div className="text-right font-mono-badge text-xs text-[#6C55C7]">
                        {pastedText.length.toLocaleString("vi-VN")} ký tự
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* STAGE 2: CHAPTER PREVIEW + SELECT OUTPUTS */}
              {wizardStage === 2 && extractedBundle && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-[#B8E6D4] bg-[#EAF7F2] p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 font-heading font-bold text-[#1A5E45]">
                      <CheckCircle2 className="h-4 w-4 text-[#299B72]" />
                      <span>
                        Bước 5 hoàn tất: Đã trích xuất{" "}
                        {extractedBundle.combinedText.length.toLocaleString("vi-VN")}{" "}
                        ký tự và chia thành {extractedBundle.chapters.length} chương/mục
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setWizardStage(1)}
                      className="text-[#6C55C7] font-heading font-bold hover:underline"
                    >
                      ← Chọn lại tệp
                    </button>
                  </div>

                  {/* Extracted Chapters Preview */}
                  <div className="space-y-2">
                    <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-[#585472]">
                      Cấu trúc Chương / Mục đã nhận diện ({extractedBundle.chapters.length})
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-44 overflow-y-auto pr-1">
                      {extractedBundle.chapters.map((ch, idx) => (
                        <div
                          key={ch.id}
                          className="rounded-xl border border-[#E6E2F2] bg-[#FAF9FE] p-3 text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-heading font-bold text-[#25233A] truncate">
                              {idx + 1}. {ch.title}
                            </span>
                            <span className="font-mono-badge text-[10px] text-[#6C55C7] shrink-0">
                              {ch.charCount.toLocaleString("vi-VN")} ký tự
                            </span>
                          </div>
                          <p className="text-[11px] text-[#6E6A89] line-clamp-2">
                            {ch.preview}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Step 6: Choose Material Types */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-[#585472]">
                        Bước 6: Chọn loại học liệu muốn AI tạo ({selectedOutputs.length}/7)
                      </h4>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedOutputs(MATERIAL_OPTIONS.map((m) => m.id))
                        }
                        className="text-xs font-heading font-semibold text-[#6C55C7] hover:underline"
                      >
                        Chọn tất cả
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {MATERIAL_OPTIONS.map((opt) => {
                        const checked = selectedOutputs.includes(opt.id);
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => toggleOutput(opt.id)}
                            className={`text-left rounded-xl border p-3 transition flex items-start gap-2.5 ${
                              checked
                                ? "border-[#6C55C7] bg-[#F4F0FF]"
                                : "border-[#E6E2F2] bg-white hover:border-[#D2C9F0]"
                            }`}
                          >
                            <input
                              type="checkbox"
                              readOnly
                              checked={checked}
                              className="mt-0.5 h-4 w-4 accent-[#6C55C7]"
                            />
                            <div>
                              <div className="font-heading text-xs font-bold text-[#25233A]">
                                {opt.label}
                              </div>
                              <div className="text-[11px] text-[#6E6A89]">
                                {opt.desc}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FAF9FE] border border-[#E6E2F2] cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      checked={enrichmentEnabled}
                      onChange={(e) => setEnrichmentEnabled(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#6C55C7]"
                    />
                    <div>
                      <span className="font-heading font-bold text-[#25233A]">
                        Cho phép thêm 1 mục ví dụ liên hệ thực tế gắn nhãn riêng{" "}
                        <span className="badge-enrichment px-1.5 py-0.5 rounded">
                          [Lumi Mở rộng]
                        </span>
                      </span>
                      <p className="text-[#6E6A89] mt-0.5">
                        Nếu tắt, 100% nội dung chỉ gói gọn nghiêm ngặt trong văn bản tài liệu gốc.
                      </p>
                    </div>
                  </label>
                </div>
              )}

              {/* STAGE 3: STEP 8 REVIEW, EDIT & SAVE */}
              {wizardStage === 3 && draftNotebook && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-[#B8E6D4] bg-[#EAF7F2] p-3.5 flex items-center gap-2 text-xs font-heading font-bold text-[#1A5E45]">
                    <CheckCircle2 className="h-4 w-4 text-[#299B72]" />
                    <span>
                      Bước 8: AI đã tạo xong học liệu! Bạn có thể kiểm tra, chỉnh sửa tiêu đề &amp; tóm tắt ngay trước khi lưu.
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block font-heading text-xs font-bold text-[#25233A] mb-1">
                        Tiêu đề bộ học liệu (có thể chỉnh sửa)
                      </label>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full rounded-xl border border-[#E6E2F2] px-3.5 py-2.5 text-sm font-heading font-bold text-[#25233A] focus:border-[#6C55C7] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block font-heading text-xs font-bold text-[#25233A] mb-1">
                        Tóm tắt tổng quan (có thể chỉnh sửa)
                      </label>
                      <textarea
                        rows={3}
                        value={editSummary}
                        onChange={(e) => setEditSummary(e.target.value)}
                        className="w-full rounded-xl border border-[#E6E2F2] px-3.5 py-2.5 text-sm text-[#25233A] focus:border-[#6C55C7] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                      <div className="rounded-xl bg-[#FAF9FE] border border-[#E6E2F2] p-3">
                        <div className="text-[#7C7896]">Đề cương</div>
                        <div className="font-mono-badge text-base font-extrabold text-[#6C55C7]">
                          {draftNotebook.outline.sections.length} mục
                        </div>
                      </div>
                      <div className="rounded-xl bg-[#FAF9FE] border border-[#E6E2F2] p-3">
                        <div className="text-[#7C7896]">Flashcard</div>
                        <div className="font-mono-badge text-base font-extrabold text-[#299B72]">
                          {draftNotebook.flashcards.length} thẻ
                        </div>
                      </div>
                      <div className="rounded-xl bg-[#FAF9FE] border border-[#E6E2F2] p-3">
                        <div className="text-[#7C7896]">Câu hỏi Quiz</div>
                        <div className="font-mono-badge text-base font-extrabold text-[#E6A23C]">
                          {draftNotebook.quiz.length} câu
                        </div>
                      </div>
                      <div className="rounded-xl bg-[#FAF9FE] border border-[#E6E2F2] p-3">
                        <div className="text-[#7C7896]">Slide .pptx</div>
                        <div className="font-mono-badge text-base font-extrabold text-[#25233A]">
                          {draftNotebook.slideDeck.slides.length} slide
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* LIVE PROGRESS & ERROR WITH RETRY */}
              {progressText && (
                <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-[#F4F0FF] border border-[#DDD4FA] text-xs font-semibold text-[#6C55C7]">
                  <Loader2 className="h-4 w-4 animate-spin shrink-0 text-[#6C55C7]" />
                  <span>{progressText}</span>
                </div>
              )}

              {error && (
                <ErrorState
                  title="Xử lý chưa thành công"
                  message={error}
                  onRetry={
                    wizardStage === 1
                      ? handleExtractStep
                      : wizardStage === 2
                        ? handleGenerateStep
                        : undefined
                  }
                />
              )}
            </>
          )}
        </div>

        {/* Footer Actions */}
        {tab === "wizard" && (
          <div className="px-6 py-4 border-t border-[#E6E2F2] bg-[#FAF9FE] flex items-center justify-between gap-3 shrink-0">
            <Button
              variant="ghost"
              size="md"
              disabled={loading}
              onClick={() => {
                if (wizardStage === 2) setWizardStage(1);
                else if (wizardStage === 3) setWizardStage(2);
                else onClose();
              }}
            >
              {wizardStage === 1 ? "Hủy" : "← Quay lại bước trước"}
            </Button>

            {wizardStage === 1 && (
              <Button
                variant="primary"
                size="md"
                loading={loading}
                onClick={handleExtractStep}
                leftIcon={<Layers className="h-4 w-4" />}
              >
                Tiếp tục: Trích xuất &amp; Tách chương →
              </Button>
            )}

            {wizardStage === 2 && (
              <Button
                variant="primary"
                size="md"
                loading={loading}
                onClick={handleGenerateStep}
                leftIcon={<Sparkles className="h-4 w-4" />}
              >
                Tạo {selectedOutputs.length} loại học liệu bằng AI
              </Button>
            )}

            {wizardStage === 3 && (
              <Button
                variant="success"
                size="md"
                onClick={handleFinalizeAndSave}
                leftIcon={<Edit3 className="h-4 w-4" />}
              >
                Lưu &amp; Mở bộ học liệu
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

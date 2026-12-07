"use client";

import React, { useRef, useState } from "react";
import {
  FileText,
  Lightbulb,
  Upload,
  X,
  ClipboardPaste,
  Youtube,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { StudyNotebook } from "@/types/luminote";

interface UploadModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (notebook: StudyNotebook) => void;
  customApiKey: string;
}

export function UploadModal({
  open,
  onClose,
  onCreated,
  customApiKey,
}: UploadModalProps) {
  const [mode, setMode] = useState<"file" | "youtube" | "paste">("file");
  const [file, setFile] = useState<File | null>(null);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [title, setTitle] = useState("");
  const [pastedText, setPastedText] = useState("");
  const [enrichmentEnabled, setEnrichmentEnabled] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const handleFilePick = (picked: File | null) => {
    if (!picked) return;
    setError(null);
    setFile(picked);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === "file" && !file) {
      setError("Vui lòng chọn một file (.pdf, .docx, .txt, ảnh vở viết hoặc file ghi âm).");
      return;
    }
    if (mode === "youtube" && !youtubeUrl.trim()) {
      setError("Vui lòng dán đường dẫn video YouTube bài giảng.");
      return;
    }
    if (mode === "paste" && pastedText.trim().length < 30) {
      setError("Vui lòng dán nội dung ít nhất 30 ký tự.");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("enrichmentEnabled", String(enrichmentEnabled));
      if (mode === "file" && file) {
        formData.append("file", file);
      } else if (mode === "youtube") {
        formData.append("youtubeUrl", youtubeUrl.trim());
      } else {
        formData.append("text", pastedText.trim());
        if (title.trim()) formData.append("title", title.trim());
      }

      const headers: Record<string, string> = {};
      if (customApiKey.trim()) {
        headers["x-gemini-api-key"] = customApiKey.trim();
      }

      const res = await fetch("/api/ingest", {
        method: "POST",
        headers,
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Không thể phân tích tài liệu.");
      }

      onCreated(data.notebook);
      setFile(null);
      setYoutubeUrl("");
      setTitle("");
      setPastedText("");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đã xảy ra lỗi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E3A5F]/55 backdrop-blur-sm p-4">
      <div className="w-full max-w-xl rounded-2xl bg-white text-[#1E293B] shadow-2xl border border-[#E2E8F0] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] bg-gradient-to-r from-[#ECFDF5]/80 to-[#FFFDF9]">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#0D9488] text-white flex items-center justify-center shadow-sm">
              <Lightbulb className="h-5 w-5 text-[#F59E0B] fill-[#F59E0B]/30" />
            </div>
            <div>
              <h2 className="font-heading text-base font-extrabold text-[#1E3A5F]">
                Tải 1 lần — Sáng tỏ mọi kiến thức
              </h2>
              <p className="text-xs text-[#64748B]">
                Tự động sinh Đề cương trích dẫn, LumiShorts, Flashcard FSRS, Quiz &amp; Slide .pptx
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* 3-Tab Source Selector */}
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F1F5F9] rounded-xl">
            <button
              type="button"
              onClick={() => {
                setMode("file");
                setError(null);
              }}
              className={`flex items-center justify-center gap-1.5 py-2.5 text-xs sm:text-sm font-heading font-semibold rounded-lg transition ${
                mode === "file"
                  ? "bg-white text-[#0F766E] shadow-xs"
                  : "text-[#64748B] hover:text-[#1E3A5F]"
              }`}
            >
              <Upload className="h-4 w-4 shrink-0" />
              <span>File / Ảnh</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode("youtube");
                setError(null);
              }}
              className={`flex items-center justify-center gap-1.5 py-2.5 text-xs sm:text-sm font-heading font-semibold rounded-lg transition ${
                mode === "youtube"
                  ? "bg-white text-[#0F766E] shadow-xs"
                  : "text-[#64748B] hover:text-[#1E3A5F]"
              }`}
            >
              <Youtube className="h-4 w-4 shrink-0 text-rose-600" />
              <span>Link YouTube</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode("paste");
                setError(null);
              }}
              className={`flex items-center justify-center gap-1.5 py-2.5 text-xs sm:text-sm font-heading font-semibold rounded-lg transition ${
                mode === "paste"
                  ? "bg-white text-[#0F766E] shadow-xs"
                  : "text-[#64748B] hover:text-[#1E3A5F]"
              }`}
            >
              <ClipboardPaste className="h-4 w-4 shrink-0" />
              <span>Dán văn bản</span>
            </button>
          </div>

          {mode === "file" ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFilePick(e.dataTransfer.files?.[0] || null);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition ${
                isDragging
                  ? "border-[#0D9488] bg-[#ECFDF5]/60"
                  : file
                    ? "border-[#0D9488] bg-[#ECFDF5]/40"
                    : "border-slate-300 hover:border-[#0D9488] hover:bg-[#F8FAFC]"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt,.md,.png,.jpg,.jpeg,.webp,.mp3,.wav,.m4a,.webm"
                className="hidden"
                onChange={(e) => handleFilePick(e.target.files?.[0] || null)}
              />
              {file ? (
                <div className="flex flex-col items-center gap-2">
                  <CheckCircle2 className="h-10 w-10 text-[#0D9488]" />
                  <p className="font-heading text-sm font-bold text-[#1E3A5F]">
                    {file.name}
                  </p>
                  <p className="font-mono-badge text-xs text-[#64748B]">
                    {(file.size / 1024).toFixed(1)} KB • Bấm để đổi file khác
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <div className="h-12 w-12 rounded-2xl bg-[#ECFDF5] text-[#0D9488] flex items-center justify-center">
                    <FileText className="h-6 w-6" />
                  </div>
                  <p className="font-heading text-sm font-bold text-[#1E3A5F]">
                    Kéo thả giáo trình, ảnh chụp vở viết hoặc bấm để chọn file
                  </p>
                  <p className="text-xs text-[#64748B]">
                    Hỗ trợ PDF, Word (.docx), TXT, Ảnh chụp bảng/vở (.png/.jpg) &amp; Ghi âm (.mp3/.m4a)
                  </p>
                </div>
              )}
            </div>
          ) : mode === "youtube" ? (
            <div className="space-y-3 py-2">
              <label className="block font-heading text-xs font-bold text-[#1E3A5F]">
                Đường dẫn video bài giảng YouTube (có phụ đề CC / mô tả bài học)
              </label>
              <input
                type="url"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
              />
              <p className="text-xs text-[#64748B]">
                LumiNote tự động bóc băng phụ đề (Transcript) của video và chuyển thành Đề cương Cornell, Flashcard FSRS, Quiz &amp; Slide.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Tiêu đề học liệu (vd: Kinh tế Quốc tế - Chương 4: WTO & FTA)"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
              />
              <textarea
                rows={6}
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder="Dán nội dung giáo trình, ghi chú bài giảng hoặc transcript vào đây..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 resize-none"
              />
            </div>
          )}

          {/* Knowledge Separation Enrichment Toggle */}
          <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] cursor-pointer">
            <input
              type="checkbox"
              checked={enrichmentEnabled}
              onChange={(e) => setEnrichmentEnabled(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#0D9488]"
            />
            <div className="text-xs leading-relaxed">
              <span className="font-heading font-bold text-[#1E3A5F]">
                Bật &ldquo;Mở rộng tri thức có phân tách nhãn&rdquo;
              </span>
              <p className="text-[#475569] mt-1">
                Tách bạch rõ ràng giữa{" "}
                <span className="badge-source inline-block px-1.5 py-0.5 rounded font-semibold">
                  [Từ tài liệu gốc]
                </span>{" "}
                và ví dụ thực tế Việt Nam{" "}
                <span className="badge-enrichment inline-block px-1.5 py-0.5 rounded font-semibold">
                  [Lumi Mở rộng]
                </span>
                .
              </p>
            </div>
          </label>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 rounded-xl text-sm font-heading font-semibold text-slate-600 hover:bg-slate-100 transition"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] disabled:opacity-60 text-[#1E3A5F] font-heading text-sm font-extrabold shadow-sm transition hover:-translate-y-0.5"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang thắp sáng học liệu...
                </>
              ) : (
                <>
                  <Lightbulb className="h-4 w-4" />
                  Thắp sáng tri thức ngay
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

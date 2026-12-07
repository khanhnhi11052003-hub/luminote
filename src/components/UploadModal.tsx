"use client";

import React, { useRef, useState } from "react";
import {
  FileText,
  Image as ImageIcon,
  Lightbulb,
  Upload,
  X,
  ClipboardPaste,
  Youtube,
  Loader2,
  AlertCircle,
  Plus,
  Trash2,
} from "lucide-react";
import { StudyNotebook } from "@/types/luminote";
import { ingestMultipleSources } from "@/lib/client-ingest";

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
  const [files, setFiles] = useState<File[]>([]);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [title, setTitle] = useState("");
  const [pastedText, setPastedText] = useState("");
  const [enrichmentEnabled, setEnrichmentEnabled] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progressText, setProgressText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const addFiles = (pickedList: FileList | null) => {
    if (!pickedList || pickedList.length === 0) return;
    setError(null);
    const incoming = Array.from(pickedList);
    setFiles((prev) => {
      const existingKeys = new Set(prev.map((f) => `${f.name}_${f.size}`));
      const uniqueNew = incoming.filter(
        (f) => !existingKeys.has(`${f.name}_${f.size}`)
      );
      return [...prev, ...uniqueNew];
    });
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const hasFiles = files.length > 0;
    const hasYoutube = youtubeUrl.trim().length > 0;
    const hasText = pastedText.trim().length >= 30;

    if (!hasFiles && !hasYoutube && !hasText) {
      if (mode === "paste" && pastedText.trim().length > 0) {
        setError("Vui lòng dán nội dung ít nhất 30 ký tự.");
      } else {
        setError(
          "Vui lòng chọn ít nhất 1 file/hình ảnh, dán link YouTube hoặc dán văn bản."
        );
      }
      return;
    }

    setLoading(true);
    setProgressText("Đang chuẩn bị xử lý tài liệu...");
    try {
      const notebook = await ingestMultipleSources({
        files,
        pastedText: pastedText.trim() || undefined,
        youtubeUrl: youtubeUrl.trim() || undefined,
        title: title.trim() || undefined,
        enrichmentEnabled,
        customApiKey,
        onProgress: (msg) => setProgressText(msg),
      });

      onCreated(notebook);
      setFiles([]);
      setYoutubeUrl("");
      setTitle("");
      setPastedText("");
      setProgressText(null);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đã xảy ra lỗi.");
    } finally {
      setLoading(false);
      setProgressText(null);
    }
  };

  const isImageFile = (f: File) =>
    /\.(png|jpe?g|webp)$/i.test(f.name) || f.type.startsWith("image/");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E3A5F]/55 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white text-[#1E293B] shadow-2xl border border-[#E2E8F0] overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] bg-gradient-to-r from-[#ECFDF5]/80 to-[#FFFDF9] shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#0D9488] text-white flex items-center justify-center shadow-sm">
              <Lightbulb className="h-5 w-5 text-[#F59E0B] fill-[#F59E0B]/30" />
            </div>
            <div>
              <h2 className="font-heading text-base font-extrabold text-[#1E3A5F]">
                Tải nhiều tài liệu &amp; hình ảnh — Không giới hạn chữ
              </h2>
              <p className="text-xs text-[#64748B]">
                Chọn cùng lúc nhiều PDF, Word, Ảnh chụp vở viết, Link YouTube hoặc Văn bản dài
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

        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          {/* Custom Title (Optional) */}
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Tên bộ học liệu chung (tuỳ chọn — vd: Ôn thi Quản trị Chuỗi cung ứng)"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
          />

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
              <span>Nhiều File / Ảnh ({files.length})</span>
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
                    ? "border-[#0D9488] bg-[#ECFDF5]/60"
                    : files.length > 0
                      ? "border-[#0D9488]/60 bg-[#ECFDF5]/25"
                      : "border-slate-300 hover:border-[#0D9488] hover:bg-[#F8FAFC]"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.docx,.txt,.md,.png,.jpg,.jpeg,.webp,.mp3,.wav,.m4a,.webm"
                  className="hidden"
                  onChange={(e) => {
                    addFiles(e.target.files);
                    e.target.value = "";
                  }}
                />
                <div className="flex flex-col items-center gap-2">
                  <div className="h-11 w-11 rounded-2xl bg-[#ECFDF5] text-[#0D9488] flex items-center justify-center">
                    <Plus className="h-6 w-6" />
                  </div>
                  <p className="font-heading text-sm font-bold text-[#1E3A5F]">
                    Kéo thả nhiều file &amp; hình ảnh cùng lúc, hoặc bấm để chọn thêm
                  </p>
                  <p className="text-xs text-[#64748B]">
                    Chọn bao nhiêu file/ảnh tùy thích (.PDF, .DOCX, .TXT, .PNG, .JPG, Ghi âm)
                  </p>
                </div>
              </div>

              {/* Selected Files Queue */}
              {files.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-3 space-y-2 max-h-44 overflow-y-auto">
                  <div className="flex items-center justify-between px-1 text-xs">
                    <span className="font-heading font-bold text-[#1E3A5F]">
                      Danh sách đã chọn ({files.length} tệp)
                    </span>
                    <button
                      type="button"
                      onClick={() => setFiles([])}
                      className="text-rose-600 hover:underline font-semibold"
                    >
                      Xóa tất cả
                    </button>
                  </div>
                  {files.map((f, idx) => (
                    <div
                      key={`${f.name}_${idx}`}
                      className="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {isImageFile(f) ? (
                          <ImageIcon className="h-4 w-4 text-[#0D9488] shrink-0" />
                        ) : (
                          <FileText className="h-4 w-4 text-[#1D4ED8] shrink-0" />
                        )}
                        <span className="font-medium text-[#1E3A5F] truncate">
                          {f.name}
                        </span>
                        <span className="font-mono-badge text-[11px] text-[#64748B] shrink-0">
                          ({(f.size / 1024).toFixed(0)} KB)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(idx)}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        title="Bỏ tệp này"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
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
                Bạn có thể kết hợp thêm link YouTube này cùng các file PDF/ảnh đã chọn ở tab bên cạnh!
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <textarea
                rows={7}
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder="Dán văn bản giáo trình dài không giới hạn số chữ vào đây..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
              />
              <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                <span>Không giới hạn số lượng ký tự</span>
                <span className="font-mono-badge font-semibold text-[#0D9488]">
                  {pastedText.length.toLocaleString("vi-VN")} ký tự
                </span>
              </div>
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

          {progressText && (
            <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-semibold text-[#047857]">
              <Loader2 className="h-4 w-4 animate-spin shrink-0 text-[#0D9488]" />
              <span>{progressText}</span>
            </div>
          )}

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
                  Đang xử lý...
                </>
              ) : (
                <>
                  <Lightbulb className="h-4 w-4" />
                  Thắp sáng tất cả ngay
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

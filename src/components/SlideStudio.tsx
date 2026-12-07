"use client";

import React, { useState } from "react";
import {
  Download,
  Presentation,
  Mic,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { StudyNotebook } from "@/types/luminote";
import { exportSlideDeckToPptx } from "@/lib/pptx-export";

interface SlideStudioProps {
  notebook: StudyNotebook;
}

export function SlideStudio({ notebook }: SlideStudioProps) {
  const { slideDeck } = notebook;
  const [activeIdx, setActiveIdx] = useState(0);
  const [exporting, setExporting] = useState(false);

  const slides = slideDeck?.slides || [];
  if (slides.length === 0) {
    return (
      <div className="lumi-card p-10 text-center lumi-muted">
        Chưa có Slide nào được tạo cho tài liệu này.
      </div>
    );
  }

  const safeIdx = Math.min(activeIdx, slides.length - 1);
  const current = slides[safeIdx];
  const isTitleSlide = current.layout === "title" || safeIdx === 0;

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportSlideDeckToPptx(slideDeck);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="lumi-card px-6 py-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-teal-500/12 text-[#0D9488] flex items-center justify-center">
            <Presentation className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-heading text-base font-bold lumi-heading">
              Studio Slide Thông Minh ({slides.length} slide + Q&amp;A phản biện)
            </h3>
            <p className="text-xs lumi-muted">
              Tự động dựng bố cục chuẩn thương hiệu LumiNote kèm Kịch bản thuyết trình
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleExport}
          disabled={exporting}
          className="lumi-btn inline-flex items-center gap-2 px-4 py-2.5 bg-[#F59E0B] hover:bg-[#D97706] disabled:opacity-60 text-[#1E3A5F] font-heading text-sm font-extrabold shadow-sm"
        >
          {exporting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          Xuất PowerPoint (.pptx)
        </button>
      </div>

      {/* Main 16:9 Slide Canvas */}
      <div className="lumi-card p-6 sm:p-7 space-y-5">
        <div
          className={`aspect-video w-full rounded-2xl p-6 sm:p-10 flex flex-col justify-between overflow-hidden shadow-inner ${
            isTitleSlide
              ? "bg-gradient-to-br from-[#1E3A5F] via-[#163252] to-[#0F766E] text-white"
              : "bg-[#F8FAFC] border border-[#E2E8F0] text-[#1E293B]"
          }`}
        >
          {isTitleSlide ? (
            <>
              <div className="w-16 h-1.5 rounded-full bg-[#F59E0B]" />
              <div className="space-y-3 max-w-2xl">
                <h2 className="font-heading text-2xl sm:text-4xl font-extrabold leading-tight text-white">
                  {current.title}
                </h2>
                <p className="text-sm sm:text-lg text-teal-100">
                  {current.subtitle || slideDeck.subtitle}
                </p>
              </div>
              <div className="font-mono-badge text-xs text-teal-200/80">
                LumiNote Studio • Thắp sáng tri thức
              </div>
            </>
          ) : (
            <>
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-heading font-bold text-[#0D9488]">
                    {slideDeck.title}
                  </span>
                  <span className="font-mono-badge text-[#64748B]">
                    Slide {safeIdx + 1} / {slides.length}
                  </span>
                </div>
                <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-[#1E3A5F]">
                  {current.title}
                </h2>
                {current.subtitle && (
                  <p className="text-xs sm:text-sm text-[#0F766E] font-medium mt-1">
                    {current.subtitle}
                  </p>
                )}
              </div>

              <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 sm:p-5 my-3 flex-1 overflow-y-auto shadow-2xs">
                <ul className="space-y-2.5 text-xs sm:text-base text-[#1E293B]">
                  {current.bullets.map((b, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="mt-2 h-2 w-2 rounded-full bg-[#0D9488] shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>

        {/* Slide Pagination */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
            disabled={safeIdx === 0}
            className="lumi-btn lumi-card inline-flex items-center gap-1 px-3.5 text-xs font-heading font-semibold disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Trước
          </button>

          <div className="flex items-center gap-1.5 overflow-x-auto py-1">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`font-mono-badge px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  idx === safeIdx
                    ? "bg-[#0D9488] text-white shadow-xs"
                    : "lumi-surface-muted border lumi-muted hover:text-[#0D9488]"
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              setActiveIdx((i) => Math.min(slides.length - 1, i + 1))
            }
            disabled={safeIdx === slides.length - 1}
            className="lumi-btn lumi-card inline-flex items-center gap-1 px-3.5 text-xs font-heading font-semibold disabled:opacity-40"
          >
            Tiếp
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Speaker Notes */}
        <div
          className="rounded-xl p-5 border"
          style={{
            backgroundColor: "var(--lumi-card-muted)",
            borderColor: "var(--lumi-border)",
          }}
        >
          <div className="flex items-center gap-1.5 font-heading text-xs font-bold text-[#0D9488] mb-2">
            <Mic className="h-4 w-4" />
            Kịch bản thuyết trình (Speaker Notes — Slide {safeIdx + 1})
          </div>
          <p className="text-sm leading-relaxed">{current.speakerNotes}</p>
        </div>
      </div>

      {/* Predicted Q&A */}
      {slideDeck.predictedQA && slideDeck.predictedQA.length > 0 && (
        <div className="lumi-card p-6 sm:p-7 space-y-4 border-l-4 border-l-[#F59E0B]">
          <div className="flex items-center gap-2 font-heading text-base font-bold lumi-heading">
            <HelpCircle className="h-5 w-5 text-[#F59E0B]" />
            5 Câu hỏi phản biện dự kiến từ Giảng viên
          </div>
          <div className="space-y-3.5">
            {slideDeck.predictedQA.map((qa, i) => (
              <div
                key={i}
                className="lumi-card-interactive p-5 space-y-2"
              >
                <p className="font-heading text-sm sm:text-base font-bold lumi-heading">
                  {i + 1}. {qa.question}
                </p>
                <p className="text-sm leading-relaxed">
                  <strong className="text-[#0D9488] font-heading">
                    Gợi ý trả lời:
                  </strong>{" "}
                  {qa.suggestedAnswer}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

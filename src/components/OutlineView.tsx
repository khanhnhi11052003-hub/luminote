"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Columns2,
  Network,
  FileCheck2,
  Sparkles,
  FileText,
  BookmarkCheck,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { OutlineFormat, StudyNotebook, UserRole } from "@/types/luminote";

interface OutlineViewProps {
  notebook: StudyNotebook;
  role: UserRole;
}

const FORMATS: { id: OutlineFormat; label: string; icon: React.ReactNode }[] = [
  { id: "cornell", label: "Ghi chú Cornell", icon: <Columns2 className="h-4 w-4" /> },
  { id: "mindmap", label: "Sơ đồ tư duy", icon: <Network className="h-4 w-4" /> },
  { id: "cheatsheet", label: "Tóm tắt 1 trang", icon: <FileCheck2 className="h-4 w-4" /> },
];

interface SourceChunk {
  id: string;
  label: string;
  content: string;
}

function parseSourceChunks(rawText: string): SourceChunk[] {
  const blocks = rawText
    .split(/\n(?=\[(?:Trang|Slide|\d{2}:))/i)
    .map((b) => b.trim())
    .filter(Boolean);

  if (blocks.length > 1) {
    return blocks.map((block, idx) => {
      const match = block.match(/^\[([^\]]+)\]\s*([\s\S]*)$/);
      return {
        id: `src_chunk_${idx}`,
        label: match?.[1] || `Đoạn ${idx + 1}`,
        content: match?.[2]?.trim() || block,
      };
    });
  }

  return rawText
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p, idx) => ({
      id: `src_chunk_${idx}`,
      label: `Trang ${idx + 1}`,
      content: p,
    }));
}

export function OutlineView({ notebook, role }: OutlineViewProps) {
  const [format, setFormat] = useState<OutlineFormat>("cornell");
  const [showEnrichment, setShowEnrichment] = useState(true);
  const [showSourcePane, setShowSourcePane] = useState(true);
  const [highlightedChunkId, setHighlightedChunkId] = useState<string | null>(null);
  const chunkRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const { outline } = notebook;
  const isParent = role === "parent";

  const sourceChunks = useMemo(
    () => parseSourceChunks(notebook.rawText),
    [notebook.rawText]
  );

  const visibleSections = useMemo(
    () =>
      showEnrichment
        ? outline.sections
        : outline.sections.filter((s) => s.sourceType !== "enrichment"),
    [outline.sections, showEnrichment]
  );

  const scrollToCitation = (citation: string) => {
    setShowSourcePane(true);
    const pageMatch = citation.match(/(?:Trang|Slide|Đoạn)\s*(\d+)/i);
    let target: SourceChunk | undefined;

    if (pageMatch?.[1]) {
      const num = pageMatch[1];
      target =
        sourceChunks.find((c) => c.label.includes(num)) ||
        sourceChunks[Number(num) - 1];
    }
    if (!target) {
      target = sourceChunks[0];
    }
    if (!target) return;

    setHighlightedChunkId(target.id);
    setTimeout(() => {
      chunkRefs.current[target!.id]?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 60);
  };

  return (
    <div className="space-y-6">
      {/* Top Toolbar: Format Selector + Enrichment Toggle + Source Pane Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3.5">
        <div
          className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl border"
          style={{
            backgroundColor: "var(--lumi-card-muted)",
            borderColor: "var(--lumi-border)",
          }}
        >
          {FORMATS.map((f) => {
            const active = format === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFormat(f.id)}
                className={`lumi-btn inline-flex items-center gap-1.5 px-4 py-2 font-heading font-semibold transition-all duration-250 ${
                  isParent ? "text-base" : "text-xs sm:text-sm"
                } ${
                  active
                    ? "bg-[#0D9488] text-white shadow-sm"
                    : "lumi-muted hover:text-[#0D9488]"
                }`}
              >
                {f.icon}
                <span>{f.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Toggle Lumi Mở rộng */}
          <button
            type="button"
            onClick={() => setShowEnrichment((v) => !v)}
            aria-pressed={showEnrichment}
            className={`lumi-btn inline-flex items-center gap-2 px-4 py-2 border text-xs font-heading font-semibold transition ${
              showEnrichment
                ? "badge-enrichment"
                : "lumi-card lumi-muted"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Lumi Mở rộng: {showEnrichment ? "BẬT" : "TẮT"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSourcePane((v) => !v)}
            className="lumi-btn lumi-card inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-heading font-semibold hover:border-[#0D9488]"
            title="Ẩn/Hiện trình xem tài liệu gốc"
          >
            {showSourcePane ? (
              <PanelLeftClose className="h-4 w-4 text-[#0D9488]" />
            ) : (
              <PanelLeftOpen className="h-4 w-4 text-[#0D9488]" />
            )}
            <span className="hidden sm:inline">
              {showSourcePane ? "Ẩn tài liệu gốc" : "Mở tài liệu gốc"}
            </span>
          </button>
        </div>
      </div>

      {/* 2-Column Split: Left = Original Document Viewer | Right = Smart Outline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start">
        {/* LEFT COLUMN: Original Document Viewer */}
        {showSourcePane && (
          <div className="lg:col-span-5 lumi-card overflow-hidden lg:sticky lg:top-20">
            <div
              className="px-5 py-4 border-b flex items-center justify-between gap-2"
              style={{
                backgroundColor: "var(--lumi-card-muted)",
                borderColor: "var(--lumi-border)",
              }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="h-4 w-4 text-[#1D4ED8] shrink-0" />
                <span className="font-heading text-xs sm:text-sm font-bold lumi-heading truncate">
                  Tài liệu gốc: {notebook.sourceName}
                </span>
              </div>
              <span className="font-mono-badge text-[10px] font-semibold px-2.5 py-1 rounded-full bg-[#EFF6FF] text-[#1D4ED8] shrink-0">
                {sourceChunks.length} phần
              </span>
            </div>

            <div className="max-h-[680px] overflow-y-auto p-5 sm:p-6 space-y-4">
              {sourceChunks.map((chunk) => {
                const isHighlighted = highlightedChunkId === chunk.id;
                return (
                  <div
                    key={chunk.id}
                    ref={(el) => {
                      chunkRefs.current[chunk.id] = el;
                    }}
                    className={`rounded-2xl p-4 sm:p-5 border transition-all duration-300 ${
                      isHighlighted
                        ? "border-[#1D4ED8] bg-[#EFF6FF]/90 ring-2 ring-[#1D4ED8]/25 shadow-sm"
                        : "lumi-surface-muted border"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="badge-source px-2.5 py-0.5 rounded-full text-[11px] font-bold">
                        {chunk.label}
                      </span>
                      {isHighlighted && (
                        <span className="font-mono-badge text-[10px] font-bold text-[#1D4ED8]">
                          Đang đối chiếu
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                        isHighlighted ? "text-[#1E3A5F] font-medium" : ""
                      }`}
                    >
                      {chunk.content}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* RIGHT COLUMN: Smart Outline */}
        <div
          className={
            showSourcePane ? "lg:col-span-7 space-y-5" : "lg:col-span-12 space-y-5"
          }
        >
          {/* Executive Summary */}
          <div className="rounded-2xl bg-gradient-to-br from-[#0F766E] via-[#0D9488] to-[#1E3A5F] p-6 sm:p-7 text-white shadow-sm">
            <div className="flex items-center gap-2 text-teal-100 font-heading text-xs font-bold uppercase tracking-wider mb-2">
              <BookOpen className="h-4 w-4 text-[#F59E0B]" />
              Tóm tắt cốt lõi
            </div>
            <p className="text-sm sm:text-base leading-relaxed text-white/95">
              {outline.summary}
            </p>
          </div>

          {/* Animated Format Content */}
          <div key={format} className="lumi-subtab-panel">
            {/* Format 1: CORNELL NOTES */}
            {format === "cornell" && (
              <div className="space-y-5">
                {visibleSections.map((sec) => {
                  const isEnrichment = sec.sourceType === "enrichment";
                  return (
                    <div
                      key={sec.id}
                      className="lumi-card-interactive overflow-hidden"
                      style={{
                        borderLeftWidth: "4px",
                        borderLeftColor: isEnrichment ? "#0D9488" : "#1D4ED8",
                      }}
                    >
                      <div className="grid grid-cols-1 md:grid-cols-12">
                        {/* Cue Column */}
                        <div
                          className="md:col-span-4 p-5 sm:p-6 md:border-r flex flex-col justify-between gap-4"
                          style={{
                            backgroundColor: "var(--lumi-card-muted)",
                            borderColor: "var(--lumi-border)",
                          }}
                        >
                          <div>
                            <span className="font-mono-badge text-[10px] font-semibold uppercase tracking-wider lumi-muted">
                              Câu hỏi gợi nhớ (Cue)
                            </span>
                            <p className="mt-2 font-heading text-sm font-bold lumi-heading leading-snug">
                              {sec.cue}
                            </p>
                          </div>

                          <div>
                            {isEnrichment ? (
                              <span className="badge-enrichment inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold">
                                <Sparkles className="h-3 w-3 shrink-0" />
                                [{sec.citation}]
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => scrollToCitation(sec.citation)}
                                className="badge-source inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold hover:brightness-95 transition cursor-pointer"
                                title="Bấm để cuộn tới đoạn này trong tài liệu gốc"
                              >
                                <BookmarkCheck className="h-3 w-3 shrink-0" />
                                [{sec.citation}]
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Notes Column */}
                        <div className="md:col-span-8 p-5 sm:p-7 space-y-3.5">
                          <h3 className="font-heading text-base sm:text-lg font-bold lumi-heading">
                            {sec.heading}
                          </h3>
                          <p className="text-sm leading-relaxed">{sec.content}</p>
                          {sec.keyPoints.length > 0 && (
                            <ul className="space-y-2 pt-1 text-sm">
                              {sec.keyPoints.map((kp, idx) => (
                                <li key={idx} className="flex items-start gap-2.5">
                                  <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#0D9488] shrink-0" />
                                  <span>{kp}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Format 2: MINDMAP */}
            {format === "mindmap" && (
              <div className="lumi-card p-6 sm:p-8 space-y-5">
                <div className="flex flex-col items-center">
                  <div className="px-6 py-3.5 rounded-2xl bg-[#1E3A5F] text-white font-heading font-bold text-center shadow-sm border-b-4 border-[#F59E0B]">
                    {notebook.title}
                  </div>
                  <div className="h-7 w-0.5 bg-[#0D9488]/40" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full">
                    {visibleSections.map((sec) => {
                      const isEnrichment = sec.sourceType === "enrichment";
                      return (
                        <div
                          key={sec.id}
                          className="lumi-card-interactive p-5 sm:p-6 space-y-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-heading text-sm font-bold lumi-heading">
                              {sec.heading}
                            </h4>
                            {isEnrichment ? (
                              <span className="badge-enrichment text-[10px] font-semibold px-2.5 py-0.5 rounded-full shrink-0">
                                ✨ Lumi Mở rộng
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => scrollToCitation(sec.citation)}
                                className="badge-source text-[10px] font-semibold px-2.5 py-0.5 rounded-full shrink-0 cursor-pointer"
                              >
                                {sec.citation.replace("Từ tài liệu gốc - ", "")}
                              </button>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {sec.keyPoints.map((kp, i) => (
                              <div
                                key={i}
                                className="text-xs rounded-xl px-3 py-2 border lumi-surface-muted"
                              >
                                {kp}
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Format 3: ONE-PAGE SUMMARY */}
            {format === "cheatsheet" && (
              <div className="lumi-card p-6 sm:p-8 space-y-5">
                <div
                  className="pb-4 border-b"
                  style={{ borderColor: "var(--lumi-border)" }}
                >
                  <h3 className="font-heading text-base sm:text-lg font-extrabold lumi-heading">
                    Tóm tắt 1 trang — {notebook.title}
                  </h3>
                  <p className="text-xs lumi-muted mt-1">
                    Cô đọng toàn bộ ý trọng tâm trong 1 màn hình trước giờ thi
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {visibleSections.map((sec) => {
                    const isEnrichment = sec.sourceType === "enrichment";
                    return (
                      <div key={sec.id} className="lumi-card-interactive p-5 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="font-heading text-sm font-bold lumi-heading">
                            {sec.heading}
                          </div>
                          {isEnrichment ? (
                            <span className="badge-enrichment text-[10px] font-semibold px-2.5 py-0.5 rounded-full shrink-0">
                              ✨ Mở rộng
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => scrollToCitation(sec.citation)}
                              className="badge-source text-[10px] font-semibold px-2.5 py-0.5 rounded-full shrink-0 cursor-pointer"
                            >
                              Gốc
                            </button>
                          )}
                        </div>
                        <ul className="space-y-1.5 text-xs">
                          {sec.keyPoints.map((kp, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-[#0D9488] font-bold">•</span>
                              <span>{kp}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

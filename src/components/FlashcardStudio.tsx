"use client";

import React, { useMemo, useState } from "react";
import {
  RotateCcw,
  Lightbulb,
  Sparkles,
  CheckCircle2,
  Clock,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Flashcard, StudyNotebook } from "@/types/luminote";
import { FSRSRating, isCardDue, scheduleFSRS } from "@/lib/fsrs";

interface FlashcardStudioProps {
  notebook: StudyNotebook;
  onRateCard: (cardId: string, updatedCard: Flashcard) => void;
}

const RATINGS: {
  rating: FSRSRating;
  label: string;
  cls: string;
}[] = [
  {
    rating: 1,
    label: "Quên - 1p",
    cls: "border-rose-300 bg-rose-500/10 hover:bg-rose-500/20 text-rose-700",
  },
  {
    rating: 2,
    label: "Khó - 1 ngày",
    cls: "border-amber-300 bg-amber-500/12 hover:bg-amber-500/22 text-[#B45309]",
  },
  {
    rating: 3,
    label: "Tốt - 4 ngày",
    cls: "border-teal-300 bg-teal-500/12 hover:bg-teal-500/22 text-[#0F766E]",
  },
  {
    rating: 4,
    label: "Dễ - 7 ngày",
    cls: "border-blue-300 bg-[#EFF6FF] hover:bg-blue-100 text-[#1D4ED8]",
  },
];

export function FlashcardStudio({ notebook, onRateCard }: FlashcardStudioProps) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [lastIntervalMsg, setLastIntervalMsg] = useState<string | null>(null);

  const cards = notebook.flashcards;
  const dueCount = useMemo(
    () => cards.filter((c) => isCardDue(c.fsrs)).length,
    [cards]
  );

  if (cards.length === 0) {
    return (
      <div className="lumi-card p-10 text-center lumi-muted">
        Chưa có thẻ Flashcard nào trong bộ học liệu này.
      </div>
    );
  }

  const safeIndex = Math.min(index, cards.length - 1);
  const card = cards[safeIndex];
  const isEnrichment = card.citation.toLowerCase().includes("mở rộng");

  const handleRate = (rating: FSRSRating) => {
    const { next, intervalLabel } = scheduleFSRS(card.fsrs, rating);
    onRateCard(card.id, { ...card, fsrs: next });
    setLastIntervalMsg(`Đã cập nhật đường cong trí nhớ FSRS: nhắc lại sau ${intervalLabel}`);
    setFlipped(false);
    setShowHint(false);
    setIndex((prev) => (prev + 1) % cards.length);
  };

  return (
    <div className="space-y-6">
      {/* Top FSRS Metrics Bar */}
      <div className="lumi-card px-6 py-4.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
          <span className="inline-flex items-center gap-1.5 font-heading font-bold text-[#0D9488]">
            <Sparkles className="h-4 w-4 text-[#F59E0B]" />
            Lặp lại ngắt quãng FSRS
          </span>
          <span className="inline-flex items-center gap-1.5 lumi-muted">
            <Clock className="h-4 w-4 text-[#F59E0B]" />
            Đến hạn:{" "}
            <strong className="font-mono-badge lumi-heading">
              {dueCount}/{cards.length}
            </strong>
          </span>
          <span className="inline-flex items-center gap-1.5 lumi-muted">
            <CheckCircle2 className="h-4 w-4 text-[#0D9488]" />
            Đã ôn:{" "}
            <strong className="font-mono-badge lumi-heading">
              {notebook.stats.cardsReviewed}
            </strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setFlipped(false);
              setShowHint(false);
              setIndex((prev) => (prev - 1 + cards.length) % cards.length);
            }}
            className="lumi-btn px-3 lumi-card hover:border-[#0D9488]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="font-mono-badge text-xs sm:text-sm font-bold min-w-[68px] text-center lumi-heading">
            {safeIndex + 1} / {cards.length}
          </span>
          <button
            type="button"
            onClick={() => {
              setFlipped(false);
              setShowHint(false);
              setIndex((prev) => (prev + 1) % cards.length);
            }}
            className="lumi-btn px-3 lumi-card hover:border-[#0D9488]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {lastIntervalMsg && (
        <div className="badge-enrichment text-center text-xs sm:text-sm font-semibold rounded-xl py-3 px-4">
          {lastIntervalMsg}
        </div>
      )}

      {/* Smooth 3D Flip Card */}
      <div className="perspective-1000">
        <div
          onClick={() => setFlipped((f) => !f)}
          className={`relative min-h-[340px] w-full cursor-pointer transform-style-3d ${
            flipped ? "rotate-y-180" : ""
          }`}
        >
          {/* FRONT */}
          <div className="absolute inset-0 backface-hidden lumi-card-interactive p-8 sm:p-10 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-badge text-xs font-bold uppercase tracking-wider text-[#0D9488] bg-teal-500/10 px-3.5 py-1.5 rounded-full">
                Mặt trước • Khái niệm / Câu hỏi
              </span>
              <span className="font-mono-badge text-xs lumi-muted">
                Stability:{" "}
                {card.fsrs.stability > 0 ? `${card.fsrs.stability}d` : "New"}
              </span>
            </div>

            <div className="my-6 text-center px-3 sm:px-6">
              <p className="font-heading text-lg sm:text-2xl font-bold lumi-heading leading-snug">
                {card.front}
              </p>
              {showHint && card.hint && (
                <p className="mt-5 inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#B45309] bg-amber-500/12 border border-amber-500/30 rounded-xl px-4 py-2.5">
                  <Lightbulb className="h-4 w-4 text-[#F59E0B] shrink-0" />
                  <span>Gợi ý: {card.hint}</span>
                </p>
              )}
            </div>

            <div className="flex items-center justify-between text-xs sm:text-sm">
              {card.hint ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowHint((h) => !h);
                  }}
                  className="inline-flex items-center gap-1.5 text-[#D97706] hover:text-[#B45309] font-heading font-bold"
                >
                  <Lightbulb className="h-4 w-4 text-[#F59E0B]" />
                  {showHint ? "Ẩn gợi ý" : "Bật tia sáng gợi ý"}
                </button>
              ) : (
                <span />
              )}
              <span className="inline-flex items-center gap-1.5 font-heading font-semibold text-[#0D9488]">
                <RotateCcw className="h-4 w-4" />
                Chạm để lật thẻ 3D
              </span>
            </div>
          </div>

          {/* BACK */}
          <div className="absolute inset-0 backface-hidden rotate-y-180 lumi-card p-8 sm:p-10 flex flex-col justify-between border-2 border-[#0D9488]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-badge text-xs font-bold uppercase tracking-wider text-white bg-[#0D9488] px-3.5 py-1.5 rounded-full">
                Mặt sau • Đáp án sáng tỏ
              </span>
              <span
                className={`text-xs font-semibold px-3.5 py-1 rounded-full ${
                  isEnrichment ? "badge-enrichment" : "badge-source"
                }`}
              >
                [{card.citation}]
              </span>
            </div>

            <div className="my-6 text-center px-3 sm:px-6">
              <p className="text-base sm:text-xl font-medium leading-relaxed">
                {card.back}
              </p>
            </div>

            <div className="text-center text-xs lumi-muted">
              Chọn mức độ ghi nhớ bên dưới để Lumi tối ưu lần nhắc tiếp theo
            </div>
          </div>
        </div>
      </div>

      {/* FSRS 4-Level Rating Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        {RATINGS.map((r) => (
          <button
            key={r.rating}
            type="button"
            onClick={() => handleRate(r.rating)}
            className={`lumi-btn border p-4 text-center ${r.cls}`}
          >
            <div className="font-heading text-sm font-bold">{r.label}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

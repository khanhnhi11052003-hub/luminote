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
  Edit3,
  Plus,
  Check,
} from "lucide-react";
import { Flashcard, StudyNotebook } from "@/types/luminote";
import { createInitialFSRS, FSRSRating, isCardDue, scheduleFSRS } from "@/lib/fsrs";
import { uid } from "@/lib/utils";

interface FlashcardStudioProps {
  notebook: StudyNotebook;
  onRateCard: (cardId: string, updatedCard: Flashcard) => void;
  onUpdateFlashcards?: (nextCards: Flashcard[]) => void;
}

const RATINGS: {
  rating: FSRSRating;
  label: string;
  cls: string;
}[] = [
  {
    rating: 1,
    label: "Quên • 1p",
    cls: "border-[#F6C5CE] bg-[#FDF0F2] hover:bg-[#FADCE1] text-[#C83750]",
  },
  {
    rating: 2,
    label: "Khó • 1 ngày",
    cls: "border-[#F5DAB1] bg-[#FDF6EC] hover:bg-[#FAECD8] text-[#B8771D]",
  },
  {
    rating: 3,
    label: "Tốt • 4 ngày",
    cls: "border-[#B8E6D4] bg-[#EAF7F2] hover:bg-[#D7F0E6] text-[#1F7A58]",
  },
  {
    rating: 4,
    label: "Dễ • 7 ngày",
    cls: "border-[#DDD4FA] bg-[#F4F0FF] hover:bg-[#EAE3FF] text-[#6C55C7]",
  },
];

export function FlashcardStudio({
  notebook,
  onRateCard,
  onUpdateFlashcards,
}: FlashcardStudioProps) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [lastIntervalMsg, setLastIntervalMsg] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [frontDraft, setFrontDraft] = useState("");
  const [backDraft, setBackDraft] = useState("");
  const [hintDraft, setHintDraft] = useState("");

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
          <span className="inline-flex items-center gap-1.5 font-heading font-bold text-[#6C55C7]">
            <Sparkles className="h-4 w-4 text-[#6C55C7]" />
            Lặp lại ngắt quãng FSRS
          </span>
          <span className="inline-flex items-center gap-1.5 lumi-muted">
            <Clock className="h-4 w-4 text-[#E6A23C]" />
            Đến hạn:{" "}
            <strong className="font-mono-badge lumi-heading">
              {dueCount}/{cards.length}
            </strong>
          </span>
          <span className="inline-flex items-center gap-1.5 lumi-muted">
            <CheckCircle2 className="h-4 w-4 text-[#299B72]" />
            Đã ôn:{" "}
            <strong className="font-mono-badge lumi-heading">
              {notebook.stats.cardsReviewed}
            </strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {onUpdateFlashcards && (
            <>
              <button
                type="button"
                onClick={() => {
                  setFrontDraft(card.front);
                  setBackDraft(card.back);
                  setHintDraft(card.hint || "");
                  setEditing((e) => !e);
                  setAdding(false);
                }}
                className="lumi-btn px-3 lumi-card inline-flex items-center gap-1 text-xs font-heading font-semibold hover:border-[#6C55C7]"
              >
                <Edit3 className="h-3.5 w-3.5 text-[#6C55C7]" />
                <span>Sửa thẻ</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setFrontDraft("");
                  setBackDraft("");
                  setHintDraft("");
                  setAdding((a) => !a);
                  setEditing(false);
                }}
                className="lumi-btn px-3 bg-[#F4F0FF] text-[#6C55C7] border border-[#DDD4FA] inline-flex items-center gap-1 text-xs font-heading font-semibold"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Thêm thẻ</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              setFlipped(false);
              setShowHint(false);
              setIndex((prev) => (prev - 1 + cards.length) % cards.length);
            }}
            className="lumi-btn px-3 lumi-card hover:border-[#6C55C7]"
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
            className="lumi-btn px-3 lumi-card hover:border-[#6C55C7]"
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

      {(editing || adding) && onUpdateFlashcards && (
        <div className="lumi-card p-5 space-y-3 border-[#6C55C7]">
          <div className="font-heading text-sm font-bold text-[#25233A]">
            {adding ? "Thêm thẻ Flashcard mới" : "Chỉnh sửa thẻ Flashcard hiện tại"}
          </div>
          <input
            type="text"
            value={frontDraft}
            onChange={(e) => setFrontDraft(e.target.value)}
            placeholder="Mặt trước (Câu hỏi / Thuật ngữ ngắn gọn)"
            className="w-full rounded-xl border border-[#E6E2F2] px-3.5 py-2 text-sm"
          />
          <textarea
            rows={2}
            value={backDraft}
            onChange={(e) => setBackDraft(e.target.value)}
            placeholder="Mặt sau (Đáp án dễ ghi nhớ)"
            className="w-full rounded-xl border border-[#E6E2F2] px-3.5 py-2 text-sm"
          />
          <input
            type="text"
            value={hintDraft}
            onChange={(e) => setHintDraft(e.target.value)}
            placeholder="Gợi ý (tuỳ chọn)"
            className="w-full rounded-xl border border-[#E6E2F2] px-3.5 py-2 text-xs"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setEditing(false);
                setAdding(false);
              }}
              className="px-3 py-1.5 rounded-lg text-xs text-[#6E6A89]"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={() => {
                if (!frontDraft.trim() || !backDraft.trim()) return;
                if (adding) {
                  const newCard: Flashcard = {
                    id: uid("fc_custom"),
                    front: frontDraft.trim(),
                    back: backDraft.trim(),
                    hint: hintDraft.trim() || undefined,
                    citation: `${notebook.sourceName} • Tự biên soạn`,
                    fsrs: createInitialFSRS(),
                  };
                  onUpdateFlashcards([...cards, newCard]);
                  setIndex(cards.length);
                } else {
                  const updated = cards.map((c, idx) =>
                    idx === safeIndex
                      ? {
                          ...c,
                          front: frontDraft.trim(),
                          back: backDraft.trim(),
                          hint: hintDraft.trim() || undefined,
                        }
                      : c
                  );
                  onUpdateFlashcards(updated);
                }
                setEditing(false);
                setAdding(false);
              }}
              className="inline-flex items-center gap-1 px-4 py-1.5 rounded-xl bg-[#299B72] text-white text-xs font-heading font-bold"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Lưu thẻ</span>
            </button>
          </div>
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
              <span className="font-mono-badge text-xs font-bold uppercase tracking-wider text-[#6C55C7] bg-[#F4F0FF] px-3.5 py-1.5 rounded-full">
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
                <p className="mt-5 inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#7D4F12] bg-[#FDF6EC] border border-[#F5DAB1] rounded-xl px-4 py-2.5">
                  <Lightbulb className="h-4 w-4 text-[#E6A23C] shrink-0" />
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
                  className="inline-flex items-center gap-1.5 text-[#B8771D] hover:text-[#8E5B14] font-heading font-bold"
                >
                  <Lightbulb className="h-4 w-4 text-[#E6A23C]" />
                  {showHint ? "Ẩn gợi ý" : "Bật tia sáng gợi ý"}
                </button>
              ) : (
                <span />
              )}
              <span className="inline-flex items-center gap-1.5 font-heading font-semibold text-[#6C55C7]">
                <RotateCcw className="h-4 w-4" />
                Chạm để lật thẻ 3D
              </span>
            </div>
          </div>

          {/* BACK */}
          <div className="absolute inset-0 backface-hidden rotate-y-180 lumi-card p-8 sm:p-10 flex flex-col justify-between border-2 border-[#6C55C7]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-badge text-xs font-bold uppercase tracking-wider text-white bg-[#6C55C7] px-3.5 py-1.5 rounded-full">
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

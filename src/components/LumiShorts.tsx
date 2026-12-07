"use client";

import React, { useMemo, useState } from "react";
import {
  ChevronUp,
  ChevronDown,
  Lightbulb,
  CheckCircle2,
  XCircle,
  Flame,
  Zap,
} from "lucide-react";
import { StudyNotebook } from "@/types/luminote";

interface LumiShortsProps {
  notebook: StudyNotebook;
}

type ShortCard =
  | {
      kind: "concept";
      id: string;
      badge: string;
      title: string;
      body: string;
      highlight?: string;
      isEnrichment?: boolean;
    }
  | {
      kind: "quick-check";
      id: string;
      question: string;
      options: string[];
      correctIndex: number;
      memoryTip: string;
    };

export function LumiShorts({ notebook }: LumiShortsProps) {
  const [index, setIndex] = useState(0);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [streak, setStreak] = useState(0);

  const cards: ShortCard[] = useMemo(() => {
    const list: ShortCard[] = [];
    const sections = notebook.outline.sections;
    const quizzes = notebook.quiz;

    sections.forEach((sec, idx) => {
      list.push({
        kind: "concept",
        id: `short_sec_${sec.id}`,
        badge: sec.citation,
        title: sec.heading,
        body: sec.content,
        highlight: sec.keyPoints[0],
        isEnrichment: sec.sourceType === "enrichment",
      });

      if ((idx + 1) % 2 === 0 && quizzes[Math.floor(idx / 2)]) {
        const q = quizzes[Math.floor(idx / 2)];
        list.push({
          kind: "quick-check",
          id: `short_q_${q.id}`,
          question: q.question,
          options: q.options,
          correctIndex: q.correctIndex,
          memoryTip: q.memoryTip,
        });
      }
    });

    if (list.length === 0) {
      list.push({
        kind: "concept",
        id: "short_empty",
        badge: "Tóm tắt",
        title: notebook.title,
        body: notebook.outline.summary,
      });
    }
    return list;
  }, [notebook]);

  const safeIdx = Math.min(index, cards.length - 1);
  const current = cards[safeIdx];

  const goTo = (nextIdx: number) => {
    setPickedOption(null);
    setIndex(Math.max(0, Math.min(cards.length - 1, nextIdx)));
  };

  const handlePick = (optIdx: number) => {
    if (pickedOption !== null || current.kind !== "quick-check") return;
    setPickedOption(optIdx);
    if (optIdx === current.correctIndex) {
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Info */}
      <div className="lumi-card px-6 py-4.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#0D9488] to-[#0F766E] text-white flex items-center justify-center shadow-xs">
            <Zap className="h-4 w-4 text-[#F59E0B] fill-[#F59E0B]" />
          </div>
          <div>
            <h3 className="font-heading text-base font-bold lumi-heading">
              LumiShorts — Micro-Learning lướt dọc 30s
            </h3>
            <p className="text-xs lumi-muted">
              Cắt nhỏ kiến thức + câu đố tương tác nhanh giúp tập trung cao độ
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="font-mono-badge inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-xs font-bold text-[#B45309]">
            <Flame className="h-3.5 w-3.5 text-[#F59E0B] fill-[#F59E0B]" />
            Streak: {streak}
          </span>
          <span className="font-mono-badge text-xs font-bold lumi-heading">
            {safeIdx + 1} / {cards.length}
          </span>
        </div>
      </div>

      {/* Vertical Feed Card — Deep Navy & Knowledge Teal (NO purple neon!) */}
      <div className="flex items-center justify-center">
        <div className="w-full max-w-md min-h-[450px] rounded-3xl bg-gradient-to-b from-[#1E3A5F] via-[#163252] to-[#0F766E] text-white p-6 sm:p-7 shadow-xl flex flex-col justify-between relative overflow-hidden border border-teal-400/25">
          {/* Progress segments */}
          <div className="flex gap-1.5">
            {cards.map((c, i) => (
              <div
                key={c.id}
                className={`h-1.5 flex-1 rounded-full transition-all ${
                  i <= safeIdx ? "bg-[#F59E0B]" : "bg-white/20"
                }`}
              />
            ))}
          </div>

          {current.kind === "concept" ? (
            <div className="my-auto py-5 space-y-4">
              <span
                className={`font-mono-badge inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                  current.isEnrichment
                    ? "bg-[#ECFDF5] text-[#047857]"
                    : "bg-[#EFF6FF] text-[#1D4ED8]"
                }`}
              >
                <Lightbulb className="h-3.5 w-3.5" />
                [{current.badge}]
              </span>

              <h2 className="font-heading text-xl sm:text-2xl font-extrabold leading-snug text-white">
                {current.title}
              </h2>

              <p className="text-sm sm:text-base text-slate-100 leading-relaxed">
                {current.body}
              </p>

              {current.highlight && (
                <div className="rounded-2xl bg-white/10 border border-white/20 p-3.5 text-xs sm:text-sm text-amber-100">
                  <strong className="text-[#F59E0B] font-heading">Điểm sáng:</strong>{" "}
                  {current.highlight}
                </div>
              )}
            </div>
          ) : (
            <div className="my-auto py-5 space-y-3.5">
              <span className="font-heading inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-[#F59E0B] text-[#1E3A5F]">
                <Zap className="h-3.5 w-3.5" />
                Thử thách 15 giây
              </span>

              <h2 className="font-heading text-base sm:text-lg font-bold leading-snug text-white">
                {current.question}
              </h2>

              <div className="space-y-2">
                {current.options.map((opt, idx) => {
                  const isPicked = pickedOption === idx;
                  const isRight = idx === current.correctIndex;
                  let cls =
                    "bg-white/10 hover:bg-white/20 border-white/20 text-white";

                  if (pickedOption !== null) {
                    if (isRight) {
                      cls =
                        "bg-emerald-500/35 border-emerald-300 text-white font-semibold";
                    } else if (isPicked) {
                      cls = "bg-rose-500/35 border-rose-300 text-rose-100";
                    } else {
                      cls = "bg-white/5 border-white/10 text-slate-300/60";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handlePick(idx)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm flex items-center justify-between gap-2 transition ${cls}`}
                    >
                      <span>{opt}</span>
                      {pickedOption !== null && isRight && (
                        <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0" />
                      )}
                      {pickedOption !== null && isPicked && !isRight && (
                        <XCircle className="h-4 w-4 text-rose-300 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {pickedOption !== null && (
                <p className="text-xs text-amber-100 bg-white/12 rounded-xl p-3">
                  💡 {current.memoryTip}
                </p>
              )}
            </div>
          )}

          {/* Bottom Swipe Controls */}
          <div className="flex items-center justify-between pt-3 border-t border-white/15 text-xs text-teal-100/80">
            <span className="font-mono-badge">LumiNote • Micro-Feed</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => goTo(safeIdx - 1)}
                disabled={safeIdx === 0}
                className="p-2 rounded-xl bg-white/12 hover:bg-white/25 disabled:opacity-30 text-white transition hover:-translate-y-0.5"
                title="Thẻ trước"
              >
                <ChevronUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => goTo(safeIdx + 1)}
                disabled={safeIdx === cards.length - 1}
                className="p-2 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] disabled:opacity-30 text-[#1E3A5F] font-bold transition hover:-translate-y-0.5"
                title="Thẻ tiếp theo"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

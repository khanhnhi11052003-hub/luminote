"use client";

import React, { useState } from "react";
import {
  Layers,
  CheckSquare,
  Swords,
  CalendarClock,
  Trophy,
  Users,
  X,
  Copy,
  Check,
} from "lucide-react";
import { Flashcard, StudyNotebook } from "@/types/luminote";
import { FlashcardStudio } from "@/components/FlashcardStudio";
import { QuizStudio } from "@/components/QuizStudio";
import { CramMode } from "@/components/CramMode";

interface FlashcardQuizTabProps {
  notebook: StudyNotebook;
  onRateCard: (cardId: string, updatedCard: Flashcard) => void;
  onCompleteQuiz: (scorePercent: number) => void;
}

export function FlashcardQuizTab({
  notebook,
  onRateCard,
  onCompleteQuiz,
}: FlashcardQuizTabProps) {
  const [subMode, setSubMode] = useState<"flashcard" | "quiz" | "cram">("flashcard");
  const [arenaOpen, setArenaOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const roomCode = `LUMI-${notebook.id.slice(-4).toUpperCase()}`;

  const handleCopyRoom = () => {
    navigator.clipboard?.writeText(roomCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-6">
      {/* Action Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3.5">
        <div
          className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl border"
          style={{
            backgroundColor: "var(--lumi-card-muted)",
            borderColor: "var(--lumi-border)",
          }}
        >
          <button
            type="button"
            onClick={() => setSubMode("flashcard")}
            className={`lumi-btn inline-flex items-center gap-1.5 px-4 py-2 font-heading text-xs sm:text-sm font-semibold transition-all duration-250 ${
              subMode === "flashcard"
                ? "bg-[#0D9488] text-white shadow-sm"
                : "lumi-muted hover:text-[#0D9488]"
            }`}
          >
            <Layers className="h-4 w-4" />
            Flashcard 3D ({notebook.flashcards.length})
          </button>

          <button
            type="button"
            onClick={() => setSubMode("quiz")}
            className={`lumi-btn inline-flex items-center gap-1.5 px-4 py-2 font-heading text-xs sm:text-sm font-semibold transition-all duration-250 ${
              subMode === "quiz"
                ? "bg-[#0D9488] text-white shadow-sm"
                : "lumi-muted hover:text-[#0D9488]"
            }`}
          >
            <CheckSquare className="h-4 w-4" />
            Quiz tương tác ({notebook.quiz.length})
          </button>
        </div>

        {/* 2 Requested Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setArenaOpen(true)}
            className="lumi-btn inline-flex items-center gap-1.5 px-4 py-2 bg-[#F59E0B] hover:bg-[#D97706] text-[#1E3A5F] font-heading text-xs font-extrabold shadow-xs"
          >
            <Swords className="h-4 w-4" />
            Vào Đấu trường Quiz cùng bạn bè
          </button>

          <button
            type="button"
            onClick={() => setSubMode((m) => (m === "cram" ? "quiz" : "cram"))}
            className={`lumi-btn inline-flex items-center gap-1.5 px-4 py-2 border font-heading text-xs font-bold transition ${
              subMode === "cram"
                ? "bg-[#1E3A5F] text-white border-[#1E3A5F]"
                : "lumi-card hover:border-[#0D9488] lumi-heading"
            }`}
          >
            <CalendarClock className="h-4 w-4 text-[#F59E0B]" />
            Lập lộ trình ôn thi ngược (Cram Mode)
          </button>
        </div>
      </div>

      {/* Animated Sub-Tab Content */}
      <div key={subMode} className="lumi-subtab-panel">
        {subMode === "flashcard" && (
          <FlashcardStudio notebook={notebook} onRateCard={onRateCard} />
        )}
        {subMode === "quiz" && (
          <QuizStudio notebook={notebook} onCompleteQuiz={onCompleteQuiz} />
        )}
        {subMode === "cram" && <CramMode notebook={notebook} />}
      </div>

      {/* Study Arena Modal */}
      {arenaOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E3A5F]/55 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white text-[#1E293B] border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-gradient-to-r from-[#0D9488] to-[#1E3A5F] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Swords className="h-5 w-5 text-[#F59E0B]" />
                <h3 className="font-heading text-base font-extrabold">
                  Đấu trường Quiz (Study Arena)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setArenaOpen(false)}
                className="p-1 rounded-lg hover:bg-white/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5 flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-bold uppercase text-slate-400">
                    Mã phòng đấu nhóm
                  </div>
                  <div className="font-mono-badge text-lg font-extrabold text-[#0D9488]">
                    {roomCode}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyRoom}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#0D9488] text-xs font-heading font-bold text-[#1E3A5F]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#0D9488]" />
                      Đã sao chép
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Mời bạn bè
                    </>
                  )}
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-heading font-bold text-[#1E3A5F]">
                  <Users className="h-4 w-4 text-[#0D9488]" />
                  Bảng xếp hạng trực tiếp ({notebook.title})
                </div>
                {[
                  { name: "Khánh Nhi (Bạn)", score: 920, badge: "🥇" },
                  { name: "Hoàng Nam", score: 860, badge: "🥈" },
                  { name: "Thảo Vy", score: 790, badge: "🥉" },
                ].map((player, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-100 text-sm"
                  >
                    <span className="font-heading font-semibold text-[#1E3A5F]">
                      {player.badge} {player.name}
                    </span>
                    <span className="font-mono-badge font-bold text-[#0D9488]">
                      {player.score} pts
                    </span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setArenaOpen(false);
                  setSubMode("quiz");
                }}
                className="w-full py-3 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#1E3A5F] font-heading text-sm font-extrabold flex items-center justify-center gap-2 shadow-sm transition"
              >
                <Trophy className="h-4 w-4" />
                Bắt đầu làm Quiz tính điểm ngay!
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

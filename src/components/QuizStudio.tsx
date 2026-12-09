"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  XCircle,
  Lightbulb,
  RotateCcw,
  Trophy,
} from "lucide-react";
import { StudyNotebook } from "@/types/luminote";

interface QuizStudioProps {
  notebook: StudyNotebook;
  onCompleteQuiz: (scorePercent: number, wrongQuestionIds?: string[]) => void;
}

const BLOOM_STYLE: Record<string, string> = {
  "Nhận biết": "bg-[#F6F4FC] text-[#585472] border border-[#E6E2F2]",
  "Thông hiểu": "bg-[#F4F0FF] text-[#6C55C7] border border-[#DDD4FA]",
  "Vận dụng": "bg-[#FDF6EC] text-[#B8771D] border border-[#F5DAB1]",
  "Vận dụng cao": "bg-[#EAF7F2] text-[#1F7A58] border border-[#B8E6D4]",
};

export function QuizStudio({ notebook, onCompleteQuiz }: QuizStudioProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [reported, setReported] = useState(false);

  const questions = notebook.quiz;
  if (questions.length === 0) {
    return (
      <div className="lumi-card p-10 text-center lumi-muted">
        Chưa có câu hỏi Quiz nào trong học liệu này.
      </div>
    );
  }

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );
  const scorePercent = Math.round((correctCount / questions.length) * 100);

  const handlePick = (qId: string, optionIndex: number) => {
    if (answers[qId] !== undefined) return; // Đã chọn câu này rồi -> khóa lại để giữ giải thích
    const next = { ...answers, [qId]: optionIndex };
    setAnswers(next);

    if (Object.keys(next).length === questions.length && !reported) {
      const totalRight = questions.reduce(
        (acc, q) => acc + (next[q.id] === q.correctIndex ? 1 : 0),
        0
      );
      const wrongIds = questions
        .filter((q) => next[q.id] !== q.correctIndex)
        .map((q) => q.id);
      onCompleteQuiz(
        Math.round((totalRight / questions.length) * 100),
        wrongIds
      );
      setReported(true);
    }
  };

  const handleReset = () => {
    setAnswers({});
    setReported(false);
  };

  return (
    <div className="space-y-5">
      {/* Header Summary */}
      <div className="lumi-card px-6 py-4.5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-heading text-base font-bold lumi-heading">
            Quiz trắc nghiệm tương tác trực tiếp ({questions.length} câu)
          </h3>
          <p className="text-xs lumi-muted mt-0.5">
            Chọn đáp án để xem ngay giải thích chi tiết &amp; Mẹo ghi nhớ nhanh
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="font-mono-badge inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F4F0FF] border border-[#DDD4FA] text-[#6C55C7] text-xs font-bold">
            <Trophy className="h-4 w-4 text-[#6C55C7]" />
            Đúng: {correctCount}/{answeredCount} ({answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0}%)
          </div>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="lumi-btn lumi-card inline-flex items-center gap-1.5 px-3.5 font-heading text-xs font-semibold hover:border-[#6C55C7]"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#6C55C7]" />
              Làm lại
            </button>
          )}
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-5">
        {questions.map((q, qIdx) => {
          const picked = answers[q.id];
          const isAnswered = picked !== undefined;
          const isCorrect = picked === q.correctIndex;
          const isEnrichment = q.citation.toLowerCase().includes("mở rộng");

          return (
            <div key={q.id} className="lumi-card p-6 sm:p-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-badge text-xs font-bold text-[#6C55C7]">
                  CÂU {String(qIdx + 1).padStart(2, "0")}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`font-heading text-xs font-semibold px-3 py-0.5 rounded-full ${
                      BLOOM_STYLE[q.bloomLevel] || BLOOM_STYLE["Nhận biết"]
                    }`}
                  >
                    {q.bloomLevel}
                  </span>
                  <span
                    className={`text-xs font-semibold px-3 py-0.5 rounded-full ${
                      isEnrichment ? "badge-enrichment" : "badge-source"
                    }`}
                  >
                    [{q.citation}]
                  </span>
                </div>
              </div>

              <p className="font-heading text-base sm:text-lg font-bold lumi-heading leading-snug">
                {q.question}
              </p>

              <div className="grid grid-cols-1 gap-2.5">
                {q.options.map((opt, oIdx) => {
                  const isSelected = picked === oIdx;
                  const isRightOption = oIdx === q.correctIndex;

                  let btnStyle =
                    "lumi-card hover:border-[#6C55C7] hover:-translate-y-0.5";

                  if (isAnswered) {
                    if (isRightOption) {
                      btnStyle =
                        "rounded-xl border-2 border-[#299B72] bg-[#EAF7F2] text-[#1A5E45] font-semibold";
                    } else if (isSelected && !isRightOption) {
                      btnStyle =
                        "rounded-xl border-2 border-[#DC4C64] bg-[#FDF0F2] text-[#8E2034]";
                    } else {
                      btnStyle =
                        "rounded-xl border border-slate-200/50 opacity-55";
                    }
                  }

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handlePick(q.id, oIdx)}
                      className={`w-full text-left px-5 py-3.5 flex items-center justify-between gap-3 text-sm transition-all ${btnStyle}`}
                    >
                      <span>
                        <strong className="font-mono-badge mr-2.5 text-[#6C55C7]">
                          {String.fromCharCode(65 + oIdx)}.
                        </strong>
                        {opt}
                      </span>
                      {isAnswered && isRightOption && (
                        <CheckCircle2 className="h-5 w-5 text-[#299B72] shrink-0" />
                      )}
                      {isAnswered && isSelected && !isRightOption && (
                        <XCircle className="h-5 w-5 text-[#DC4C64] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Instant Explanation + Light-Yellow Memory Tip Box */}
              {isAnswered && (
                <div className="space-y-3 pt-1.5 lumi-subtab-panel">
                  <div
                    className={`rounded-xl p-4 sm:p-5 text-sm border ${
                      isCorrect
                        ? "bg-[#EAF7F2] border-[#B8E6D4] text-[#1A5E45]"
                        : "bg-[#FDF0F2] border-[#F6C5CE] text-[#8E2034]"
                    }`}
                  >
                    <p className="leading-relaxed">
                      <strong className="font-heading">
                        {isCorrect ? "Chính xác! " : "Chưa đúng! "}Giải thích:{" "}
                      </strong>
                      {q.explanation}
                    </p>
                  </div>

                  {/* Hộp nổi bật màu vàng nhạt: 💡 Mẹo ghi nhớ nhanh (Memory Tip) */}
                  <div className="rounded-xl p-4 sm:p-5 bg-[#FDF6EC] border border-[#F5DAB1] text-[#7D4F12] text-sm flex items-start gap-2.5 shadow-2xs">
                    <Lightbulb className="h-4 w-4 text-[#E6A23C] shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-heading">
                        💡 Mẹo ghi nhớ nhanh (Memory Tip):{" "}
                      </strong>
                      <span>{q.memoryTip.replace(/^Mẹo nhớ:\s*/i, "")}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {answeredCount === questions.length && (
        <div className="lumi-card p-4 text-center font-heading text-sm font-bold text-[#299B72]">
          Hoàn thành bài Quiz! Điểm của bạn: {scorePercent}% ({correctCount}/{questions.length} câu đúng)
        </div>
      )}
    </div>
  );
}

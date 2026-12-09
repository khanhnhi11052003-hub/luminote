"use client";

import React from "react";
import {
  AlertTriangle,
  BarChart3,
  Brain,
  CheckCircle2,
  RotateCcw,
  TrendingUp,
} from "lucide-react";
import { StudyNotebook, StudySessionRecord } from "@/types/luminote";
import { isCardDue } from "@/lib/fsrs";
import { Button } from "@/components/ui/Button";

interface LearningAnalyticsPanelProps {
  notebooks: StudyNotebook[];
  sessions: StudySessionRecord[];
  onPracticeNotebook: (
    notebookId: string,
    target: "flashcards" | "quizzes"
  ) => void;
}

export function LearningAnalyticsPanel({
  notebooks,
  sessions,
  onPracticeNotebook,
}: LearningAnalyticsPanelProps) {
  const allCards = notebooks.flatMap((nb) =>
    nb.flashcards.map((c) => ({ ...c, notebookId: nb.id, notebookTitle: nb.title }))
  );
  const dueCards = allCards.filter((c) => isCardDue(c.fsrs));
  const strongCards = allCards.filter((c) => c.fsrs.stability >= 4);

  const wrongQuestions = notebooks.flatMap((nb) => {
    const wrongIds = new Set(nb.wrongQuestionIds || []);
    return nb.quiz
      .filter((q) => wrongIds.has(q.id))
      .map((q) => ({ ...q, notebookId: nb.id, notebookTitle: nb.title }));
  });

  const weakNotebooks = notebooks.filter(
    (nb) =>
      (nb.wrongQuestionIds && nb.wrongQuestionIds.length > 0) ||
      (nb.stats.quizBestScore !== undefined && nb.stats.quizBestScore < 75) ||
      nb.flashcards.some((c) => c.fsrs.lapses > 0)
  );

  // Build 7-day trajectory points
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86400000);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("vi-VN", { weekday: "short" });
    const dayXp = sessions
      .filter((s) => s.completedAt.slice(0, 10) === key)
      .reduce((sum, s) => sum + s.xpEarned, 0);
    return { label, xp: dayXp };
  });
  const maxXp = Math.max(200, ...last7Days.map((d) => d.xp));

  return (
    <div className="space-y-6">
      {/* Top Analytics Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="lumi-card p-5 space-y-2">
          <span className="text-xs font-heading font-semibold text-[#6E6A89]">
            Tỷ lệ ghi nhớ dài hạn
          </span>
          <div className="font-mono-badge text-2xl font-extrabold text-[#299B72]">
            {allCards.length > 0
              ? `${Math.round(
                  ((allCards.length - dueCards.length * 0.35) / allCards.length) *
                    100
                )}%`
              : "100%"}
          </div>
          <p className="text-xs text-[#7C7896]">
            {strongCards.length}/{allCards.length} thẻ đạt độ bền FSRS ≥ 4 ngày
          </p>
        </div>

        <div className="lumi-card p-5 space-y-2">
          <span className="text-xs font-heading font-semibold text-[#6E6A89]">
            Thẻ đến hạn ôn hôm nay
          </span>
          <div className="font-mono-badge text-2xl font-extrabold text-[#6C55C7]">
            {dueCards.length} thẻ
          </div>
          <p className="text-xs text-[#7C7896]">
            Tự động xếp lịch theo đường cong quên lãng
          </p>
        </div>

        <div className="lumi-card p-5 space-y-2">
          <span className="text-xs font-heading font-semibold text-[#6E6A89]">
            Câu hỏi từng làm sai
          </span>
          <div className="font-mono-badge text-2xl font-extrabold text-[#E6A23C]">
            {wrongQuestions.length} câu
          </div>
          <p className="text-xs text-[#7C7896]">
            Lưu tự động để ôn lại trước ngày thi
          </p>
        </div>

        <div className="lumi-card p-5 space-y-2">
          <span className="text-xs font-heading font-semibold text-[#6E6A89]">
            Tổng thời gian học tích lũy
          </span>
          <div className="font-mono-badge text-2xl font-extrabold text-[#25233A]">
            {sessions.reduce((s, x) => s + x.durationMinutes, 0)} phút
          </div>
          <p className="text-xs text-[#7C7896]">
            Qua {sessions.length} buổi học đã hoàn thành
          </p>
        </div>
      </div>

      {/* Memory Heatmap + Student Growth Trajectory (Image 5 #3 Learning Analytics) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Memory Heat Map */}
        <div className="lg:col-span-6 lumi-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-heading text-base font-bold text-[#25233A] flex items-center gap-2">
                <Brain className="h-4 w-4 text-[#6C55C7]" />
                Bản đồ nhiệt mức độ ghi nhớ (Memory Heat Map)
              </h3>
              <p className="text-xs text-[#6E6A89] mt-0.5">
                Màu càng đậm thể hiện độ bền trí nhớ FSRS càng vững
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {notebooks.map((nb) => (
              <div key={nb.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-heading font-semibold text-[#25233A] truncate max-w-[240px]">
                    {nb.title}
                  </span>
                  <span className="font-mono-badge text-[11px] text-[#7C7896]">
                    {nb.flashcards.length} thẻ
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {nb.flashcards.map((card, idx) => {
                    const stab = card.fsrs.stability;
                    const cellCls =
                      card.fsrs.lapses > 0
                        ? "bg-[#FDF6EC] border-[#F5DAB1] text-[#B8771D]"
                        : stab >= 6
                          ? "bg-[#6C55C7] border-[#6C55C7] text-white"
                          : stab >= 2
                            ? "bg-[#B8A8F0] border-[#A390E8] text-[#25233A]"
                            : "bg-[#F4F0FF] border-[#DDD4FA] text-[#6C55C7]";

                    return (
                      <div
                        key={card.id}
                        title={`${card.front} • Độ bền: ${stab > 0 ? `${stab} ngày` : "Thẻ mới"}`}
                        className={`h-8 min-w-[36px] px-2 rounded-lg border font-mono-badge text-[10px] font-bold flex items-center justify-center ${cellCls}`}
                      >
                        #{idx + 1}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-[#F1EFFA] flex flex-wrap items-center gap-4 text-[11px] text-[#6E6A89]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-[#F4F0FF] border border-[#DDD4FA]" />
              Mới học
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-[#B8A8F0]" />
              Đang nhớ (2–5 ngày)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-[#6C55C7]" />
              Ghi nhớ sâu (≥6 ngày)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-[#FDF6EC] border border-[#F5DAB1]" />
              Hay quên
            </span>
          </div>
        </div>

        {/* Growth Trajectory Chart */}
        <div className="lg:col-span-6 lumi-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-heading text-base font-bold text-[#25233A] flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[#299B72]" />
                Biểu đồ tiến bộ 7 ngày gần nhất
              </h3>
              <p className="text-xs text-[#6E6A89] mt-0.5">
                Điểm kinh nghiệm (XP) tích lũy từ các phiên ôn thẻ, làm Quiz và Pomodoro
              </p>
            </div>
            <BarChart3 className="h-4 w-4 text-[#6C55C7]" />
          </div>

          <div className="grid grid-cols-7 gap-2.5 items-end h-44 pt-4 px-1">
            {last7Days.map((d, idx) => {
              const heightPct = Math.max(12, Math.round((d.xp / maxXp) * 100));
              return (
                <div
                  key={idx}
                  className="flex flex-col items-center justify-end h-full gap-1.5"
                >
                  <span className="font-mono-badge text-[10px] font-semibold text-[#6E6A89]">
                    {d.xp}
                  </span>
                  <div
                    className="w-full max-w-[34px] rounded-t-xl bg-[#6C55C7] transition-all"
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className="font-heading text-xs font-bold text-[#25233A]">
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Wrong Questions & Knowledge Gaps to Improve */}
      <div className="lumi-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-heading text-base font-bold text-[#25233A] flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#E6A23C]" />
              Câu hỏi sai &amp; Kiến thức cần cải thiện
            </h3>
            <p className="text-xs text-[#6E6A89] mt-0.5">
              Hệ thống tự động gom các câu trắc nghiệm bạn chọn chưa đúng để ôn tập dứt điểm
            </p>
          </div>
        </div>

        {wrongQuestions.length === 0 && weakNotebooks.length === 0 ? (
          <div className="rounded-xl bg-[#EAF7F2] border border-[#B8E6D4] p-4 flex items-center gap-3 text-xs sm:text-sm text-[#1A5E45]">
            <CheckCircle2 className="h-5 w-5 text-[#299B72] shrink-0" />
            <span>
              Tuyệt vời! Hiện chưa phát hiện câu hỏi sai tồn đọng. Hãy làm thêm bài Quiz ở các môn mới để kiểm tra độ hiểu sâu nhé.
            </span>
          </div>
        ) : (
          <div className="space-y-3">
            {wrongQuestions.map((wq) => (
              <div
                key={wq.id}
                className="rounded-xl border border-[#F5DAB1] bg-[#FDF6EC]/70 p-4 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-badge text-[11px] font-bold text-[#B8771D]">
                    {wq.notebookTitle} • Mức {wq.bloomLevel}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onPracticeNotebook(wq.notebookId, "quizzes")}
                    leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                  >
                    Làm lại Quiz này
                  </Button>
                </div>
                <p className="font-heading text-sm font-bold text-[#25233A]">
                  {wq.question}
                </p>
                <p className="text-xs text-[#1A5E45] bg-[#EAF7F2] border border-[#B8E6D4] rounded-lg px-3 py-2">
                  <strong>Đáp án đúng:</strong> {wq.options[wq.correctIndex]} —{" "}
                  {wq.explanation}
                </p>
              </div>
            ))}

            {wrongQuestions.length === 0 &&
              weakNotebooks.map((nb) => (
                <div
                  key={nb.id}
                  className="rounded-xl border border-[#E6E2F2] bg-[#FAF9FE] p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-heading text-sm font-bold text-[#25233A]">
                      {nb.title}
                    </div>
                    <p className="text-xs text-[#6E6A89]">
                      Điểm Quiz tốt nhất: {nb.stats.quizBestScore ?? 0}% • Cần củng cố thêm thẻ nhớ
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onPracticeNotebook(nb.id, "flashcards")}
                  >
                    Ôn củng cố ngay
                  </Button>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}

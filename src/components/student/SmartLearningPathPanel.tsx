"use client";

import React, { useState } from "react";
import {
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Layers,
  Play,
  Target,
} from "lucide-react";
import { LearningPathConfig, StudyNotebook } from "@/types/luminote";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

interface SmartLearningPathPanelProps {
  notebooks: StudyNotebook[];
  activeNotebook: StudyNotebook;
  config: LearningPathConfig;
  onSaveConfig: (next: LearningPathConfig) => void;
  onJumpToPractice: (notebookId: string, mode: "flashcards" | "quizzes" | "lessons") => void;
}

export function SmartLearningPathPanel({
  notebooks,
  activeNotebook,
  config,
  onSaveConfig,
  onJumpToPractice,
}: SmartLearningPathPanelProps) {
  const { notify } = useToast();
  const [goalTitle, setGoalTitle] = useState(config.goalTitle);
  const [examDate, setExamDate] = useState(config.examDate);
  const [dailyMinutes, setDailyMinutes] = useState(config.dailyMinutes);
  const [targetScore, setTargetScore] = useState(config.targetScore);

  const daysRemaining = Math.max(
    1,
    Math.ceil(
      (new Date(examDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    ) || 14
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: LearningPathConfig = {
      ...config,
      goalTitle: goalTitle.trim() || "Hoàn thành mục tiêu ôn tập",
      examDate,
      dailyMinutes,
      targetScore,
    };
    onSaveConfig(updated);
    notify({
      type: "success",
      title: "Đã cập nhật Lộ trình học thông minh",
      description: `Lộ trình đã được tối ưu cho ${daysRemaining} ngày tới (${dailyMinutes} phút/ngày).`,
    });
  };

  const toggleStage = (stageId: string) => {
    const exists = config.completedStageIds.includes(stageId);
    const nextIds = exists
      ? config.completedStageIds.filter((id) => id !== stageId)
      : [...config.completedStageIds, stageId];
    onSaveConfig({ ...config, completedStageIds: nextIds });
  };

  return (
    <div className="space-y-6">
      {/* Top Goal Configuration Card */}
      <form onSubmit={handleSave} className="lumi-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-[#F4F0FF] text-[#6C55C7] border border-[#DDD4FA] flex items-center justify-center">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-heading text-lg font-extrabold text-[#25233A]">
                Smart Learning Path — Lộ trình học cá nhân hóa
              </h2>
              <p className="text-xs text-[#6E6A89]">
                Tự động phân bổ giai đoạn ôn tập dựa trên mục tiêu điểm số, quỹ thời gian và mức độ hiểu bài hiện tại
              </p>
            </div>
          </div>
          <span className="font-mono-badge text-xs font-bold px-3 py-1 rounded-full bg-[#EAF7F2] text-[#1F7A58]">
            Còn {daysRemaining} ngày tới kỳ kiểm tra
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block font-heading text-xs font-semibold text-[#25233A] mb-1">
              Mục tiêu học tập
            </label>
            <input
              type="text"
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              className="w-full rounded-xl border border-[#E6E2F2] px-3 py-2 text-sm focus:border-[#6C55C7] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-heading text-xs font-semibold text-[#25233A] mb-1">
              Ngày thi / Hạn mục tiêu
            </label>
            <input
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              className="w-full rounded-xl border border-[#E6E2F2] px-3 py-2 text-sm focus:border-[#6C55C7] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-heading text-xs font-semibold text-[#25233A] mb-1">
              Quỹ thời gian mỗi ngày
            </label>
            <select
              value={dailyMinutes}
              onChange={(e) => setDailyMinutes(Number(e.target.value))}
              className="w-full rounded-xl border border-[#E6E2F2] px-3 py-2 text-sm focus:border-[#6C55C7] focus:outline-none bg-white"
            >
              <option value={25}>25 phút / ngày (1 Pomodoro)</option>
              <option value={45}>45 phút / ngày (Tiêu chuẩn)</option>
              <option value={75}>75 phút / ngày (Tăng tốc)</option>
              <option value={120}>120 phút / ngày (Cao điểm ôn thi)</option>
            </select>
          </div>

          <div>
            <label className="block font-heading text-xs font-semibold text-[#25233A] mb-1">
              Mức hiểu bài mục tiêu ({targetScore}%)
            </label>
            <input
              type="range"
              min={60}
              max={100}
              step={5}
              value={targetScore}
              onChange={(e) => setTargetScore(Number(e.target.value))}
              className="w-full accent-[#6C55C7] mt-2"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" variant="primary" size="sm">
            Cập nhật lộ trình thông minh
          </Button>
        </div>
      </form>

      {/* Mastery by Subject / Document (Matches Image 5 #2 Smart Learning Path) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 lumi-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-base font-bold text-[#25233A]">
              Mức độ thành thạo theo môn &amp; tài liệu
            </h3>
            <span className="text-xs text-[#7C7896]">
              Mục tiêu: {config.targetScore}%
            </span>
          </div>

          <div className="space-y-3.5">
            {notebooks.map((nb) => {
              const mastery = Math.min(
                100,
                Math.max(
                  18,
                  Math.round(
                    (nb.stats.quizBestScore ?? 35) * 0.65 +
                      Math.min(35, nb.stats.cardsReviewed * 4)
                  )
                )
              );
              const status =
                mastery >= config.targetScore
                  ? { label: "Thành thạo", cls: "bg-[#EAF7F2] text-[#1F7A58]", bar: "bg-[#299B72]" }
                  : mastery >= 55
                    ? { label: "Đang tiến bộ", cls: "bg-[#F4F0FF] text-[#6C55C7]", bar: "bg-[#6C55C7]" }
                    : { label: "Cần ưu tiên ôn", cls: "bg-[#FDF6EC] text-[#B8771D]", bar: "bg-[#E6A23C]" };

              return (
                <div
                  key={nb.id}
                  className="rounded-xl border border-[#E6E2F2] bg-[#FAF9FE] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-heading text-sm font-bold text-[#25233A] truncate">
                        {nb.title}
                      </div>
                      <div className="text-[11px] text-[#7C7896]">
                        {nb.outline.sections.length} chương mục •{" "}
                        {nb.flashcards.length} thẻ • {nb.quiz.length} quiz
                      </div>
                    </div>
                    <span
                      className={`font-mono-badge text-[11px] font-bold px-2.5 py-0.5 rounded-full ${status.cls}`}
                    >
                      {mastery}% • {status.label}
                    </span>
                  </div>

                  <div className="h-2 w-full rounded-full bg-[#EAE6F8] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${status.bar}`}
                      style={{ width: `${mastery}%` }}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                    <span className="text-xs text-[#585472]">
                      Khuyến nghị:{" "}
                      {mastery < 55
                        ? "Đọc lại Đề cương Cornell & ôn thẻ FSRS"
                        : mastery < config.targetScore
                          ? "Làm Quiz Bloom để lấp lỗ hổng vận dụng"
                          : "Duy trì ôn ngắt quãng 5 phút/ngày"}
                    </span>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => onJumpToPractice(nb.id, "flashcards")}
                        leftIcon={<Layers className="h-3.5 w-3.5" />}
                      >
                        Ôn thẻ
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => onJumpToPractice(nb.id, "quizzes")}
                        leftIcon={<Play className="h-3.5 w-3.5" />}
                      >
                        Luyện Quiz
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Actionable Step-by-Step Milestones for Active Notebook */}
        <div className="lg:col-span-5 lumi-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-base font-bold text-[#25233A]">
              Các chặng học cho tài liệu đang mở
            </h3>
            <Target className="h-4 w-4 text-[#6C55C7]" />
          </div>

          <p className="text-xs text-[#6E6A89]">
            Tài liệu: <strong className="text-[#25233A]">{activeNotebook.title}</strong>
          </p>

          <div className="space-y-2.5">
            {[
              {
                id: `${activeNotebook.id}_st1`,
                title: "Chặng 1: Nắm khung kiến thức cốt lõi",
                desc: `Đọc ${activeNotebook.outline.sections.length} mục Đề cương Cornell & đối chiếu trang gốc (${Math.round(dailyMinutes * 0.35)} phút)`,
                mode: "lessons" as const,
              },
              {
                id: `${activeNotebook.id}_st2`,
                title: "Chặng 2: Khắc sâu trí nhớ chủ động",
                desc: `Lật và đánh giá FSRS toàn bộ ${activeNotebook.flashcards.length} thẻ ghi nhớ (${Math.round(dailyMinutes * 0.3)} phút)`,
                mode: "flashcards" as const,
              },
              {
                id: `${activeNotebook.id}_st3`,
                title: "Chặng 3: Kiểm tra vận dụng theo thang Bloom",
                desc: `Đạt tối thiểu ${config.targetScore}% ở bài Quiz ${activeNotebook.quiz.length} câu (${Math.round(dailyMinutes * 0.35)} phút)`,
                mode: "quizzes" as const,
              },
            ].map((stage) => {
              const done = config.completedStageIds.includes(stage.id);
              return (
                <div
                  key={stage.id}
                  className={`rounded-xl border p-4 space-y-2 transition ${
                    done
                      ? "border-[#B8E6D4] bg-[#EAF7F2]/65"
                      : "border-[#E6E2F2] bg-[#FAF9FE]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleStage(stage.id)}
                      className="flex items-start gap-2 text-left"
                    >
                      <CheckCircle2
                        className={`h-4 w-4 mt-0.5 shrink-0 ${
                          done ? "text-[#299B72]" : "text-[#C5C0DC]"
                        }`}
                      />
                      <div>
                        <div
                          className={`font-heading text-xs sm:text-sm font-bold ${
                            done
                              ? "line-through text-[#585472]"
                              : "text-[#25233A]"
                          }`}
                        >
                          {stage.title}
                        </div>
                        <p className="text-xs text-[#6E6A89] mt-0.5">
                          {stage.desc}
                        </p>
                      </div>
                    </button>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        onJumpToPractice(activeNotebook.id, stage.mode)
                      }
                      className="text-xs font-heading font-bold text-[#6C55C7] hover:underline"
                    >
                      Thực hiện ngay →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl bg-[#F4F0FF] border border-[#DDD4FA] p-3.5 text-xs text-[#3E2E85] flex items-center gap-2.5">
            <Calendar className="h-4 w-4 text-[#6C55C7] shrink-0" />
            <span>
              Duy trì <strong>{config.dailyMinutes} phút/ngày</strong> sẽ giúp bạn hoàn tất toàn bộ {notebooks.length} tài liệu trước hạn{" "}
              <strong>{config.examDate}</strong>.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import {
  CalendarClock,
  CheckCircle2,
  Circle,
  Flame,
  Target,
} from "lucide-react";
import { StudyNotebook } from "@/types/luminote";

interface CramModeProps {
  notebook: StudyNotebook;
}

interface DayPlan {
  day: number;
  label: string;
  focus: string;
  tasks: { id: string; text: string; minutes: number }[];
}

export function CramMode({ notebook }: CramModeProps) {
  const [daysLeft, setDaysLeft] = useState(5);
  const [hoursPerDay, setHoursPerDay] = useState(2);
  const [completed, setCompleted] = useState<Record<string, boolean>>({});

  const plan: DayPlan[] = useMemo(() => {
    const sections = notebook.outline.sections;
    const totalDays = Math.max(1, Math.min(14, daysLeft));
    const dailyMinutes = Math.round(hoursPerDay * 60);

    const days: DayPlan[] = [];
    for (let d = 1; d <= totalDays; d++) {
      const isLastDay = d === totalDays;
      const tasks: DayPlan["tasks"] = [];

      if (isLastDay) {
        tasks.push({
          id: `d${d}_cheatsheet`,
          text: `Đọc lại toàn bộ Cheat Sheet 1 trang của "${notebook.title}"`,
          minutes: Math.round(dailyMinutes * 0.3),
        });
        tasks.push({
          id: `d${d}_fsrs`,
          text: `Quét sạch ${notebook.flashcards.length} thẻ Flashcard FSRS đến hạn`,
          minutes: Math.round(dailyMinutes * 0.35),
        });
        tasks.push({
          id: `d${d}_quiz`,
          text: `Thi thử lại ${notebook.quiz.length} câu Quiz Bloom & tự giảng lại cho Lumi`,
          minutes: Math.round(dailyMinutes * 0.35),
        });
        days.push({
          day: d,
          label: `Ngày ${d} • Tổng duyệt trước giờ thi`,
          focus: "Củng cố trí nhớ dài hạn & Chống nhầm lẫn",
          tasks,
        });
      } else {
        const secIdx = (d - 1) % Math.max(1, sections.length);
        const sec = sections[secIdx];
        tasks.push({
          id: `d${d}_read`,
          text: sec
            ? `Nắm vững: ${sec.heading} [${sec.citation}]`
            : `Đọc kỹ tóm tắt tổng quan "${notebook.title}"`,
          minutes: Math.round(dailyMinutes * 0.45),
        });
        tasks.push({
          id: `d${d}_feynman`,
          text: `Giảng lại "${sec?.cue || "ý chính bài học"}" bằng lời của bạn với Gia sư Lumi`,
          minutes: Math.round(dailyMinutes * 0.3),
        });
        tasks.push({
          id: `d${d}_cards`,
          text: "Ôn tối thiểu 3 thẻ Flashcard FSRS và lướt nhanh LumiShorts",
          minutes: Math.round(dailyMinutes * 0.25),
        });
        days.push({
          day: d,
          label: `Ngày ${d}`,
          focus: sec ? sec.heading : "Xây dựng nền tảng",
          tasks,
        });
      }
    }
    return days;
  }, [notebook, daysLeft, hoursPerDay]);

  const totalTasks = plan.reduce((acc, d) => acc + d.tasks.length, 0);
  const doneCount = Object.values(completed).filter(Boolean).length;
  const progress = totalTasks > 0 ? Math.round((doneCount / totalTasks) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Configuration Card */}
      <div className="lumi-card p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-amber-500/15 text-[#D97706] flex items-center justify-center">
              <CalendarClock className="h-5 w-5 text-[#F59E0B]" />
            </div>
            <div>
              <h3 className="font-heading text-base font-bold lumi-heading">
                Cram Mode — Lộ trình ôn thi ngược thông minh
              </h3>
              <p className="text-xs lumi-muted">
                Đếm ngược ngày thi và chia nhỏ giáo trình theo đúng quỹ thời gian rảnh mỗi ngày
              </p>
            </div>
          </div>

          <div className="font-mono-badge inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-teal-500/12 text-[#0D9488] text-xs font-bold">
            <Target className="h-4 w-4" />
            Hoàn thành: {doneCount}/{totalTasks} ({progress}%)
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <label
            className="block rounded-xl border p-3.5"
            style={{
              backgroundColor: "var(--lumi-card-muted)",
              borderColor: "var(--lumi-border)",
            }}
          >
            <span className="font-heading text-xs font-bold lumi-heading">
              Đếm ngược tới ngày thi
            </span>
            <div className="mt-2.5 flex items-center gap-3">
              <input
                type="range"
                min={1}
                max={14}
                value={daysLeft}
                onChange={(e) => setDaysLeft(Number(e.target.value))}
                className="flex-1 accent-[#0D9488]"
              />
              <span className="font-mono-badge text-sm font-bold text-[#0D9488] min-w-[68px] text-right">
                {daysLeft} ngày
              </span>
            </div>
          </label>

          <label
            className="block rounded-xl border p-3.5"
            style={{
              backgroundColor: "var(--lumi-card-muted)",
              borderColor: "var(--lumi-border)",
            }}
          >
            <span className="font-heading text-xs font-bold lumi-heading">
              Quỹ thời gian học mỗi ngày
            </span>
            <div className="mt-2.5 flex items-center gap-3">
              <input
                type="range"
                min={0.5}
                max={6}
                step={0.5}
                value={hoursPerDay}
                onChange={(e) => setHoursPerDay(Number(e.target.value))}
                className="flex-1 accent-[#0D9488]"
              />
              <span className="font-mono-badge text-sm font-bold text-[#0D9488] min-w-[68px] text-right">
                {hoursPerDay} giờ
              </span>
            </div>
          </label>
        </div>
      </div>

      {/* Day-by-Day Checklist */}
      <div className="space-y-4">
        {plan.map((day) => (
          <div key={day.day} className="lumi-card p-6 sm:p-7 space-y-3.5">
            <div
              className="flex flex-wrap items-center justify-between gap-2 border-b pb-2.5"
              style={{ borderColor: "var(--lumi-border)" }}
            >
              <span className="inline-flex items-center gap-2 font-heading text-sm sm:text-base font-bold lumi-heading">
                <Flame className="h-4 w-4 text-[#F59E0B] fill-[#F59E0B]" />
                {day.label}
              </span>
              <span className="text-xs font-semibold text-[#0D9488]">
                Trọng tâm: {day.focus}
              </span>
            </div>

            <div className="space-y-2">
              {day.tasks.map((task) => {
                const isDone = Boolean(completed[task.id]);
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() =>
                      setCompleted((prev) => ({
                        ...prev,
                        [task.id]: !prev[task.id],
                      }))
                    }
                    className={`w-full text-left flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl border text-xs sm:text-sm transition-all hover:-translate-y-0.5 ${
                      isDone
                        ? "badge-enrichment line-through opacity-75"
                        : "lumi-surface-muted hover:border-[#0D9488]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      {isDone ? (
                        <CheckCircle2 className="h-4 w-4 text-[#047857] shrink-0" />
                      ) : (
                        <Circle className="h-4 w-4 text-[#0D9488] shrink-0" />
                      )}
                      <span>{task.text}</span>
                    </span>
                    <span className="font-mono-badge shrink-0 text-[11px] font-semibold lumi-muted">
                      {task.minutes}m
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

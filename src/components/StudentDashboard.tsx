"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BookOpen,
  Calendar,
  CheckSquare,
  Clock,
  Compass,
  FileText,
  Flame,
  Layers,
  LayoutDashboard,
  MessageSquare,
  Mic,
  Pause,
  Play,
  Plus,
  Presentation,
  Radio,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Timer,
  Trash2,
  Upload,
  Users,
  Zap,
} from "lucide-react";
import {
  ChatMessage,
  Flashcard,
  LearningPathConfig,
  ParentSharingPermissions,
  StudyGroupRoom,
  StudyNotebook,
  StudySessionRecord,
} from "@/types/luminote";
import { isCardDue } from "@/lib/fsrs";
import { OutlineView } from "@/components/OutlineView";
import { FlashcardStudio } from "@/components/FlashcardStudio";
import { QuizStudio } from "@/components/QuizStudio";
import { CramMode } from "@/components/CramMode";
import { ShortsPodcastTab } from "@/components/ShortsPodcastTab";
import { VoiceFeynmanTab } from "@/components/VoiceFeynmanTab";
import { SlideStudio } from "@/components/SlideStudio";
import { LumiTutorPanel } from "@/components/student/LumiTutorPanel";
import { SmartLearningPathPanel } from "@/components/student/SmartLearningPathPanel";
import { LearningAnalyticsPanel } from "@/components/student/LearningAnalyticsPanel";
import { StudySpacePanel } from "@/components/student/StudySpacePanel";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/FeedbackStates";
import { useToast } from "@/components/ui/Toast";

export type StudentNavSection =
  | "overview"
  | "notes"
  | "flashcards"
  | "tutor"
  | "quizzes"
  | "learning_path"
  | "analytics"
  | "study_space"
  | "podcast"
  | "slides"
  | "feynman"
  | "pomodoro"
  | "profile";

interface StudentDashboardProps {
  activeSection?: StudentNavSection;
  onSectionChange?: (sec: StudentNavSection) => void;
  searchQuery?: string;
  notebooks: StudyNotebook[];
  activeNotebook: StudyNotebook;
  onSelectNotebook: (id: string) => void;
  onUpdateNotebook?: (
    id: string,
    updater: (nb: StudyNotebook) => StudyNotebook
  ) => void;
  onDeleteNotebook: (id: string) => void;
  onOpenUpload: () => void;
  onRateCard: (cardId: string, updatedCard: Flashcard) => void;
  onCompleteQuiz: (scorePercent: number, wrongQuestionIds?: string[]) => void;
  onUpdateChat: (history: ChatMessage[]) => void;
  customApiKey: string;
  sessions?: StudySessionRecord[];
  onRecordPomodoro?: (minutes: number) => void;
  onRecordTutorSession?: () => void;
  learningPath?: LearningPathConfig;
  onSaveLearningPath?: (cfg: LearningPathConfig) => void;
  studyRooms?: StudyGroupRoom[];
  onSaveStudyRooms?: (rooms: StudyGroupRoom[]) => void;
  parentPerms?: ParentSharingPermissions;
  onSaveParentPerms?: (perms: ParentSharingPermissions) => void;
}

export function StudentDashboard({
  activeSection,
  onSectionChange,
  searchQuery = "",
  notebooks,
  activeNotebook,
  onSelectNotebook,
  onUpdateNotebook,
  onDeleteNotebook,
  onOpenUpload,
  onRateCard,
  onCompleteQuiz,
  onUpdateChat,
  customApiKey,
  sessions = [],
  onRecordPomodoro,
  onRecordTutorSession,
  learningPath,
  onSaveLearningPath,
  studyRooms = [],
  onSaveStudyRooms,
  parentPerms,
  onSaveParentPerms,
}: StudentDashboardProps) {
  const { notify } = useToast();
  const [internalSec, setInternalSec] = useState<StudentNavSection>("overview");
  const section = activeSection ?? internalSec;
  const setSection = (s: StudentNavSection) => {
    setInternalSec(s);
    onSectionChange?.(s);
  };

  const [showCram, setShowCram] = useState(false);
  const [tutorSeedPrompt, setTutorSeedPrompt] = useState<string | null>(null);
  const [pomoSeconds, setPomoSeconds] = useState(25 * 60);
  const [pomoRunning, setPomoRunning] = useState(false);

  React.useEffect(() => {
    if (!pomoRunning) return;
    const timer = setInterval(() => {
      setPomoSeconds((s) => {
        if (s <= 1) {
          setPomoRunning(false);
          onRecordPomodoro?.(25);
          notify({
            type: "success",
            title: "Hoàn thành phiên tập trung 25 phút!",
            description: "+120 XP đã được cộng vào tiến độ học tập hôm nay.",
          });
          return 25 * 60;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [pomoRunning, onRecordPomodoro, notify]);

  const filteredNotebooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return notebooks;
    return notebooks.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.sourceName.toLowerCase().includes(q)
    );
  }, [notebooks, searchQuery]);

  // Real Aggregated Metrics
  const allDueCards = useMemo(
    () =>
      notebooks.flatMap((nb) =>
        nb.flashcards
          .filter((c) => isCardDue(c.fsrs))
          .map((c) => ({ ...c, notebookId: nb.id, notebookTitle: nb.title }))
      ),
    [notebooks]
  );

  const totalDecks = notebooks.filter((n) => n.flashcards.length > 0).length;
  const totalSessionsCompleted = sessions.length;
  const totalXp = useMemo(
    () =>
      1150 +
      sessions.reduce((sum, s) => sum + s.xpEarned, 0) +
      notebooks.reduce((sum, n) => sum + n.stats.cardsReviewed * 15, 0),
    [sessions, notebooks]
  );
  const currentLevel = Math.max(1, Math.floor(totalXp / 150));
  const levelProgressPct = Math.round(((totalXp % 150) / 150) * 100);

  const weakTopics = useMemo(
    () =>
      notebooks.flatMap((nb) => {
        const wrongSet = new Set(nb.wrongQuestionIds || []);
        const wrongItems = nb.quiz
          .filter((q) => wrongSet.has(q.id))
          .map((q) => ({
            id: q.id,
            notebookId: nb.id,
            title: q.question,
            sub: `${nb.title} • Mức ${q.bloomLevel}`,
          }));
        return wrongItems;
      }),
    [notebooks]
  );

  // Weekly XP Bars (Mon..Sun)
  const weeklyBars = useMemo(() => {
    const days = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
    const buckets = [0, 0, 0, 0, 0, 0, 0];
    const cutoff = Date.now() - 7 * 86400000;
    for (const s of sessions) {
      const ts = new Date(s.completedAt).getTime();
      if (ts >= cutoff) {
        const d = new Date(s.completedAt).getDay();
        buckets[d === 0 ? 6 : d - 1] += s.xpEarned;
      }
    }
    return days.map((d, i) => ({ label: d, xp: buckets[i] }));
  }, [sessions]);
  const maxWeekXp = Math.max(250, ...weeklyBars.map((b) => b.xp));

  return (
    <div className="space-y-6">
      {/* Active Document Selector Bar when inside Study Studios */}
      {section !== "overview" &&
        section !== "analytics" &&
        section !== "study_space" &&
        section !== "profile" && (
          <div className="lumi-card px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="font-mono-badge text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#F4F0FF] text-[#6C55C7] shrink-0">
                Đang học
              </span>
              <select
                value={activeNotebook.id}
                onChange={(e) => onSelectNotebook(e.target.value)}
                className="rounded-xl border border-[#E6E2F2] bg-[#FAF9FE] px-3 py-1.5 font-heading text-xs sm:text-sm font-bold text-[#25233A] focus:border-[#6C55C7] focus:outline-none max-w-xs sm:max-w-md truncate"
              >
                {notebooks.map((nb) => (
                  <option key={nb.id} value={nb.id}>
                    {nb.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSection("tutor")}
                leftIcon={<MessageSquare className="h-3.5 w-3.5" />}
              >
                Hỏi Lumi AI Tutor
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={onOpenUpload}
                leftIcon={<Plus className="h-3.5 w-3.5" />}
              >
                Tải tài liệu mới
              </Button>
            </div>
          </div>
        )}

      <div key={section} className="lumi-tab-panel space-y-6">
        {/* =================================================================
            1. STUDYGENIUS-INSPIRED STUDENT OVERVIEW DASHBOARD (IMAGE 1)
           ================================================================= */}
        {section === "overview" && (
          <div className="space-y-6">
            {/* Greeting Header */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#25233A]">
                  Chào ngày mới, Khánh Nhi 👋
                </h1>
                <p className="text-sm text-[#6E6A89] mt-1">
                  Hãy biến hôm nay thành một ngày học tập chủ động và hiệu quả.
                </p>
              </div>

              <Button
                variant="primary"
                size="md"
                onClick={onOpenUpload}
                leftIcon={<Upload className="h-4 w-4" />}
              >
                Tải tài liệu mới (8 bước)
              </Button>
            </div>

            {/* Level & XP Progress Strip (Matches StudyGenius Top Level Bar) */}
            <div className="lumi-card px-5 py-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 flex-1 min-w-[240px]">
                <div className="h-10 w-10 rounded-full bg-[#F4F0FF] border border-[#DDD4FA] text-[#6C55C7] flex items-center justify-center shrink-0">
                  <Star className="h-5 w-5 fill-[#6C55C7]/20" />
                </div>
                <div className="flex-1 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-heading font-extrabold text-[#25233A]">
                      Cấp độ {currentLevel}
                    </span>
                    <span className="font-mono-badge text-[#7C7896]">
                      {totalXp % 150} / 150 XP tới cấp tiếp theo
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#F1EFFA] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#6C55C7] transition-all"
                      style={{ width: `${Math.max(12, levelProgressPct)}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FDF6EC] border border-[#F5DAB1] font-mono-badge text-xs font-bold text-[#B8771D]">
                  <Flame className="h-3.5 w-3.5 text-[#E6A23C]" />
                  <span>{Math.max(1, Math.min(7, totalSessionsCompleted))} ngày</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4F0FF] border border-[#DDD4FA] font-mono-badge text-xs font-bold text-[#6C55C7]">
                  <Zap className="h-3.5 w-3.5" />
                  <span>{totalXp.toLocaleString("vi-VN")} XP</span>
                </span>
              </div>
            </div>

            {/* 4 Clean KPI Cards Row (Tasks Due, Decks, Subjects/Docs, Completed Sessions) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div
                onClick={() => setSection("flashcards")}
                className="lumi-card-interactive p-5 space-y-3 cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-xl bg-[#F4F0FF] text-[#6C55C7] flex items-center justify-center">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <span className="font-heading text-xs font-semibold text-[#6E6A89]">
                    Lịch ôn hôm nay
                  </span>
                </div>
                <div>
                  <div className="font-mono-badge text-2xl font-extrabold text-[#25233A]">
                    {allDueCards.length}
                  </div>
                  <div className="text-xs text-[#7C7896] mt-0.5">
                    Thẻ FSRS đang chờ ôn
                  </div>
                </div>
              </div>

              <div
                onClick={() => setSection("flashcards")}
                className="lumi-card-interactive p-5 space-y-3 cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-xl bg-[#FDF6EC] text-[#E6A23C] flex items-center justify-center">
                    <Layers className="h-4 w-4" />
                  </div>
                  <span className="font-heading text-xs font-semibold text-[#6E6A89]">
                    Bộ thẻ ghi nhớ
                  </span>
                </div>
                <div>
                  <div className="font-mono-badge text-2xl font-extrabold text-[#25233A]">
                    {totalDecks}
                  </div>
                  <div className="text-xs text-[#7C7896] mt-0.5">
                    Bộ thẻ đã biên soạn
                  </div>
                </div>
              </div>

              <div
                onClick={() => setSection("notes")}
                className="lumi-card-interactive p-5 space-y-3 cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-xl bg-[#EAF7F2] text-[#299B72] flex items-center justify-center">
                    <FileText className="h-4 w-4" />
                  </div>
                  <span className="font-heading text-xs font-semibold text-[#6E6A89]">
                    Tổng số tài liệu
                  </span>
                </div>
                <div>
                  <div className="font-mono-badge text-2xl font-extrabold text-[#25233A]">
                    {notebooks.length}
                  </div>
                  <div className="text-xs text-[#7C7896] mt-0.5">
                    Môn học &amp; giáo trình cá nhân
                  </div>
                </div>
              </div>

              <div
                onClick={() => setSection("analytics")}
                className="lumi-card-interactive p-5 space-y-3 cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-xl bg-[#F4F0FF] text-[#6C55C7] flex items-center justify-center">
                    <CheckSquare className="h-4 w-4" />
                  </div>
                  <span className="font-heading text-xs font-semibold text-[#6E6A89]">
                    Buổi học hoàn thành
                  </span>
                </div>
                <div>
                  <div className="font-mono-badge text-2xl font-extrabold text-[#25233A]">
                    {totalSessionsCompleted}
                  </div>
                  <div className="text-xs text-[#7C7896] mt-0.5">
                    Phiên học đã lưu lịch sử
                  </div>
                </div>
              </div>
            </div>

            {/* 4 Quick-Action Tiles Row (Matches StudyGenius: New Note, Study Cards, Focus Timer, Plan Week) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              {[
                {
                  label: "Tải tài liệu mới",
                  icon: <FileText className="h-4 w-4 text-[#6C55C7]" />,
                  onClick: onOpenUpload,
                },
                {
                  label: "Ôn thẻ Flashcard",
                  icon: <Layers className="h-4 w-4 text-[#E6A23C]" />,
                  onClick: () => setSection("flashcards"),
                },
                {
                  label: "Đồng hồ Tập trung",
                  icon: <Timer className="h-4 w-4 text-[#299B72]" />,
                  onClick: () => setSection("pomodoro"),
                },
                {
                  label: "Lập lộ trình tuần",
                  icon: <Compass className="h-4 w-4 text-[#6C55C7]" />,
                  onClick: () => setSection("learning_path"),
                },
              ].map((tile, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={tile.onClick}
                  className="lumi-card-interactive py-4 px-4 flex flex-col items-center justify-center gap-2 text-center"
                >
                  <div className="h-9 w-9 rounded-xl bg-[#FAF9FE] border border-[#E6E2F2] flex items-center justify-center">
                    {tile.icon}
                  </div>
                  <span className="font-heading text-xs sm:text-sm font-bold text-[#25233A]">
                    {tile.label}
                  </span>
                </button>
              ))}
            </div>

            {/* Middle 2-Column Row: Weekly Goals + Weekly XP Chart (Matches StudyGenius Bottom Row) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Weekly Goals */}
              <div className="lg:col-span-6 lumi-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-base font-bold text-[#25233A] flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#6C55C7]" />
                    Mục tiêu học tập tuần này
                  </h3>
                  <span className="font-mono-badge text-xs font-bold text-[#6C55C7]">
                    +50 XP thưởng
                  </span>
                </div>

                <div className="space-y-4">
                  {[
                    {
                      label: "Số buổi học hoàn thành",
                      current: totalSessionsCompleted,
                      target: 10,
                      color: "bg-[#299B72]",
                    },
                    {
                      label: "Điểm kinh nghiệm (XP) tích lũy",
                      current: totalXp,
                      target: 2000,
                      color: "bg-[#6C55C7]",
                    },
                    {
                      label: "Lượt ôn thẻ FSRS chủ động",
                      current: notebooks.reduce(
                        (s, n) => s + n.stats.cardsReviewed,
                        0
                      ),
                      target: 25,
                      color: "bg-[#E6A23C]",
                    },
                  ].map((g, idx) => {
                    const pct = Math.min(
                      100,
                      Math.round((g.current / g.target) * 100)
                    );
                    return (
                      <div key={idx} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-heading font-semibold text-[#25233A]">
                            {g.label}
                          </span>
                          <span className="font-mono-badge font-bold text-[#585472]">
                            {g.current} / {g.target}
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-[#F1EFFA] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${g.color}`}
                            style={{ width: `${Math.max(8, pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Weekly XP Bar Chart */}
              <div className="lg:col-span-6 lumi-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-base font-bold text-[#25233A] flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-[#299B72]" />
                    Biểu đồ XP &amp; Nhịp độ trong tuần
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSection("analytics")}
                    className="text-xs font-heading font-bold text-[#6C55C7] hover:underline"
                  >
                    Phân tích sâu →
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-2.5 items-end h-36 pt-3">
                  {weeklyBars.map((b, idx) => {
                    const hPct = Math.max(
                      12,
                      Math.round((b.xp / maxWeekXp) * 100)
                    );
                    return (
                      <div
                        key={idx}
                        className="flex flex-col items-center justify-end h-full gap-1.5"
                      >
                        <span className="font-mono-badge text-[10px] text-[#7C7896]">
                          {b.xp}
                        </span>
                        <div
                          className={`w-full max-w-[30px] rounded-t-lg ${
                            b.xp >= 150 ? "bg-[#E6A23C]" : "bg-[#6C55C7]"
                          }`}
                          style={{ height: `${hPct}%` }}
                        />
                        <span className="font-heading text-xs font-bold text-[#25233A]">
                          {b.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Lower 3-Panel Row: Recent Subjects + Knowledge to Improve + Recent Activities */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Recent Subjects & Progress */}
              <div className="lg:col-span-5 lumi-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-base font-bold text-[#25233A]">
                    Các môn học gần đây
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSection("notes")}
                    className="text-xs font-heading font-bold text-[#6C55C7] hover:underline"
                  >
                    Tất cả ({notebooks.length})
                  </button>
                </div>

                <div className="space-y-2.5">
                  {filteredNotebooks.slice(0, 3).map((nb) => {
                    const pct = Math.min(
                      100,
                      Math.max(
                        20,
                        Math.round(
                          (nb.stats.quizBestScore ?? 30) * 0.65 +
                            nb.stats.cardsReviewed * 5
                        )
                      )
                    );
                    return (
                      <div
                        key={nb.id}
                        onClick={() => {
                          onSelectNotebook(nb.id);
                          setSection("notes");
                        }}
                        className="cursor-pointer rounded-xl border border-[#E6E2F2] bg-[#FAF9FE] hover:border-[#6C55C7] p-3.5 space-y-2 transition"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-heading text-xs sm:text-sm font-bold text-[#25233A] truncate">
                            {nb.title}
                          </span>
                          <span className="font-mono-badge text-xs font-bold text-[#6C55C7]">
                            {pct}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[#EAE6F8] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#6C55C7]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Knowledge to Improve + Today's Review */}
              <div className="lg:col-span-4 lumi-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-base font-bold text-[#25233A] flex items-center gap-1.5">
                    <AlertTriangle className="h-4 w-4 text-[#E6A23C]" />
                    Kiến thức cần cải thiện
                  </h3>
                </div>

                {weakTopics.length > 0 ? (
                  <div className="space-y-2.5">
                    {weakTopics.slice(0, 3).map((wt) => (
                      <div
                        key={wt.id}
                        className="rounded-xl border border-[#F5DAB1] bg-[#FDF6EC]/70 p-3 text-xs space-y-1"
                      >
                        <p className="font-heading font-bold text-[#25233A] line-clamp-2">
                          {wt.title}
                        </p>
                        <div className="flex items-center justify-between text-[#B8771D]">
                          <span className="truncate">{wt.sub}</span>
                          <button
                            type="button"
                            onClick={() => {
                              onSelectNotebook(wt.notebookId);
                              setSection("quizzes");
                            }}
                            className="font-bold underline shrink-0 ml-2"
                          >
                            Ôn lại
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <p className="text-xs text-[#6E6A89]">
                      Bạn chưa có câu Quiz sai tồn đọng. Dưới đây là các thẻ FSRS đến hạn ôn hôm nay:
                    </p>
                    {allDueCards.slice(0, 2).map((c) => (
                      <div
                        key={c.id}
                        onClick={() => {
                          onSelectNotebook(c.notebookId);
                          setSection("flashcards");
                        }}
                        className="cursor-pointer rounded-xl border border-[#E6E2F2] bg-[#FAF9FE] hover:border-[#6C55C7] p-3 text-xs space-y-1"
                      >
                        <div className="font-heading font-bold text-[#25233A] line-clamp-1">
                          {c.front}
                        </div>
                        <div className="text-[11px] text-[#6C55C7]">
                          {c.notebookTitle} • Bấm để ôn ngay
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Learning Activities */}
              <div className="lg:col-span-3 lumi-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-base font-bold text-[#25233A]">
                    Hoạt động gần nhất
                  </h3>
                  <Clock className="h-4 w-4 text-[#7C7896]" />
                </div>

                <div className="space-y-2.5">
                  {sessions.slice(0, 3).map((s) => (
                    <div
                      key={s.id}
                      className="rounded-xl border border-[#E6E2F2] bg-[#FAF9FE] p-3 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-badge text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F4F0FF] text-[#6C55C7] uppercase">
                          {s.type}
                        </span>
                        <span className="font-mono-badge text-[10px] text-[#299B72] font-bold">
                          +{s.xpEarned} XP
                        </span>
                      </div>
                      <p className="font-heading font-bold text-[#25233A] truncate">
                        {s.notebookTitle}
                      </p>
                      <p className="text-[11px] text-[#7C7896]">
                        {s.durationMinutes} phút học tập
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================
            2. DOCUMENTS, OUTLINE & MINDMAP (WITH INLINE EDIT & RATING)
           ================================================================= */}
        {section === "notes" && (
          <div className="space-y-6">
            {/* Personal Document Cards */}
            <div className="lumi-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading text-lg font-extrabold text-[#25233A]">
                    Tài liệu cá nhân &amp; Đề cương thông minh ({filteredNotebooks.length})
                  </h2>
                  <p className="text-xs text-[#6E6A89]">
                    Chọn tài liệu để xem Đề cương Cornell, Mindmap, chỉnh sửa nội dung AI hoặc đánh giá chất lượng
                  </p>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={onOpenUpload}
                  leftIcon={<Upload className="h-3.5 w-3.5" />}
                >
                  Tải tài liệu mới
                </Button>
              </div>

              {filteredNotebooks.length === 0 ? (
                <EmptyState
                  title="Không tìm thấy tài liệu phù hợp"
                  description="Thử từ khóa khác hoặc tải lên tài liệu PDF, Word, PowerPoint, Hình ảnh mới."
                  actionLabel="Tải tài liệu ngay"
                  onAction={onOpenUpload}
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {filteredNotebooks.map((nb) => {
                    const selected = nb.id === activeNotebook.id;
                    return (
                      <div
                        key={nb.id}
                        onClick={() => onSelectNotebook(nb.id)}
                        className={`cursor-pointer rounded-xl border p-4 flex flex-col justify-between gap-3 transition ${
                          selected
                            ? "border-[#6C55C7] bg-[#F4F0FF]/55 ring-1 ring-[#6C55C7]/30"
                            : "border-[#E6E2F2] bg-[#FAF9FE] hover:border-[#D2C9F0]"
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono-badge text-[10px] font-bold px-2 py-0.5 rounded bg-white border border-[#E6E2F2] text-[#6C55C7] uppercase">
                              {nb.sourceType}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteNotebook(nb.id);
                              }}
                              className="p-1 rounded text-[#7C7896] hover:text-[#C83750]"
                              title="Xóa tài liệu"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <h3 className="font-heading text-sm font-bold text-[#25233A] line-clamp-2">
                            {nb.title}
                          </h3>
                          <p className="text-[11px] text-[#7C7896] truncate">
                            {nb.sourceName}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-[#E6E2F2] flex items-center justify-between text-[11px] font-mono-badge text-[#585472]">
                          <span>
                            {nb.outline.sections.length} mục •{" "}
                            {nb.flashcards.length} thẻ
                          </span>
                          <span className="font-heading font-bold text-[#6C55C7] inline-flex items-center gap-0.5">
                            Đang mở <ArrowRight className="h-3 w-3" />
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <OutlineView
              notebook={activeNotebook}
              role="student"
              onUpdateNotebook={
                onUpdateNotebook
                  ? (updater) => onUpdateNotebook(activeNotebook.id, updater)
                  : undefined
              }
              onAskTutor={(snippet) => {
                setTutorSeedPrompt(snippet);
                setSection("tutor");
              }}
            />
          </div>
        )}

        {/* =================================================================
            3. FLASHCARDS FSRS
           ================================================================= */}
        {section === "flashcards" && (
          <FlashcardStudio
            key={activeNotebook.id}
            notebook={activeNotebook}
            onRateCard={onRateCard}
            onUpdateFlashcards={
              onUpdateNotebook
                ? (nextCards) =>
                    onUpdateNotebook(activeNotebook.id, (nb) => ({
                      ...nb,
                      flashcards: nextCards,
                    }))
                : undefined
            }
          />
        )}

        {/* =================================================================
            4. LUMI AI TUTOR (FEATURE #1 FROM IMAGE 5)
           ================================================================= */}
        {section === "tutor" && (
          <LumiTutorPanel
            notebook={activeNotebook}
            customApiKey={customApiKey}
            initialPrompt={tutorSeedPrompt}
            onClearInitialPrompt={() => setTutorSeedPrompt(null)}
            onUpdateChat={onUpdateChat}
            onRecordSession={onRecordTutorSession}
          />
        )}

        {/* =================================================================
            5. QUIZ & CRAM MODE
           ================================================================= */}
        {section === "quizzes" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-lg font-extrabold text-[#25233A]">
                  Luyện đề Quiz theo thang tư duy Bloom
                </h2>
                <p className="text-xs text-[#6E6A89]">
                  Các câu trả lời sai được tự động ghi nhận vào mục Phân tích học tập để bạn ôn lại
                </p>
              </div>
              <Button
                variant={showCram ? "primary" : "secondary"}
                size="sm"
                onClick={() => setShowCram((v) => !v)}
              >
                {showCram
                  ? "← Quay lại bài Quiz trắc nghiệm"
                  : "Chế độ ôn nhanh trước giờ thi (Cram Mode)"}
              </Button>
            </div>

            {showCram ? (
              <CramMode key={activeNotebook.id} notebook={activeNotebook} />
            ) : (
              <QuizStudio
                key={activeNotebook.id}
                notebook={activeNotebook}
                onCompleteQuiz={onCompleteQuiz}
              />
            )}
          </div>
        )}

        {/* =================================================================
            6. SMART LEARNING PATH (FEATURE #2 FROM IMAGE 5)
           ================================================================= */}
        {section === "learning_path" && learningPath && onSaveLearningPath && (
          <SmartLearningPathPanel
            notebooks={notebooks}
            activeNotebook={activeNotebook}
            config={learningPath}
            onSaveConfig={onSaveLearningPath}
            onJumpToPractice={(nbId, mode) => {
              onSelectNotebook(nbId);
              if (mode === "lessons") setSection("notes");
              else setSection(mode);
            }}
          />
        )}

        {/* =================================================================
            7. LEARNING ANALYTICS (FEATURE #3 FROM IMAGE 5)
           ================================================================= */}
        {section === "analytics" && (
          <LearningAnalyticsPanel
            notebooks={notebooks}
            sessions={sessions}
            onPracticeNotebook={(nbId, target) => {
              onSelectNotebook(nbId);
              setSection(target);
            }}
          />
        )}

        {/* =================================================================
            8. STUDY SPACE — COLLABORATIVE STUDY GROUPS (FEATURE #4)
           ================================================================= */}
        {section === "study_space" && onSaveStudyRooms && (
          <StudySpacePanel
            rooms={studyRooms}
            notebooks={notebooks}
            activeNotebook={activeNotebook}
            onSaveRooms={onSaveStudyRooms}
            onStartGroupQuiz={(nbId) => {
              if (nbId) onSelectNotebook(nbId);
              setSection("quizzes");
            }}
          />
        )}

        {/* =================================================================
            9. LUMISHORTS & 2-MC PODCAST
           ================================================================= */}
        {section === "podcast" && (
          <ShortsPodcastTab
            notebook={activeNotebook}
            customApiKey={customApiKey}
          />
        )}

        {/* =================================================================
            10. SLIDE STUDIO (.PPTX)
           ================================================================= */}
        {section === "slides" && <SlideStudio notebook={activeNotebook} />}

        {/* =================================================================
            11. VOICE FEYNMAN PRACTICE
           ================================================================= */}
        {section === "feynman" && (
          <VoiceFeynmanTab
            notebook={activeNotebook}
            customApiKey={customApiKey}
            onUpdateChat={onUpdateChat}
          />
        )}

        {/* =================================================================
            12. POMODORO FOCUS & TODAY'S REVIEW SCHEDULE
           ================================================================= */}
        {section === "pomodoro" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 lumi-card p-7 text-center space-y-5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4F0FF] text-[#6C55C7] font-mono-badge text-xs font-bold">
                <Timer className="h-3.5 w-3.5" />
                Phiên học sâu Pomodoro
              </span>
              <div className="font-mono-badge text-5xl font-extrabold text-[#25233A] py-4">
                {String(Math.floor(pomoSeconds / 60)).padStart(2, "0")}:
                {String(pomoSeconds % 60).padStart(2, "0")}
              </div>
              <p className="text-xs text-[#6E6A89]">
                Hoàn thành phiên 25 phút để ghi nhận 1 buổi học chính thức (+120 XP).
              </p>
              <div className="flex items-center justify-center gap-2.5">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => setPomoRunning((r) => !r)}
                  leftIcon={
                    pomoRunning ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )
                  }
                >
                  {pomoRunning ? "Tạm dừng" : "Bắt đầu tập trung"}
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => {
                    setPomoRunning(false);
                    setPomoSeconds(25 * 60);
                  }}
                  leftIcon={<RotateCcw className="h-4 w-4" />}
                >
                  Đặt lại
                </Button>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onRecordPomodoro?.(25);
                    notify({
                      type: "success",
                      title: "Đã lưu 1 buổi học 25 phút (+120 XP)",
                    });
                  }}
                  className="text-xs font-heading font-semibold text-[#6C55C7] hover:underline"
                >
                  + Ghi nhận nhanh 1 buổi tự học vừa hoàn thành
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 lumi-card p-6 space-y-4">
              <h3 className="font-heading text-base font-bold text-[#25233A]">
                Lịch ôn tập thông minh hôm nay ({allDueCards.length} thẻ đến hạn)
              </h3>
              {allDueCards.length === 0 ? (
                <p className="text-xs text-[#299B72] bg-[#EAF7F2] border border-[#B8E6D4] rounded-xl p-4">
                  Bạn đã hoàn thành toàn bộ thẻ FSRS đến hạn trong hôm nay!
                </p>
              ) : (
                <div className="space-y-2.5 max-h-80 overflow-y-auto">
                  {allDueCards.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-xl border border-[#E6E2F2] bg-[#FAF9FE] p-3.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-heading font-bold text-[#25233A] truncate">
                          {c.front}
                        </p>
                        <p className="text-[11px] text-[#7C7896]">
                          {c.notebookTitle}
                        </p>
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          onSelectNotebook(c.notebookId);
                          setSection("flashcards");
                        }}
                      >
                        Ôn thẻ
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* =================================================================
            13. STUDENT PROFILE & PARENT SHARING PRIVACY CONTROLS
           ================================================================= */}
        {section === "profile" && parentPerms && onSaveParentPerms && (
          <div className="lumi-card p-6 sm:p-8 space-y-6 max-w-3xl">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-xl bg-[#F4F0FF] text-[#6C55C7] border border-[#DDD4FA] flex items-center justify-center">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-heading text-lg font-extrabold text-[#25233A]">
                  Quyền riêng tư &amp; Chia sẻ dữ liệu cho Phụ huynh
                </h2>
                <p className="text-xs text-[#6E6A89]">
                  Phụ huynh chỉ xem được các hạng mục bạn bật cho phép dưới đây (kiểm soát trực tiếp ở Backend API, không bao giờ chia sẻ nội dung tài liệu cá nhân).
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {(
                [
                  {
                    key: "shareProgress",
                    title: "Chia sẻ tiến độ tổng quan & số chương mục đã học",
                    desc: "Cho phép phụ huynh xem tổng số môn học, số buổi hoàn thành và thẻ đã ôn.",
                  },
                  {
                    key: "shareStudyTime",
                    title: "Chia sẻ thống kê thời gian học theo tuần & tháng",
                    desc: "Hiển thị biểu đồ tổng số phút/giờ học tập trên Dashboard Phụ huynh.",
                  },
                  {
                    key: "shareQuizResults",
                    title: "Chia sẻ kết quả các bài kiểm tra (Quiz)",
                    desc: "Cho phép xem điểm cao nhất và môn học đang tiến bộ / cần củng cố.",
                  },
                  {
                    key: "shareGoals",
                    title: "Chia sẻ mức độ hoàn thành mục tiêu học tập",
                    desc: "Hiển thị phần trăm đạt mục tiêu tuần & tháng.",
                  },
                ] as {
                  key: keyof Pick<
                    ParentSharingPermissions,
                    | "shareProgress"
                    | "shareStudyTime"
                    | "shareQuizResults"
                    | "shareGoals"
                  >;
                  title: string;
                  desc: string;
                }[]
              ).map((item) => (
                <label
                  key={item.key}
                  className="flex items-start justify-between gap-4 rounded-xl border border-[#E6E2F2] bg-[#FAF9FE] p-4 cursor-pointer"
                >
                  <div>
                    <div className="font-heading text-sm font-bold text-[#25233A]">
                      {item.title}
                    </div>
                    <div className="text-xs text-[#6E6A89] mt-0.5">
                      {item.desc}
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={parentPerms[item.key]}
                    onChange={(e) => {
                      const next = {
                        ...parentPerms,
                        [item.key]: e.target.checked,
                      };
                      onSaveParentPerms(next);
                      notify({
                        type: "info",
                        title: "Đã cập nhật quyền chia sẻ Phụ huynh",
                      });
                    }}
                    className="mt-1 h-4 w-4 accent-[#6C55C7]"
                  />
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

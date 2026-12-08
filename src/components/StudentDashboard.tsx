"use client";

import React, { useState } from "react";
import {
  LayoutDashboard,
  FileText,
  BookOpen,
  Layers,
  CheckSquare,
  Upload,
  TrendingUp,
  Clock,
  Sparkles,
  Presentation,
  Radio,
  Mic,
  ArrowRight,
  Trash2,
  Award,
  Swords,
  Users,
  Trophy,
  Copy,
  Check,
  X,
} from "lucide-react";
import { ChatMessage, Flashcard, StudyNotebook } from "@/types/luminote";
import { OutlineView } from "@/components/OutlineView";
import { FlashcardStudio } from "@/components/FlashcardStudio";
import { QuizStudio } from "@/components/QuizStudio";
import { CramMode } from "@/components/CramMode";
import { ShortsPodcastTab } from "@/components/ShortsPodcastTab";
import { VoiceFeynmanTab } from "@/components/VoiceFeynmanTab";
import { SlideStudio } from "@/components/SlideStudio";

type StudentSection =
  | "overview"
  | "documents"
  | "lessons"
  | "flashcards"
  | "quizzes";

type LessonSubTab = "outline" | "podcast" | "feynman" | "slides";

interface StudentDashboardProps {
  notebooks: StudyNotebook[];
  activeNotebook: StudyNotebook;
  onSelectNotebook: (id: string) => void;
  onDeleteNotebook: (id: string) => void;
  onOpenUpload: () => void;
  onRateCard: (cardId: string, updatedCard: Flashcard) => void;
  onCompleteQuiz: (scorePercent: number) => void;
  onUpdateChat: (history: ChatMessage[]) => void;
  customApiKey: string;
}

export function StudentDashboard({
  notebooks,
  activeNotebook,
  onSelectNotebook,
  onDeleteNotebook,
  onOpenUpload,
  onRateCard,
  onCompleteQuiz,
  onUpdateChat,
  customApiKey,
}: StudentDashboardProps) {
  const [section, setSection] = useState<StudentSection>("overview");
  const [lessonTab, setLessonTab] = useState<LessonSubTab>("outline");
  const [showCram, setShowCram] = useState(false);
  const [arenaOpen, setArenaOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const roomCode = `LUMI-${activeNotebook.id.slice(-4).toUpperCase()}`;

  const totalCardsReviewed = notebooks.reduce(
    (sum, n) => sum + (n.stats.cardsReviewed || 0),
    0
  );
  const totalQuizAttempts = notebooks.reduce(
    (sum, n) => sum + (n.stats.quizAttempts || 0),
    0
  );
  const bestScore = notebooks.reduce(
    (max, n) => Math.max(max, n.stats.quizBestScore ?? 0),
    0
  );

  const navItems: {
    id: StudentSection;
    label: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: "overview",
      label: "Tổng quan",
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: "documents",
      label: `Tài liệu (${notebooks.length})`,
      icon: <FileText className="h-4 w-4" />,
    },
    {
      id: "lessons",
      label: "Bài học AI",
      icon: <BookOpen className="h-4 w-4" />,
    },
    {
      id: "flashcards",
      label: "Flashcard AI",
      icon: <Layers className="h-4 w-4" />,
    },
    {
      id: "quizzes",
      label: "Quiz AI",
      icon: <CheckSquare className="h-4 w-4" />,
    },
  ];

  const recentActivities = [
    {
      id: "act_1",
      title: `Đang mở học liệu: ${activeNotebook.title}`,
      meta: `${activeNotebook.outline.sections.length} mục đề cương • ${activeNotebook.flashcards.length} thẻ FSRS`,
      time: "Vừa xong",
      tag: "Đang học",
      tagCls: "bg-[#ECFEFF] text-[#0E7490]",
    },
    {
      id: "act_2",
      title: `Ôn tập ${totalCardsReviewed} lượt Flashcard thông minh`,
      meta: "Thuật toán lặp lại ngắt quãng FSRS đã cập nhật lịch nhắc",
      time: "Hôm nay",
      tag: "Flashcard",
      tagCls: "bg-[#F3EEFF] text-[#6D28D9]",
    },
    {
      id: "act_3",
      title:
        totalQuizAttempts > 0
          ? `Hoàn thành ${totalQuizAttempts} bài Quiz (Điểm cao nhất: ${bestScore}%)`
          : "Sẵn sàng làm bài Quiz kiểm tra theo thang tư duy Bloom",
      meta: "Có giải thích đáp án và Mẹo ghi nhớ nhanh",
      time: "Tuần này",
      tag: "Quiz",
      tagCls: "bg-[#EEF4FB] text-[#1E3A5F]",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Section Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-1" role="tablist">
          {navItems.map((item) => {
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSection(item.id)}
                className={`relative whitespace-nowrap inline-flex items-center gap-2 px-3.5 py-2 rounded-xl font-heading text-xs sm:text-sm font-semibold transition ${
                  active
                    ? "bg-[#0F2544] text-white shadow-xs"
                    : "text-[#475569] hover:bg-[#EEF4FB] hover:text-[#0F2544]"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onOpenUpload}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F3EEFF] hover:bg-[#E9D5FF]/70 border border-[#DDD6FE] text-[#6D28D9] font-heading text-xs font-bold transition"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>Tải thêm tài liệu</span>
        </button>
      </div>

      {/* Animated Content Panel */}
      <div key={section} className="lumi-tab-panel space-y-6">
        {/* =================================================================
            1. OVERVIEW (Welcome + KPIs + Quick Access + Recent Activities)
           ================================================================= */}
        {section === "overview" && (
          <div className="space-y-6">
            {/* Welcome Card */}
            <div className="lumi-card p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ECFEFF] text-[#0E7490] font-mono-badge text-xs font-semibold">
                  <Sparkles className="h-3.5 w-3.5" />
                  Không gian Sinh viên
                </span>
                <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#0F2544]">
                  Chào mừng quay lại với LumiNote!
                </h2>
                <p className="text-sm sm:text-base text-[#475569]">
                  Tài liệu đang học gần nhất:{" "}
                  <strong className="text-[#0F2544]">{activeNotebook.title}</strong>.
                  Tiếp tục ôn tập hoặc tải thêm tài liệu mới để AI biên soạn ngay.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setSection("lessons")}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F2544] hover:bg-[#1E3A5F] text-white font-heading text-sm font-semibold shadow-xs transition"
                >
                  <BookOpen className="h-4 w-4 text-[#22D3EE]" />
                  Tiếp tục học bài này
                </button>
                <button
                  type="button"
                  onClick={onOpenUpload}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#1E3A5F] text-[#0F2544] font-heading text-sm font-semibold transition"
                >
                  <Upload className="h-4 w-4 text-[#7C3AED]" />
                  Tải tài liệu mới
                </button>
              </div>
            </div>

            {/* Learning Progress KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  label: "Tài liệu của tôi",
                  value: `${notebooks.length}`,
                  sub: "Bộ học liệu đã tạo",
                  icon: <FileText className="h-5 w-5 text-[#1E3A5F]" />,
                  bg: "bg-[#EEF4FB]",
                },
                {
                  label: "Thẻ FSRS đã ôn",
                  value: `${totalCardsReviewed}`,
                  sub: "Lượt lặp lại ngắt quãng",
                  icon: <Layers className="h-5 w-5 text-[#0891B2]" />,
                  bg: "bg-[#ECFEFF]",
                },
                {
                  label: "Điểm Quiz cao nhất",
                  value: bestScore > 0 ? `${bestScore}%` : "—",
                  sub: `${totalQuizAttempts} lượt làm bài`,
                  icon: <Award className="h-5 w-5 text-[#7C3AED]" />,
                  bg: "bg-[#F3EEFF]",
                },
                {
                  label: "Chuỗi học đều đặn",
                  value: "7 ngày",
                  sub: "Duy trì nhịp ôn tập tốt",
                  icon: <TrendingUp className="h-5 w-5 text-[#0891B2]" />,
                  bg: "bg-[#ECFEFF]",
                },
              ].map((kpi, i) => (
                <div key={i} className="lumi-card p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-heading font-semibold text-[#64748B]">
                      {kpi.label}
                    </span>
                    <div className={`h-9 w-9 rounded-lg ${kpi.bg} flex items-center justify-center`}>
                      {kpi.icon}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono-badge text-2xl font-extrabold text-[#0F2544]">
                      {kpi.value}
                    </div>
                    <div className="text-xs text-[#64748B] mt-0.5">{kpi.sub}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* 2-Column Lower Grid: Learning Progress by Document + Recent Activities */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Progress per Document */}
              <div className="lg:col-span-7 lumi-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-base font-bold text-[#0F2544]">
                    Tiến độ học tập theo tài liệu
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSection("documents")}
                    className="text-xs font-heading font-semibold text-[#0891B2] hover:underline"
                  >
                    Xem tất cả →
                  </button>
                </div>

                <div className="space-y-3">
                  {notebooks.slice(0, 4).map((nb) => {
                    const progress = Math.min(
                      100,
                      Math.round(
                        ((nb.stats.cardsReviewed * 15 +
                          (nb.stats.quizBestScore || 0)) /
                          160) *
                          100
                      ) || 25
                    );
                    return (
                      <div
                        key={nb.id}
                        onClick={() => {
                          onSelectNotebook(nb.id);
                          setSection("lessons");
                        }}
                        className="cursor-pointer rounded-xl border border-slate-200/80 bg-[#F8FAFD] hover:border-[#1E3A5F]/40 p-4 space-y-2 transition"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-heading text-sm font-bold text-[#0F2544] truncate">
                            {nb.title}
                          </span>
                          <span className="font-mono-badge text-xs font-bold text-[#0891B2] shrink-0">
                            {progress}%
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#1E3A5F]"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                          <span>
                            {nb.flashcards.length} thẻ • {nb.quiz.length} câu quiz •{" "}
                            {nb.slideDeck?.slides?.length || 0} slide
                          </span>
                          <span className="font-semibold text-[#1E3A5F]">
                            Mở bài học →
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recent Learning Activities */}
              <div className="lg:col-span-5 lumi-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-base font-bold text-[#0F2544]">
                    Hoạt động học tập gần đây
                  </h3>
                  <Clock className="h-4 w-4 text-[#64748B]" />
                </div>

                <div className="space-y-3">
                  {recentActivities.map((act) => (
                    <div
                      key={act.id}
                      className="rounded-xl border border-slate-200/80 bg-[#F8FAFD] p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-heading text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${act.tagCls}`}
                        >
                          {act.tag}
                        </span>
                        <span className="font-mono-badge text-[11px] text-[#64748B]">
                          {act.time}
                        </span>
                      </div>
                      <p className="font-heading text-sm font-bold text-[#0F2544]">
                        {act.title}
                      </p>
                      <p className="text-xs text-[#64748B]">{act.meta}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================
            2. MY DOCUMENTS
           ================================================================= */}
        {section === "documents" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-xl font-extrabold text-[#0F2544]">
                  Thư viện tài liệu của tôi
                </h2>
                <p className="text-xs sm:text-sm text-[#64748B]">
                  Chọn một tài liệu để mở Đề cương, Flashcard, Quiz, Podcast &amp; Slide
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenUpload}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F2544] hover:bg-[#1E3A5F] text-white font-heading text-sm font-semibold transition"
              >
                <Upload className="h-4 w-4 text-[#22D3EE]" />
                Tải nhiều file / ảnh mới
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {notebooks.map((nb) => {
                const isSelected = nb.id === activeNotebook.id;
                return (
                  <div
                    key={nb.id}
                    className={`lumi-card-interactive p-6 flex flex-col justify-between gap-4 ${
                      isSelected ? "ring-2 ring-[#1E3A5F]" : ""
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`font-mono-badge text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                            nb.aiMode === "gemini"
                              ? "bg-[#F3EEFF] text-[#6D28D9]"
                              : "bg-[#ECFEFF] text-[#0E7490]"
                          }`}
                        >
                          {nb.aiMode === "gemini" ? "Gemini AI" : "Mẫu tương tác"}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteNotebook(nb.id)}
                          className="p-1.5 rounded-lg text-[#94A3B8] hover:text-rose-600 hover:bg-rose-50 transition"
                          title="Xóa tài liệu"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <h3 className="font-heading text-base font-bold text-[#0F2544] line-clamp-2">
                        {nb.title}
                      </h3>
                      <p className="text-xs text-[#64748B] truncate">
                        {nb.sourceName}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="font-mono-badge text-[11px] text-[#64748B]">
                        {nb.flashcards.length} thẻ • {nb.quiz.length} quiz
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectNotebook(nb.id);
                          setSection("lessons");
                        }}
                        className="inline-flex items-center gap-1 font-heading text-xs font-bold text-[#0F2544] hover:text-[#0891B2]"
                      >
                        Mở học liệu <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* =================================================================
            3. AI LESSONS (Outline + Podcast/Shorts + Voice Feynman + Slides)
           ================================================================= */}
        {section === "lessons" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-white border border-slate-200 w-fit">
              {[
                { id: "outline" as const, label: "Đề cương trích dẫn", icon: <BookOpen className="h-4 w-4" /> },
                { id: "podcast" as const, label: "Shorts & Podcast 2 MC", icon: <Radio className="h-4 w-4" /> },
                { id: "feynman" as const, label: "Luyện nói Feynman", icon: <Mic className="h-4 w-4" /> },
                { id: "slides" as const, label: "Studio Slide .pptx", icon: <Presentation className="h-4 w-4" /> },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setLessonTab(t.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-heading text-xs sm:text-sm font-semibold transition ${
                    lessonTab === t.id
                      ? "bg-[#EEF4FB] text-[#0F2544]"
                      : "text-[#64748B] hover:text-[#0F2544]"
                  }`}
                >
                  {t.icon}
                  <span>{t.label}</span>
                </button>
              ))}
            </div>

            <div key={lessonTab} className="lumi-subtab-panel">
              {lessonTab === "outline" && (
                <OutlineView notebook={activeNotebook} role="student" />
              )}
              {lessonTab === "podcast" && (
                <ShortsPodcastTab
                  notebook={activeNotebook}
                  customApiKey={customApiKey}
                />
              )}
              {lessonTab === "feynman" && (
                <VoiceFeynmanTab
                  notebook={activeNotebook}
                  customApiKey={customApiKey}
                  onUpdateChat={onUpdateChat}
                />
              )}
              {lessonTab === "slides" && (
                <SlideStudio notebook={activeNotebook} />
              )}
            </div>
          </div>
        )}

        {/* =================================================================
            4. AI FLASHCARDS
           ================================================================= */}
        {section === "flashcards" && (
          <FlashcardStudio
            key={activeNotebook.id}
            notebook={activeNotebook}
            onRateCard={onRateCard}
          />
        )}

        {/* =================================================================
            5. AI QUIZZES (+ Study Arena + Cram Mode)
           ================================================================= */}
        {section === "quizzes" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setArenaOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F3EEFF] hover:bg-[#E9D5FF]/70 border border-[#DDD6FE] text-[#6D28D9] font-heading text-xs font-bold transition"
              >
                <Swords className="h-4 w-4" />
                Vào Đấu trường Quiz cùng bạn bè
              </button>
              <button
                type="button"
                onClick={() => setShowCram((v) => !v)}
                className={`px-4 py-2 rounded-xl border font-heading text-xs font-semibold transition ${
                  showCram
                    ? "bg-[#0F2544] text-white border-[#0F2544]"
                    : "bg-white border-slate-200 text-[#0F2544] hover:border-[#1E3A5F]"
                }`}
              >
                {showCram
                  ? "← Quay lại bài Quiz trắc nghiệm"
                  : "Lộ trình ôn thi ngược (Cram Mode)"}
              </button>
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

            {arenaOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2544]/55 backdrop-blur-sm p-4">
                <div className="w-full max-w-md rounded-2xl bg-white text-[#1E293B] border border-slate-200 shadow-2xl overflow-hidden">
                  <div className="px-5 py-4 bg-[#0F2544] text-white flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Swords className="h-5 w-5 text-[#22D3EE]" />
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
                    <div className="rounded-xl bg-[#F4F7FB] border border-slate-200 p-3.5 flex items-center justify-between">
                      <div>
                        <div className="text-[11px] font-bold uppercase text-[#64748B]">
                          Mã phòng đấu nhóm
                        </div>
                        <div className="font-mono-badge text-lg font-extrabold text-[#0891B2]">
                          {roomCode}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(roomCode).catch(() => {});
                          setCopiedCode(true);
                          setTimeout(() => setCopiedCode(false), 1500);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#0F2544] text-xs font-heading font-bold text-[#0F2544]"
                      >
                        {copiedCode ? <Check className="h-3.5 w-3.5 text-[#0891B2]" /> : <Copy className="h-3.5 w-3.5" />}
                        {copiedCode ? "Đã chép" : "Mời bạn bè"}
                      </button>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-heading font-bold text-[#0F2544]">
                        <Users className="h-4 w-4 text-[#7C3AED]" />
                        Bảng xếp hạng trực tiếp
                      </div>
                      {[
                        { name: "Khánh Nhi (Bạn)", score: 920, badge: "🥇" },
                        { name: "Hoàng Nam", score: 860, badge: "🥈" },
                        { name: "Thảo Vy", score: 790, badge: "🥉" },
                      ].map((player, idx) => (
                        <div key={idx} className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F8FAFD] border border-slate-100 text-sm">
                          <span className="font-heading font-semibold text-[#0F2544]">{player.badge} {player.name}</span>
                          <span className="font-mono-badge font-bold text-[#0891B2]">{player.score} pts</span>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setArenaOpen(false);
                        setShowCram(false);
                      }}
                      className="w-full py-3 rounded-xl bg-[#0F2544] hover:bg-[#1E3A5F] text-white font-heading text-sm font-bold flex items-center justify-center gap-2 transition"
                    >
                      <Trophy className="h-4 w-4 text-[#22D3EE]" />
                      Làm Quiz tính điểm ngay
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import {
  Award,
  Bell,
  BookOpen,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  GraduationCap,
  HeartHandshake,
  LayoutDashboard,
  Lock,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  Volume2,
} from "lucide-react";
import {
  loadNotebooks,
  loadParentPermissions,
  loadStudySessions,
} from "@/lib/storage";
import { ParentSharingPermissions } from "@/types/luminote";

interface AuthorizedReportResponse {
  period: "week" | "month";
  authorized: {
    progress: {
      totalDocuments: number;
      totalChapters: number;
      totalCardsReviewed: number;
      sessionsCompleted: number;
    } | null;
    studyTime: {
      totalMinutes: number;
      formatted: string;
      dailyBars: { label: string; minutes: number }[];
    } | null;
    quizResults:
      | {
          id: string;
          subject: string;
          attempts: number;
          bestScore: number | null;
          needsImprovement: boolean;
        }[]
      | null;
    goals: {
      targetHours: number;
      completionPct: number;
      targetSessions: number;
      completedSessions: number;
    } | null;
  };
}

const COMPANION_TIPS = [
  {
    id: "tip_1",
    title: "Trò chuyện 5 phút sau bữa tối (Không hỏi điểm số)",
    desc: "Hãy nhờ con kể lại 1 ví dụ thực tế thú vị nhất con vừa học hôm nay — cách này giúp con nhớ bài sâu gấp đôi theo phương pháp Feynman.",
  },
  {
    id: "tip_2",
    title: "Khích lệ nhịp độ đều đặn thay vì thức khuya",
    desc: "Một phiên học tập trung 25 phút mỗi tối hiệu quả hơn học dồn nhiều giờ sát ngày thi. Hãy khen ngợi sự đều đặn của con.",
  },
];

function LockedPermissionCard({ title }: { title: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-[#D2C9F0] bg-[#FAF9FE] p-6 text-center space-y-2">
      <div className="h-10 w-10 rounded-xl bg-[#F4F0FF] text-[#6C55C7] flex items-center justify-center mx-auto">
        <Lock className="h-5 w-5" />
      </div>
      <p className="font-heading text-sm font-bold text-[#25233A]">
        {title} chưa được chia sẻ
      </p>
      <p className="text-xs text-[#6E6A89] max-w-md mx-auto">
        Phụ huynh chỉ truy cập được dữ liệu đã được tài khoản Sinh viên cấp quyền chia sẻ (kiểm tra bởi Backend).
      </p>
    </div>
  );
}

export type ParentMobileTab = "dashboard" | "children" | "subjects" | "goals";

export function ParentWorkspace({
  activeTab: externalTab,
  onTabChange,
}: {
  activeTab?: ParentMobileTab;
  onTabChange?: (t: ParentMobileTab) => void;
}) {
  const [selectedChild, setSelectedChild] = useState<"khanh_nhi" | "gia_huy">(
    "khanh_nhi"
  );
  const [pillTab, setPillTab] = useState<"overview" | "results">("overview");
  const [period, setPeriod] = useState<"week" | "month">("week");
  const [report, setReport] = useState<AuthorizedReportResponse | null>(null);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (externalTab === "subjects") setPillTab("results");
    if (externalTab === "dashboard") setPillTab("overview");
  }, [externalTab]);

  // Fetch permission-checked report through Backend API (/api/parent-report)
  useEffect(() => {
    const notebooks = loadNotebooks();
    const sessions = loadStudySessions();
    const studentPerms = loadParentPermissions();

    const effectivePerms: ParentSharingPermissions =
      selectedChild === "khanh_nhi"
        ? studentPerms
        : {
            // Hồ sơ Nguyễn Gia Huy (Đại học >18t): Chỉ bật chia sẻ Tiến độ & Mục tiêu chung, khóa điểm chi tiết & giờ học
            shareProgress: true,
            shareStudyTime: false,
            shareQuizResults: false,
            shareGoals: true,
            weeklyGoalHours: 8,
            monthlyGoalSessions: 24,
          };

    // Không bao giờ gửi rawText lên API báo cáo phụ huynh
    const summaryPayload = notebooks.map((nb) => ({
      id: nb.id,
      title: nb.title,
      chaptersCount: nb.outline.sections.length,
      cardsReviewed: nb.stats.cardsReviewed,
      quizAttempts: nb.stats.quizAttempts,
      quizBestScore: nb.stats.quizBestScore,
      weakTopicsCount: nb.wrongQuestionIds?.length || 0,
    }));

    fetch("/api/parent-report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        permissions: effectivePerms,
        period,
        notebooks: summaryPayload,
        sessions: sessions.map((s) => ({
          durationMinutes: s.durationMinutes,
          completedAt: s.completedAt,
          type: s.type,
          scorePercent: s.scorePercent,
        })),
      }),
    })
      .then((r) => r.json())
      .then((d: AuthorizedReportResponse) => setReport(d))
      .catch(() => {});
  }, [selectedChild, period]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleVoiceReport = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const childName =
      selectedChild === "khanh_nhi" ? "Nguyễn Khánh Nhi" : "Nguyễn Gia Huy";
    const timeStr =
      report?.authorized.studyTime?.formatted || "đang ở chế độ riêng tư";
    const goalPct = report?.authorized.goals?.completionPct ?? 0;
    const text = `Báo cáo học tập ${period === "week" ? "tuần này" : "tháng này"} của ${childName}. Thời gian học tập: ${timeStr}. Mức độ hoàn thành mục tiêu đạt ${goalPct} phần trăm.`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "vi-VN";
    utter.rate = 0.95;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const auth = report?.authorized;
  const bars = auth?.studyTime?.dailyBars || [];
  const maxBarMin = Math.max(45, ...bars.map((b) => b.minutes));

  return (
    <div className="space-y-6 pb-16 lg:pb-4">
      {/* ===================================================================
          1. WARM LAVENDER HERO GREETING & CHILD SELECTOR (IMAGE 4 STYLE)
         =================================================================== */}
      <section className="rounded-3xl bg-[#F4F0FF] border border-[#DDD4FA] p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#DDD4FA] text-xs font-heading font-bold text-[#6C55C7] shadow-2xs">
            <ShieldCheck className="h-3.5 w-3.5 text-[#299B72]" />
            <span>Chỉ hiển thị dữ liệu đã được sinh viên cấp quyền</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleVoiceReport}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#DDD4FA] text-xs font-heading font-bold text-[#6C55C7] hover:bg-[#6C55C7] hover:text-white transition shadow-2xs"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>{speaking ? "Dừng đọc" : "Nghe báo cáo"}</span>
            </button>
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-[#DDD4FA] text-xs font-heading font-bold text-[#25233A]">
              <Target className="h-3.5 w-3.5 text-[#E6A23C]" />
              <span>
                Mục tiêu:{" "}
                {auth?.goals ? `${auth.goals.completionPct}%` : "Riêng tư"}
              </span>
            </span>
          </div>
        </div>

        {/* Centered / Friendly Welcome + Child Avatar Cards (Matches Image 4) */}
        <div className="text-center max-w-xl mx-auto space-y-2">
          <div className="h-14 w-14 rounded-2xl bg-white border border-[#DDD4FA] text-[#6C55C7] flex items-center justify-center mx-auto shadow-xs">
            <HeartHandshake className="h-7 w-7" />
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#25233A]">
            Xin chào Phụ huynh 👋
          </h1>
          <p className="text-xs sm:text-sm text-[#585472]">
            Chọn hồ sơ của con để xem tiến độ học tập, báo cáo tuần/tháng và gợi ý đồng hành nhẹ nhàng.
          </p>
        </div>

        {/* Child Avatar Selector Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-w-2xl mx-auto">
          {[
            {
              id: "khanh_nhi" as const,
              name: "Nguyễn Khánh Nhi",
              sub: "Liên thông trực tiếp từ Phân hệ Sinh viên",
              badge: "Đồng bộ thời gian thực",
              avatarBg: "bg-[#6C55C7] text-white",
            },
            {
              id: "gia_huy" as const,
              name: "Nguyễn Gia Huy",
              sub: "Sinh viên năm 2 • Tự chủ quyền riêng tư (>18t)",
              badge: "Chia sẻ tóm tắt",
              avatarBg: "bg-[#299B72] text-white",
            },
          ].map((child) => {
            const active = selectedChild === child.id;
            return (
              <button
                key={child.id}
                type="button"
                onClick={() => setSelectedChild(child.id)}
                className={`text-left rounded-2xl p-4 border transition flex items-center gap-3.5 ${
                  active
                    ? "bg-white border-2 border-[#6C55C7] shadow-md"
                    : "bg-white/75 border-[#DDD4FA] hover:bg-white"
                }`}
              >
                <div
                  className={`h-11 w-11 rounded-xl flex items-center justify-center font-heading text-sm font-extrabold shrink-0 ${child.avatarBg}`}
                >
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="font-heading text-sm font-bold text-[#25233A]">
                      {child.name}
                    </span>
                    <span className="font-mono-badge text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F4F0FF] text-[#6C55C7] shrink-0">
                      {child.badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#6E6A89] mt-0.5 leading-snug">
                    {child.sub}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Pill Switcher (Overview | Course Results) + Date Period Switcher (Week | Month) */}
        <div className="flex flex-wrap items-center justify-between gap-3 max-w-3xl mx-auto pt-1">
          <div className="inline-flex p-1 rounded-full bg-white border border-[#DDD4FA] shadow-2xs">
            <button
              type="button"
              onClick={() => {
                setPillTab("overview");
                onTabChange?.("dashboard");
              }}
              className={`px-5 py-2 rounded-full font-heading text-xs sm:text-sm font-bold transition ${
                pillTab === "overview"
                  ? "bg-[#6C55C7] text-white shadow-xs"
                  : "text-[#585472] hover:text-[#25233A]"
              }`}
            >
              Tổng quan hoạt động
            </button>
            <button
              type="button"
              onClick={() => {
                setPillTab("results");
                onTabChange?.("subjects");
              }}
              className={`px-5 py-2 rounded-full font-heading text-xs sm:text-sm font-bold transition ${
                pillTab === "results"
                  ? "bg-[#6C55C7] text-white shadow-xs"
                  : "text-[#585472] hover:text-[#25233A]"
              }`}
            >
              Kết quả môn học &amp; Kiểm tra
            </button>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#DDD4FA] text-xs font-heading font-bold text-[#25233A]">
            <button
              type="button"
              onClick={() =>
                setPeriod((p) => (p === "week" ? "month" : "week"))
              }
              className="p-1 rounded-full hover:bg-[#F4F0FF] text-[#6C55C7]"
              aria-label="Chuyển kỳ báo cáo"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span>
              {period === "week"
                ? "Báo cáo 7 ngày qua (Theo tuần)"
                : "Báo cáo 30 ngày qua (Theo tháng)"}
            </span>
            <button
              type="button"
              onClick={() =>
                setPeriod((p) => (p === "week" ? "month" : "week"))
              }
              className="p-1 rounded-full hover:bg-[#F4F0FF] text-[#6C55C7]"
              aria-label="Chuyển kỳ báo cáo"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* ===================================================================
          2A. OVERVIEW TAB: 2x2 LAVENDER TILES + WEEKLY/MONTHLY BAR CHART
         =================================================================== */}
      {pillTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start lumi-subtab-panel">
          {/* Left 7 Cols: 2x2 Lavender KPI Grid + Activity Bar Chart */}
          <div className="lg:col-span-7 space-y-6">
            <div className="lumi-card p-6 space-y-4">
              <h2 className="font-heading text-base font-bold text-[#25233A]">
                Tổng quan hoạt động học tập
              </h2>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="rounded-2xl bg-[#F4F0FF]/75 border border-[#DDD4FA] p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-heading font-semibold text-[#585472]">
                    <Clock className="h-4 w-4 text-[#6C55C7]" />
                    <span>Thời gian học tập</span>
                  </div>
                  <div className="font-mono-badge text-xl sm:text-2xl font-extrabold text-[#25233A]">
                    {!report
                      ? "..."
                      : auth?.studyTime
                        ? auth.studyTime.formatted
                        : "🔒 Riêng tư"}
                  </div>
                  <p className="text-[11px] text-[#6E6A89]">
                    {period === "week" ? "Tổng cộng tuần này" : "Tổng cộng tháng này"}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#F4F0FF]/75 border border-[#DDD4FA] p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-heading font-semibold text-[#585472]">
                    <Award className="h-4 w-4 text-[#299B72]" />
                    <span>Hoàn thành mục tiêu</span>
                  </div>
                  <div className="font-mono-badge text-xl sm:text-2xl font-extrabold text-[#25233A]">
                    {!report
                      ? "..."
                      : auth?.goals
                        ? `${auth.goals.completionPct}%`
                        : "🔒 Riêng tư"}
                  </div>
                  <p className="text-[11px] text-[#6E6A89]">
                    {auth?.goals
                      ? `${auth.goals.completedSessions}/${auth.goals.targetSessions} buổi mục tiêu`
                      : "Chưa chia sẻ mục tiêu"}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#F4F0FF]/75 border border-[#DDD4FA] p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-heading font-semibold text-[#585472]">
                    <BookOpen className="h-4 w-4 text-[#6C55C7]" />
                    <span>Chương mục đã học</span>
                  </div>
                  <div className="font-mono-badge text-xl sm:text-2xl font-extrabold text-[#25233A]">
                    {!report
                      ? "..."
                      : auth?.progress
                        ? `${auth.progress.totalChapters} mục`
                        : "🔒 Riêng tư"}
                  </div>
                  <p className="text-[11px] text-[#6E6A89]">
                    Trên {auth?.progress?.totalDocuments ?? 0} môn học đang theo dõi
                  </p>
                </div>

                <div className="rounded-2xl bg-[#F4F0FF]/75 border border-[#DDD4FA] p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-heading font-semibold text-[#585472]">
                    <CheckSquare className="h-4 w-4 text-[#E6A23C]" />
                    <span>Thẻ nhớ đã ôn tập</span>
                  </div>
                  <div className="font-mono-badge text-xl sm:text-2xl font-extrabold text-[#25233A]">
                    {auth?.progress
                      ? `${auth.progress.totalCardsReviewed} lượt`
                      : "🔒 Riêng tư"}
                  </div>
                  <p className="text-[11px] text-[#6E6A89]">
                    Ghi nhớ chủ động FSRS
                  </p>
                </div>
              </div>
            </div>

            {/* Rounded Purple Activity Bar Chart (Matches Image 4 Left Phone Screen) */}
            <div className="lumi-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-heading text-base font-bold text-[#25233A]">
                    {period === "week"
                      ? "Nhịp độ học tập trong tuần"
                      : "Nhịp độ học tập theo 4 tuần trong tháng"}
                  </h3>
                  <p className="text-xs text-[#6E6A89]">
                    Số phút tập trung học tập được ghi nhận tự động
                  </p>
                </div>
                {auth?.studyTime && (
                  <span className="font-mono-badge text-sm font-extrabold text-[#6C55C7]">
                    {auth.studyTime.formatted}
                  </span>
                )}
              </div>

              {auth?.studyTime ? (
                <div
                  className={`grid ${
                    bars.length === 7 ? "grid-cols-7" : "grid-cols-4"
                  } gap-3 items-end h-44 pt-4 px-2`}
                >
                  {bars.map((b, i) => {
                    const hPct = Math.max(
                      14,
                      Math.round((b.minutes / maxBarMin) * 100)
                    );
                    return (
                      <div
                        key={i}
                        className="flex flex-col items-center justify-end h-full gap-1.5"
                      >
                        <span className="font-mono-badge text-[10px] text-[#7C7896]">
                          {b.minutes}p
                        </span>
                        <div
                          className="w-full max-w-[38px] rounded-2xl bg-[#6C55C7] transition-all"
                          style={{ height: `${hPct}%` }}
                        />
                        <span className="font-heading text-xs font-bold text-[#25233A]">
                          {b.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <LockedPermissionCard title="Biểu đồ thời gian học chi tiết" />
              )}
            </div>
          </div>

          {/* Right 5 Cols: Recent Summary Report + Notifications + Companion Suggestions */}
          <div className="lg:col-span-5 space-y-6">
            <div className="lumi-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-base font-bold text-[#25233A] flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#6C55C7]" />
                  Báo cáo học tập gần nhất
                </h3>
                <span className="font-mono-badge text-[11px] text-[#299B72] font-bold">
                  Dễ hiểu • Trực quan
                </span>
              </div>

              <div className="space-y-2.5 text-xs sm:text-sm">
                <div className="rounded-xl bg-[#EAF7F2] border border-[#B8E6D4] p-3.5 text-[#1A5E45]">
                  <strong>Môn đang tiến bộ:</strong>{" "}
                  {auth?.quizResults && auth.quizResults.length > 0
                    ? auth.quizResults
                        .slice(0, 2)
                        .map((q) => q.subject)
                        .join(", ")
                    : "Con đang duy trì hoàn thành đều đặn các bộ đề cương trọng tâm."}
                </div>

                <div className="rounded-xl bg-[#FDF6EC] border border-[#F5DAB1] p-3.5 text-[#7D4F12]">
                  <strong>Nội dung cần cải thiện:</strong>{" "}
                  {auth?.quizResults?.some((q) => q.needsImprovement)
                    ? "Một số câu hỏi vận dụng đang được hệ thống xếp lịch ôn lại tự động."
                    : period === "month"
                      ? "Hiện chưa có lỗ hổng kiến thức đáng lo ngại nào trong tháng này."
                      : "Hiện chưa có lỗ hổng kiến thức đáng lo ngại nào trong tuần này."}
                </div>
              </div>
            </div>

            <div className="lumi-card p-6 space-y-3.5">
              <h3 className="font-heading text-base font-bold text-[#25233A] flex items-center gap-2">
                <Bell className="h-4 w-4 text-[#6C55C7]" />
                Thông báo &amp; Gợi ý đồng hành cùng con
              </h3>

              {COMPANION_TIPS.map((tip) => (
                <div
                  key={tip.id}
                  className="rounded-xl border border-[#E6E2F2] bg-[#FAF9FE] p-4 space-y-1 text-xs"
                >
                  <div className="font-heading font-bold text-[#25233A]">
                    {tip.title}
                  </div>
                  <p className="text-[#585472] leading-relaxed">{tip.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          2B. COURSE & SHARED TEST RESULTS TAB (IMAGE 4 RIGHT PHONE SCREEN)
         =================================================================== */}
      {pillTab === "results" && (
        <div className="lumi-card p-6 sm:p-7 space-y-5 lumi-subtab-panel">
          <div>
            <h2 className="font-heading text-lg font-extrabold text-[#25233A]">
              Kết quả môn học &amp; Bài kiểm tra được chia sẻ
            </h2>
            <p className="text-xs text-[#6E6A89]">
              Hiển thị điểm cao nhất và trạng thái tiến bộ của các môn đã được con chia sẻ quyền xem
            </p>
          </div>

          {auth?.quizResults ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {auth.quizResults.map((res) => {
                const score = res.bestScore ?? 82;
                const badgeCls =
                  score >= 80
                    ? "bg-[#299B72] text-white"
                    : score >= 65
                      ? "bg-[#E6A23C] text-white"
                      : "bg-[#DC4C64] text-white";

                return (
                  <div
                    key={res.id}
                    className="rounded-2xl border border-[#E6E2F2] bg-[#FAF9FE] p-5 flex items-center justify-between gap-4"
                  >
                    <div className="space-y-2 min-w-0 flex-1">
                      <h3 className="font-heading text-sm sm:text-base font-bold text-[#25233A] truncate">
                        {res.subject}
                      </h3>
                      <p className="text-xs text-[#6E6A89]">
                        {res.attempts > 0
                          ? `Đã làm ${res.attempts} lượt kiểm tra`
                          : "Đang ôn đề cương & thẻ nhớ"}
                        {res.needsImprovement ? " • Cần ôn nhẹ câu vận dụng" : " • Đang tiến bộ tốt"}
                      </p>
                      <div className="h-2 w-full rounded-full bg-[#EAE6F8] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#6C55C7]"
                          style={{ width: `${Math.max(20, score)}%` }}
                        />
                      </div>
                    </div>

                    <div
                      className={`h-11 min-w-[48px] px-3 rounded-xl font-mono-badge text-sm font-extrabold flex items-center justify-center shrink-0 shadow-2xs ${badgeCls}`}
                    >
                      {score}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <LockedPermissionCard title="Kết quả bài kiểm tra chi tiết" />
          )}
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (Matches Image 4 Bottom Tab Bar) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#E6E2F2] px-4 py-2 grid grid-cols-4 gap-1 text-[11px] font-heading font-semibold">
        {[
          {
            id: "dashboard" as const,
            label: "Tổng quan",
            icon: <LayoutDashboard className="h-4 w-4" />,
            onClick: () => setPillTab("overview"),
          },
          {
            id: "children" as const,
            label: "Hồ sơ con",
            icon: <Users className="h-4 w-4" />,
            onClick: () =>
              setSelectedChild((c) =>
                c === "khanh_nhi" ? "gia_huy" : "khanh_nhi"
              ),
          },
          {
            id: "subjects" as const,
            label: "Kết quả môn",
            icon: <BookOpen className="h-4 w-4" />,
            onClick: () => setPillTab("results"),
          },
          {
            id: "goals" as const,
            label: "Đồng hành",
            icon: <HeartHandshake className="h-4 w-4" />,
            onClick: () => setPillTab("overview"),
          },
        ].map((item) => {
          const isCurrent =
            (item.id === "subjects" && pillTab === "results") ||
            (item.id === "dashboard" && pillTab === "overview");
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`flex flex-col items-center justify-center gap-1 py-1 rounded-xl ${
                isCurrent ? "text-[#6C55C7]" : "text-[#7C7896]"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

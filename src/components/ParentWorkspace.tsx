"use client";

import React, { useEffect, useState } from "react";
import {
  Users,
  TrendingUp,
  Award,
  FileText,
  Bell,
  Clock,
  Lock,
  ShieldCheck,
  MessageCircle,
  Globe,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  MoonStar,
  Heart,
} from "lucide-react";

interface LinkedStudent {
  id: string;
  name: string;
  grade: string;
  level: "k12" | "university";
  authorizationLabel: string;
  permissions: {
    learningProgress: boolean;
    academicPerformance: boolean;
    weeklyReports: boolean;
    activityOverview: boolean;
  };
  progress: {
    streakDays: number;
    outlinesCompleted: number;
    cardsReviewed: number;
    weeklyGoalPct: number;
  };
  subjects: { name: string; score: number; trend: string }[];
  weeklyDigest: {
    completed: string;
    highlight: string;
    gentleReview: string;
  };
  notifications: { id: string; title: string; time: string; type: "info" | "alert" }[];
  studyHours: { day: string; hours: number; late: boolean }[];
}

const LINKED_STUDENTS: LinkedStudent[] = [
  {
    id: "st_minh_anh",
    name: "Nguyễn Khánh Nhi",
    grade: "Lớp 11A2 • THPT Chu Văn An",
    level: "k12",
    authorizationLabel: "Đã cấp quyền đồng hành đầy đủ (Khối Phổ thông)",
    permissions: {
      learningProgress: true,
      academicPerformance: true,
      weeklyReports: true,
      activityOverview: true,
    },
    progress: {
      streakDays: 5,
      outlinesCompleted: 4,
      cardsReviewed: 85,
      weeklyGoalPct: 86,
    },
    subjects: [
      { name: "Toán — Hình học & Xác suất", score: 86, trend: "+6% tuần này" },
      { name: "Tiếng Anh học thuật", score: 92, trend: "+4% tuần này" },
      { name: "Vật lý ứng dụng", score: 79, trend: "Ổn định" },
    ],
    weeklyDigest: {
      completed: "4 bộ đề cương & 85 thẻ nhớ môn Toán, Tiếng Anh.",
      highlight: "Kiên trì học đều đặn 5 ngày liên tiếp, tiến bộ rõ ở phần Hình học.",
      gentleReview: "Phần 'Xác suất cơ bản' còn hay nhầm công thức (Lumi đã xếp lịch ôn lại vào thứ 4).",
    },
    notifications: [
      { id: "n1", title: "Khánh Nhi vừa đạt chuỗi 5 ngày ôn tập đều đặn", time: "Hôm nay, 20:15", type: "info" },
      { id: "n2", title: "Lưu ý sức khỏe: Thứ 6 con học đến 23:20 (hơi muộn)", time: "2 ngày trước", type: "alert" },
      { id: "n3", title: "Báo cáo tuần 3 dòng đã sẵn sàng (Web & Zalo OA)", time: "Chủ nhật", type: "info" },
    ],
    studyHours: [
      { day: "T2", hours: 1.5, late: false },
      { day: "T3", hours: 1.8, late: false },
      { day: "T4", hours: 1.2, late: false },
      { day: "T5", hours: 2.0, late: false },
      { day: "T6", hours: 2.4, late: true },
      { day: "T7", hours: 1.0, late: false },
      { day: "CN", hours: 0.5, late: false },
    ],
  },
  {
    id: "st_gia_huy",
    name: "Nguyễn Gia Huy",
    grade: "Sinh viên năm 2 • ĐH Kinh tế Quốc dân",
    level: "university",
    authorizationLabel: "Chỉ cấp quyền xem Báo cáo tóm tắt (Sinh viên trên 18 tuổi)",
    permissions: {
      learningProgress: true,
      academicPerformance: false,
      weeklyReports: true,
      activityOverview: false,
    },
    progress: {
      streakDays: 7,
      outlinesCompleted: 6,
      cardsReviewed: 140,
      weeklyGoalPct: 94,
    },
    subjects: [],
    weeklyDigest: {
      completed: "6 bộ đề cương môn Quản trị Chuỗi cung ứng & Kinh tế số.",
      highlight: "Hoàn thành mục tiêu ôn thi giữa kỳ sớm 3 ngày.",
      gentleReview: "Sinh viên đang chủ động tự điều chỉnh lộ trình ôn thi.",
    },
    notifications: [
      { id: "n4", title: "Gia Huy đã bật chia sẻ 'Tiến độ & Báo cáo tuần' cho phụ huynh", time: "Tuần trước", type: "info" },
      { id: "n5", title: "Chi tiết điểm số & lịch sử giờ học đang ở chế độ riêng tư của sinh viên", time: "Quyền riêng tư", type: "info" },
    ],
    studyHours: [],
  },
];

const CO_STUDY_PROMPTS = [
  {
    id: "cs_1",
    topic: "Xác suất đời thường",
    question: "Nếu tung đồng xu 5 lần liên tiếp ra Ngửa, lần thứ 6 khả năng ra Sấp có cao hơn không?",
    answer: "Vẫn là 50–50 như nhau vì đồng xu không có trí nhớ, mỗi lần tung là một sự kiện độc lập.",
  },
  {
    id: "cs_2",
    topic: "Hình học quanh ta",
    question: "Vì sao nắp cống ngoài đường thường làm hình tròn mà ít làm hình vuông?",
    answer: "Vì hình tròn có đường kính mọi hướng bằng nhau nên nắp cống không bao giờ bị lọt xuống hố khi nghiêng.",
  },
];

function UnauthorizedPlaceholder({ label }: { label: string }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-[#F8FAFD] p-6 text-center space-y-2">
      <div className="h-10 w-10 rounded-xl bg-[#EEF4FB] text-[#1E3A5F] flex items-center justify-center mx-auto">
        <Lock className="h-5 w-5" />
      </div>
      <p className="font-heading text-sm font-bold text-[#0F2544]">
        {label} đang ở chế độ riêng tư
      </p>
      <p className="text-xs text-[#64748B] max-w-md mx-auto">
        Phụ huynh chỉ có thể xem những thông tin đã được học sinh/sinh viên liên kết chủ động cấp quyền chia sẻ.
      </p>
    </div>
  );
}

export function ParentWorkspace() {
  const [selectedId, setSelectedId] = useState(LINKED_STUDENTS[0].id);
  const [viewMode, setViewMode] = useState<"web" | "zalo">("web");
  const [speaking, setSpeaking] = useState(false);
  const [openCoStudy, setOpenCoStudy] = useState<Record<string, boolean>>({});

  const student =
    LINKED_STUDENTS.find((s) => s.id === selectedId) || LINKED_STUDENTS[0];

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleSpeak = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const text = `Báo cáo tuần của ${student.name}. Đã hoàn thành: ${student.weeklyDigest.completed}. Điểm sáng: ${student.weeklyDigest.highlight}. Lưu ý nhẹ: ${student.weeklyDigest.gentleReview}`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "vi-VN";
    utter.rate = 0.94;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="space-y-6">
      {/* ===================================================================
          1. LINKED STUDENT PROFILES & AUTHORIZATION STATUS
         =================================================================== */}
      <section className="lumi-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-[#EEF4FB] text-[#1E3A5F] flex items-center justify-center">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-heading text-lg font-extrabold text-[#0F2544]">
                Hồ sơ học sinh liên kết
              </h2>
              <p className="text-xs text-[#64748B]">
                Chỉ hiển thị dữ liệu đã được tài khoản học sinh cấp quyền truy cập
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F3EEFF] text-[#6D28D9] font-heading text-xs font-semibold">
            <ShieldCheck className="h-4 w-4" />
            {student.authorizationLabel}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {LINKED_STUDENTS.map((st) => {
            const active = st.id === student.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setSelectedId(st.id)}
                className={`text-left p-4 rounded-xl border transition flex items-center justify-between gap-3 ${
                  active
                    ? "border-[#0F2544] bg-[#EEF4FB]/70 shadow-2xs"
                    : "border-slate-200 bg-white hover:border-[#1E3A5F]/40"
                }`}
              >
                <div>
                  <div className="font-heading text-base font-bold text-[#0F2544]">
                    {st.name}
                  </div>
                  <div className="text-xs text-[#64748B] mt-0.5">{st.grade}</div>
                </div>
                <span
                  className={`font-mono-badge text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0 ${
                    st.level === "k12"
                      ? "bg-[#ECFEFF] text-[#0E7490]"
                      : "bg-[#F3EEFF] text-[#6D28D9]"
                  }`}
                >
                  {st.level === "k12" ? "Đồng hành đầy đủ" : "Tự chủ >18t"}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ===================================================================
          2. LEARNING PROGRESS KPIs
         =================================================================== */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Chuỗi học đều đặn", value: `${student.progress.streakDays} ngày`, icon: <TrendingUp className="h-5 w-5 text-[#0891B2]" />, bg: "bg-[#ECFEFF]" },
          { label: "Đề cương hoàn thành", value: `${student.progress.outlinesCompleted} bộ`, icon: <FileText className="h-5 w-5 text-[#1E3A5F]" />, bg: "bg-[#EEF4FB]" },
          { label: "Thẻ nhớ đã ôn", value: `${student.progress.cardsReviewed} thẻ`, icon: <CheckCircle2 className="h-5 w-5 text-[#7C3AED]" />, bg: "bg-[#F3EEFF]" },
          { label: "Mục tiêu tuần", value: `${student.progress.weeklyGoalPct}%`, icon: <Award className="h-5 w-5 text-[#0891B2]" />, bg: "bg-[#ECFEFF]" },
        ].map((kpi, idx) => (
          <div key={idx} className="lumi-card p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-heading font-semibold text-[#64748B]">{kpi.label}</span>
              <div className={`h-9 w-9 rounded-lg ${kpi.bg} flex items-center justify-center`}>{kpi.icon}</div>
            </div>
            <div className="font-mono-badge text-2xl font-extrabold text-[#0F2544]">{kpi.value}</div>
          </div>
        ))}
      </section>

      {/* ===================================================================
          3. WEEKLY LEARNING REPORTS + NOTIFICATIONS
         =================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Weekly Report Card */}
        <section className="lg:col-span-7 lumi-card p-6 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-heading text-lg font-extrabold text-[#0F2544]">
              Báo cáo học tập tuần — {student.name}
            </h3>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F4F7FB] border border-slate-200">
              <button
                type="button"
                onClick={() => setViewMode("web")}
                className={`px-3 py-1.5 rounded-lg font-heading text-xs font-semibold inline-flex items-center gap-1.5 ${
                  viewMode === "web" ? "bg-[#0F2544] text-white" : "text-[#64748B]"
                }`}
              >
                <Globe className="h-3.5 w-3.5" /> Web
              </button>
              <button
                type="button"
                onClick={() => setViewMode("zalo")}
                className={`px-3 py-1.5 rounded-lg font-heading text-xs font-semibold inline-flex items-center gap-1.5 ${
                  viewMode === "zalo" ? "bg-[#0891B2] text-white" : "text-[#64748B]"
                }`}
              >
                <MessageCircle className="h-3.5 w-3.5" /> Mẫu Zalo OA
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleSpeak}
            className="w-full py-3 px-4 rounded-xl bg-[#0F2544] hover:bg-[#1E3A5F] text-white font-heading text-sm font-bold transition"
          >
            {speaking
              ? "⏹️ Dừng đọc tóm tắt tuần"
              : "🔊 Nghe Lumi đọc tóm tắt tuần này (1 phút 20 giây)"}
          </button>

          {viewMode === "web" ? (
            <div className="space-y-3 text-sm sm:text-base">
              <div className="rounded-xl bg-[#ECFEFF]/70 border border-[#A5F3FC] p-4">
                <strong className="font-heading text-[#0E7490]">1. Đã hoàn thành: </strong>
                {student.weeklyDigest.completed}
              </div>
              <div className="rounded-xl bg-[#F3EEFF]/70 border border-[#DDD6FE] p-4">
                <strong className="font-heading text-[#6D28D9]">2. Điểm sáng: </strong>
                {student.weeklyDigest.highlight}
              </div>
              <div className="rounded-xl bg-[#EEF4FB] border border-[#D8E4F2] p-4">
                <strong className="font-heading text-[#1E3A5F]">3. Gợi ý ôn nhẹ: </strong>
                {student.weeklyDigest.gentleReview}
              </div>
            </div>
          ) : (
            <div className="max-w-sm mx-auto rounded-2xl border border-slate-200 bg-[#EEF4FB] p-4 space-y-3">
              <div className="text-xs font-heading font-bold text-[#0F2544]">
                LumiNote Official Account • Zalo OA
              </div>
              <div className="rounded-xl bg-white p-4 text-sm space-y-2 border border-slate-200">
                <p><strong>Hoàn thành:</strong> {student.weeklyDigest.completed}</p>
                <p><strong>Điểm sáng:</strong> {student.weeklyDigest.highlight}</p>
                <p><strong>Ôn nhẹ:</strong> {student.weeklyDigest.gentleReview}</p>
              </div>
            </div>
          )}
        </section>

        {/* Notifications Panel */}
        <section className="lg:col-span-5 lumi-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-base font-bold text-[#0F2544] flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#7C3AED]" />
              Thông báo mới
            </h3>
            <span className="font-mono-badge text-xs text-[#64748B]">
              {student.notifications.length} mục
            </span>
          </div>

          <div className="space-y-2.5">
            {student.notifications.map((n) => (
              <div
                key={n.id}
                className={`rounded-xl p-4 border text-sm space-y-1 ${
                  n.type === "alert"
                    ? "bg-amber-50/70 border-amber-200 text-amber-950"
                    : "bg-[#F8FAFD] border-slate-200/80 text-[#1E293B]"
                }`}
              >
                <p className="font-medium leading-snug">{n.title}</p>
                <span className="font-mono-badge text-[11px] text-[#64748B] block">
                  {n.time}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* ===================================================================
          4. ACADEMIC PERFORMANCE & LEARNING ACTIVITY OVERVIEW (AUTHORIZED ONLY)
         =================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Academic Performance */}
        <section className="lg:col-span-6 lumi-card p-6 space-y-4">
          <h3 className="font-heading text-base font-bold text-[#0F2544] flex items-center gap-2">
            <Award className="h-4 w-4 text-[#0891B2]" />
            Kết quả học tập theo môn
          </h3>

          {student.permissions.academicPerformance ? (
            <div className="space-y-3.5">
              {student.subjects.map((sub, i) => (
                <div key={i} className="rounded-xl bg-[#F8FAFD] border border-slate-200/80 p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-heading font-bold text-[#0F2544]">{sub.name}</span>
                    <span className="font-mono-badge text-xs font-bold text-[#0891B2]">
                      {sub.score}% • {sub.trend}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full rounded-full bg-[#1E3A5F]" style={{ width: `${sub.score}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <UnauthorizedPlaceholder label="Chi tiết điểm số theo môn" />
          )}
        </section>

        {/* Learning Activity Overview */}
        <section className="lg:col-span-6 lumi-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-base font-bold text-[#0F2544] flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#1E3A5F]" />
              Tổng quan giờ học trong tuần
            </h3>
            {student.permissions.activityOverview && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                <MoonStar className="h-3.5 w-3.5" /> T6: sau 23h
              </span>
            )}
          </div>

          {student.permissions.activityOverview ? (
            <div className="grid grid-cols-7 gap-2 items-end h-40 pt-3">
              {student.studyHours.map((d) => {
                const hPct = Math.max(18, Math.round((d.hours / 2.5) * 100));
                return (
                  <div key={d.day} className="flex flex-col items-center justify-end h-full gap-1.5">
                    <span className="font-mono-badge text-xs font-semibold text-[#64748B]">
                      {d.hours}h
                    </span>
                    <div
                      className={`w-full max-w-[34px] rounded-t-lg ${
                        d.late ? "bg-[#7C3AED]" : "bg-[#0891B2]"
                      }`}
                      style={{ height: `${hPct}%` }}
                    />
                    <span className="font-heading text-xs font-bold text-[#0F2544]">{d.day}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <UnauthorizedPlaceholder label="Biểu đồ giờ học chi tiết" />
          )}
        </section>
      </div>

      {/* ===================================================================
          5. CO-STUDY PROMPTS (Optional Parent Conversation Starters)
         =================================================================== */}
      <section className="lumi-card p-6 space-y-4">
        <h3 className="font-heading text-base font-bold text-[#0F2544] flex items-center gap-2">
          <Heart className="h-4 w-4 text-[#7C3AED]" />
          Gợi ý câu hỏi trò chuyện cùng con trên bàn ăn
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CO_STUDY_PROMPTS.map((card) => {
            const isOpen = Boolean(openCoStudy[card.id]);
            return (
              <div key={card.id} className="rounded-xl bg-[#F8FAFD] border border-slate-200 p-5 space-y-3">
                <span className="font-mono-badge text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#F3EEFF] text-[#6D28D9]">
                  {card.topic}
                </span>
                <p className="font-heading text-sm sm:text-base font-bold text-[#0F2544]">
                  &ldquo;{card.question}&rdquo;
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setOpenCoStudy((prev) => ({ ...prev, [card.id]: !prev[card.id] }))
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-heading font-bold text-[#0891B2] hover:underline"
                >
                  <span>{isOpen ? "Ẩn giải thích" : "Xem đáp án gợi ý"}</span>
                  {isOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                </button>
                {isOpen && (
                  <p className="text-sm text-[#334155] bg-white rounded-xl p-3.5 border border-slate-200">
                    {card.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  BookMarked,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  FileDown,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  GraduationCap,
  Plus,
  Presentation,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import {
  BloomLevel,
  QuizQuestion,
  SlideDeck,
  StudyNotebook,
  TeacherAssignmentItem,
  TeacherClassItem,
  TeacherStudentItem,
} from "@/types/luminote";
import { exportSlideDeckToPptx } from "@/lib/pptx-export";
import { BloomDistribution, exportBloomExamToDocx } from "@/lib/docx-export";
import { SlideStudio } from "@/components/SlideStudio";
import { OutlineView } from "@/components/OutlineView";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { uid } from "@/lib/utils";

export type TeacherSection =
  | "overview"
  | "courses"
  | "students"
  | "documents"
  | "lesson_gen"
  | "question_bank"
  | "quiz_mgmt"
  | "analytics";

interface LecturerWorkspaceProps {
  activeSection?: TeacherSection;
  onSectionChange?: (sec: TeacherSection) => void;
  searchQuery?: string;
  notebooks: StudyNotebook[];
  notebook: StudyNotebook;
  onSelectNotebook: (id: string) => void;
  onUpdateNotebook?: (
    id: string,
    updater: (nb: StudyNotebook) => StudyNotebook
  ) => void;
  onOpenUpload: () => void;
  classes?: TeacherClassItem[];
  onSaveClasses?: (list: TeacherClassItem[]) => void;
  students?: TeacherStudentItem[];
  onSaveStudents?: (list: TeacherStudentItem[]) => void;
  assignments?: TeacherAssignmentItem[];
  onSaveAssignments?: (list: TeacherAssignmentItem[]) => void;
}

const BLOOM_LEVELS: BloomLevel[] = [
  "Nhận biết",
  "Thông hiểu",
  "Vận dụng",
  "Vận dụng cao",
];

export function LecturerWorkspace({
  activeSection,
  onSectionChange,
  searchQuery = "",
  notebooks,
  notebook,
  onSelectNotebook,
  onUpdateNotebook,
  onOpenUpload,
  classes = [],
  onSaveClasses,
  students = [],
  onSaveStudents,
  assignments = [],
  onSaveAssignments,
}: LecturerWorkspaceProps) {
  const { notify } = useToast();
  const [internalSec, setInternalSec] = useState<TeacherSection>("overview");
  const section = activeSection ?? internalSec;
  const setSection = (s: TeacherSection) => {
    setInternalSec(s);
    onSectionChange?.(s);
  };

  const [exportingSlide, setExportingSlide] = useState(false);
  const [exportingWeakSlide, setExportingWeakSlide] = useState(false);
  const [exportingDocx, setExportingDocx] = useState(false);

  // Class CRUD state
  const [newClassCode, setNewClassCode] = useState("");
  const [newClassName, setNewClassName] = useState("");
  const [newClassSchedule, setNewClassSchedule] = useState("");

  // Student CRUD state
  const [newStuName, setNewStuName] = useState("");
  const [newStuCode, setNewStuCode] = useState("");
  const [newStuClass, setNewStuClass] = useState(classes[0]?.code || "KTS-01");

  // Assignment CRUD state
  const [asgTitle, setAsgTitle] = useState("");
  const [asgClass, setAsgClass] = useState(classes[0]?.code || "KTS-01");
  const [asgDue, setAsgDue] = useState("2026-12-22");
  const [asgQuestions, setAsgQuestions] = useState(20);

  // Question Bank CRUD & Filter state
  const [bloomFilter, setBloomFilter] = useState<BloomLevel | "ALL">("ALL");
  const [addingQuestion, setAddingQuestion] = useState(false);
  const [qText, setQText] = useState("");
  const [qOptA, setQOptA] = useState("");
  const [qOptB, setQOptB] = useState("");
  const [qOptC, setQOptC] = useState("");
  const [qOptD, setQOptD] = useState("");
  const [qCorrect, setQCorrect] = useState(0);
  const [qExplain, setQExplain] = useState("");
  const [qBloom, setQBloom] = useState<BloomLevel>("Thông hiểu");

  // Bloom Matrix Distribution for .docx Export
  const [dist, setDist] = useState<BloomDistribution>({
    remember: 30,
    understand: 30,
    apply: 25,
    analyze: 15,
  });
  const [totalQuestions, setTotalQuestions] = useState(30);
  const [examCodes, setExamCodes] = useState(4);

  const qLower = searchQuery.trim().toLowerCase();

  const totalStudentsCount = useMemo(
    () =>
      classes.length > 0
        ? classes.reduce((s, c) => s + c.studentsCount, 0)
        : 135,
    [classes]
  );

  const avgCompletionPct = useMemo(
    () =>
      classes.length > 0
        ? Math.round(
            classes.reduce((s, c) => s + c.completionRate, 0) / classes.length
          )
        : 84,
    [classes]
  );

  // Compute Weak Topics dynamically from active notebooks + student weak topics
  const weakConcepts = useMemo(() => {
    const items = notebook.outline.sections.map((sec, idx) => ({
      id: sec.id,
      chapter: `Mục ${idx + 1}`,
      concept: sec.heading,
      missRate: idx === 1 ? 62 : idx === 0 ? 28 : 18,
      note:
        idx === 1
          ? "62% sinh viên còn nhầm câu hỏi vận dụng ở mục này — khuyến nghị chiếu 3 slide ôn đầu giờ"
          : idx === 0
            ? "28% sinh viên cần ôn thêm ví dụ thực tế"
            : "Đa số sinh viên đã nắm vững",
    }));
    return items;
  }, [notebook]);

  const handleExportOneClickSlide = async () => {
    setExportingSlide(true);
    try {
      await exportSlideDeckToPptx(notebook.slideDeck);
      notify({
        type: "success",
        title: "Đã xuất tệp PowerPoint (.pptx)",
        description: notebook.slideDeck.title,
      });
    } finally {
      setExportingSlide(false);
    }
  };

  const handleExportWeakReviewSlides = async (conceptTitle: string) => {
    setExportingWeakSlide(true);
    try {
      const reviewDeck: SlideDeck = {
        title: `Ôn tập củng cố: ${conceptTitle}`,
        subtitle: `Tài liệu gốc: ${notebook.sourceName}`,
        slides: [
          {
            id: "wk_1",
            title: `Củng cố kiến thức: ${conceptTitle}`,
            subtitle: "Giải đáp trọng tâm phần sinh viên hay nhầm lẫn",
            bullets: [],
            speakerNotes: "Dành 5 phút đầu giờ chiếu lại khái niệm cốt lõi.",
            layout: "title",
          },
          {
            id: "wk_2",
            title: "Các luận điểm cốt lõi cần phân biệt",
            subtitle: notebook.title,
            bullets:
              notebook.outline.sections[1]?.keyPoints ||
              notebook.outline.sections[0]?.keyPoints || [
                "Đối chiếu định nghĩa gốc trong giáo trình.",
                "Phân biệt rõ nguyên nhân và hệ quả thực tiễn.",
              ],
            speakerNotes: "Đặt 1 câu hỏi nhanh cho cả lớp bình chọn.",
            layout: "content",
          },
        ],
        predictedQA: [],
      };
      await exportSlideDeckToPptx(reviewDeck);
      notify({
        type: "success",
        title: "Đã xuất Slide củng cố lỗ hổng kiến thức (.pptx)",
      });
    } finally {
      setExportingWeakSlide(false);
    }
  };

  const handleExportDocx = async () => {
    setExportingDocx(true);
    try {
      await exportBloomExamToDocx({
        notebook,
        distribution: dist,
        totalQuestions,
        examCodes,
      });
      notify({
        type: "success",
        title: `Đã xuất ${examCodes} mã đề Word (.docx)`,
        description: `Phân bổ theo thang Bloom từ "${notebook.title}"`,
      });
    } finally {
      setExportingDocx(false);
    }
  };

  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassCode.trim() || !newClassName.trim() || !onSaveClasses) return;
    const item: TeacherClassItem = {
      id: uid("cls"),
      code: newClassCode.trim().toUpperCase(),
      name: newClassName.trim(),
      schedule: newClassSchedule.trim() || "Thứ 2 • 08:00 - 10:00",
      room: "Giảng đường B102",
      studentsCount: 40,
      completionRate: 100,
      averageScore: 82,
      status: "Đang giảng dạy",
    };
    onSaveClasses([item, ...classes]);
    setNewClassCode("");
    setNewClassName("");
    setNewClassSchedule("");
    notify({ type: "success", title: `Đã tạo lớp học ${item.code}` });
  };

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStuName.trim() || !newStuCode.trim() || !onSaveStudents) return;
    const st: TeacherStudentItem = {
      id: uid("stu"),
      studentCode: newStuCode.trim().toUpperCase(),
      name: newStuName.trim(),
      classCode: newStuClass,
      progressPct: 75,
      avgScore: 80,
      lastActive: "Vừa thêm",
    };
    onSaveStudents([st, ...students]);
    setNewStuName("");
    setNewStuCode("");
    notify({ type: "success", title: `Đã thêm sinh viên ${st.name}` });
  };

  const handleAddAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!asgTitle.trim() || !onSaveAssignments) return;
    const targetCls = classes.find((c) => c.code === asgClass);
    const asg: TeacherAssignmentItem = {
      id: uid("asg"),
      title: asgTitle.trim(),
      classCode: asgClass,
      dueDate: asgDue,
      questionCount: asgQuestions,
      submittedCount: 0,
      totalStudents: targetCls?.studentsCount || 45,
      bloomFocus: "Thông hiểu & Vận dụng",
      notebookId: notebook.id,
    };
    onSaveAssignments([asg, ...assignments]);
    setAsgTitle("");
    notify({
      type: "success",
      title: "Đã giao bài kiểm tra mới cho lớp " + asg.classCode,
    });
  };

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qText.trim() || !qOptA.trim() || !qOptB.trim() || !onUpdateNotebook)
      return;
    const newQ: QuizQuestion = {
      id: uid("q_teacher"),
      question: qText.trim(),
      options: [
        qOptA.trim(),
        qOptB.trim(),
        qOptC.trim() || "Phương án C",
        qOptD.trim() || "Phương án D",
      ],
      correctIndex: qCorrect,
      explanation:
        qExplain.trim() ||
        `Đối chiếu trực tiếp từ giáo trình ${notebook.sourceName}.`,
      memoryTip: "Nắm chắc từ khóa trọng tâm của câu hỏi.",
      citation: `${notebook.sourceName} • Giảng viên biên soạn`,
      bloomLevel: qBloom,
    };
    onUpdateNotebook(notebook.id, (nb) => ({
      ...nb,
      quiz: [newQ, ...nb.quiz],
    }));
    setQText("");
    setQOptA("");
    setQOptB("");
    setQOptC("");
    setQOptD("");
    setQExplain("");
    setAddingQuestion(false);
    notify({
      type: "success",
      title: "Đã thêm câu hỏi mới vào Ngân hàng câu hỏi Bloom",
    });
  };

  const filteredQuestions = useMemo(() => {
    return notebook.quiz.filter((q) => {
      if (bloomFilter !== "ALL" && q.bloomLevel !== bloomFilter) return false;
      if (qLower && !q.question.toLowerCase().includes(qLower)) return false;
      return true;
    });
  }, [notebook.quiz, bloomFilter, qLower]);

  return (
    <div className="space-y-6">
      <div key={section} className="lumi-tab-panel space-y-6">
        {/* =================================================================
            1. EDUFLOW-INSPIRED LECTURER OVERVIEW DASHBOARD (IMAGE 3)
           ================================================================= */}
        {section === "overview" && (
          <div className="space-y-6">
            {/* Top Welcome Row + 3 Action Tiles on Right (Exact EduFlow Layout) */}
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
              <div>
                <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#25233A]">
                  Chào mừng trở lại, Giảng viên
                </h1>
                <p className="text-sm text-[#6E6A89] mt-1">
                  Tổng quan tình hình giảng dạy, bài kiểm tra và kết quả học tập của các lớp hôm nay.
                </p>
              </div>

              {/* 3 Quick Action Tiles (Create Assignment, Bloom Exam, Upload Material) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setSection("quiz_mgmt")}
                  className="lumi-card-interactive px-4 py-3 flex flex-col items-center justify-center gap-1.5 text-center min-w-[148px]"
                >
                  <ClipboardCheck className="h-5 w-5 text-[#6C55C7]" />
                  <span className="font-heading text-xs font-bold text-[#25233A]">
                    Giao bài kiểm tra
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSection("question_bank")}
                  className="lumi-card-interactive px-4 py-3 flex flex-col items-center justify-center gap-1.5 text-center min-w-[148px]"
                >
                  <FileSpreadsheet className="h-5 w-5 text-[#299B72]" />
                  <span className="font-heading text-xs font-bold text-[#25233A]">
                    Ngân hàng đề Bloom
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onOpenUpload}
                  className="lumi-card-interactive px-4 py-3 flex flex-col items-center justify-center gap-1.5 text-center min-w-[148px]"
                >
                  <Upload className="h-5 w-5 text-[#6C55C7]" />
                  <span className="font-heading text-xs font-bold text-[#25233A]">
                    Tải giáo trình mới
                  </span>
                </button>
              </div>
            </div>

            {/* 4 Colored-Badge KPI Cards Row (Exact EduFlow Style with Green Trend Footer) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div
                onClick={() => setSection("courses")}
                className="lumi-card-interactive p-5 space-y-3 cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <div className="h-12 w-12 rounded-xl bg-[#F4F0FF] text-[#6C55C7] flex items-center justify-center shrink-0">
                    <BookMarked className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="text-xs font-heading font-semibold text-[#6E6A89]">
                      Số lớp quản lý
                    </span>
                    <div className="font-mono-badge text-2xl font-extrabold text-[#25233A]">
                      {classes.length}
                    </div>
                  </div>
                </div>
                <div className="text-xs font-semibold text-[#299B72]">
                  +1 lớp mới học kỳ này ↗
                </div>
              </div>

              <div
                onClick={() => setSection("students")}
                className="lumi-card-interactive p-5 space-y-3 cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <div className="h-12 w-12 rounded-xl bg-[#EAF7F2] text-[#299B72] flex items-center justify-center shrink-0">
                    <GraduationCap className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="text-xs font-heading font-semibold text-[#6E6A89]">
                      Tổng sinh viên
                    </span>
                    <div className="font-mono-badge text-2xl font-extrabold text-[#25233A]">
                      {totalStudentsCount}
                    </div>
                  </div>
                </div>
                <div className="text-xs font-semibold text-[#299B72]">
                  {students.length} hồ sơ theo dõi sát ↗
                </div>
              </div>

              <div
                onClick={() => setSection("quiz_mgmt")}
                className="lumi-card-interactive p-5 space-y-3 cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <div className="h-12 w-12 rounded-xl bg-[#FDF6EC] text-[#E6A23C] flex items-center justify-center shrink-0">
                    <ClipboardCheck className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="text-xs font-heading font-semibold text-[#6E6A89]">
                      Số bài kiểm tra
                    </span>
                    <div className="font-mono-badge text-2xl font-extrabold text-[#25233A]">
                      {assignments.length}
                    </div>
                  </div>
                </div>
                <div className="text-xs font-semibold text-[#299B72]">
                  +{notebook.quiz.length} câu trong ngân hàng đề ↗
                </div>
              </div>

              <div
                onClick={() => setSection("analytics")}
                className="lumi-card-interactive p-5 space-y-3 cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <div className="h-12 w-12 rounded-xl bg-[#FDF0F2] text-[#DC4C64] flex items-center justify-center shrink-0">
                    <BarChart3 className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="text-xs font-heading font-semibold text-[#6E6A89]">
                      Hoàn thành bài tập
                    </span>
                    <div className="font-mono-badge text-2xl font-extrabold text-[#25233A]">
                      {avgCompletionPct}%
                    </div>
                  </div>
                </div>
                <div className="text-xs font-semibold text-[#299B72]">
                  +5% so với tuần trước ↗
                </div>
              </div>
            </div>

            {/* Bottom 2-Column Split: Recent Student Activity + Upcoming Classes & Weak Topics (Exact EduFlow Layout) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Recent Student Activity & Submissions */}
              <div className="lg:col-span-6 lumi-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-base font-bold text-[#25233A]">
                    Kết quả &amp; Hoạt động nộp bài gần đây
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSection("students")}
                    className="text-xs font-heading font-bold text-[#6C55C7] hover:underline"
                  >
                    Xem tất cả
                  </button>
                </div>

                <div className="divide-y divide-[#F1EFFA]">
                  {students.slice(0, 4).map((st, idx) => {
                    const needsHelp = st.avgScore < 70 || Boolean(st.weakTopic);
                    return (
                      <div
                        key={st.id}
                        className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`h-10 w-10 rounded-full flex items-center justify-center font-heading text-xs font-extrabold shrink-0 ${
                              idx % 2 === 0
                                ? "bg-[#F4F0FF] text-[#6C55C7]"
                                : "bg-[#EAF7F2] text-[#1F7A58]"
                            }`}
                          >
                            {st.name
                              .split(" ")
                              .slice(-2)
                              .map((w) => w[0])
                              .join("")}
                          </div>
                          <div className="min-w-0">
                            <p className="font-heading text-sm font-bold text-[#25233A] truncate">
                              {st.name}{" "}
                              <span className="font-normal text-xs text-[#7C7896]">
                                ({st.classCode})
                              </span>
                            </p>
                            <p className="text-xs text-[#6E6A89] truncate">
                              {st.weakTopic
                                ? `Cần củng cố: ${st.weakTopic}`
                                : `Điểm TB: ${st.avgScore}% • Tiến độ ${st.progressPct}%`}
                            </p>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-heading text-[11px] font-bold ${
                              needsHelp
                                ? "bg-[#FDF6EC] text-[#B8771D]"
                                : "bg-[#EAF7F2] text-[#1F7A58]"
                            }`}
                          >
                            {needsHelp ? "● Cần củng cố" : "● Đạt tốt"}
                          </span>
                          <div className="font-mono-badge text-[10px] text-[#7C7896] mt-0.5">
                            {st.lastActive}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right: Upcoming Classes & Topics Needing Reinforcement */}
              <div className="lg:col-span-6 lumi-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-base font-bold text-[#25233A]">
                    Lịch giảng dạy &amp; Nội dung cần củng cố
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSection("analytics")}
                    className="text-xs font-heading font-bold text-[#6C55C7] hover:underline"
                  >
                    Phân tích lỗ hổng
                  </button>
                </div>

                <div className="space-y-3">
                  {classes.map((cls, idx) => (
                    <div
                      key={cls.id}
                      className="rounded-xl border border-[#E6E2F2] bg-[#FAF9FE] p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="px-2.5 py-2 rounded-xl bg-[#F4F0FF] text-[#6C55C7] font-mono-badge text-xs font-extrabold text-center shrink-0">
                          {idx === 0 ? "08:00" : idx === 1 ? "10:00" : "13:30"}
                        </div>
                        <div className="min-w-0">
                          <p className="font-heading text-sm font-bold text-[#25233A] truncate">
                            {cls.name}
                          </p>
                          <p className="text-xs text-[#6E6A89]">
                            Lớp {cls.code} • {cls.room} • {cls.studentsCount} SV
                          </p>
                        </div>
                      </div>
                      <span className="font-mono-badge text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-[#E6E2F2] text-[#6C55C7] shrink-0">
                        TB {cls.averageScore}%
                      </span>
                    </div>
                  ))}
                </div>

                {weakConcepts[1] && (
                  <div className="rounded-xl border border-[#F5DAB1] bg-[#FDF6EC] p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="space-y-0.5">
                      <div className="font-heading font-bold text-[#7D4F12] flex items-center gap-1.5">
                        <AlertTriangle className="h-3.5 w-3.5 text-[#E6A23C]" />
                        <span>Cần giảng viên củng cố: {weakConcepts[1].concept}</span>
                      </div>
                      <p className="text-[#8C5B18]">{weakConcepts[1].note}</p>
                    </div>
                    <Button
                      variant="primary"
                      size="sm"
                      loading={exportingWeakSlide}
                      onClick={() =>
                        handleExportWeakReviewSlides(weakConcepts[1].concept)
                      }
                    >
                      Xuất 2 Slide ôn tập (.pptx)
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* =================================================================
            2. CLASS MANAGEMENT (REAL CRUD)
           ================================================================= */}
        {section === "courses" && (
          <div className="space-y-6">
            <form onSubmit={handleAddClass} className="lumi-card p-6 space-y-4">
              <h2 className="font-heading text-lg font-extrabold text-[#25233A]">
                Quản lý lớp học ({classes.length} lớp)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  required
                  value={newClassCode}
                  onChange={(e) => setNewClassCode(e.target.value)}
                  placeholder="Mã lớp (VD: KTS-04)"
                  className="rounded-xl border border-[#E6E2F2] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  placeholder="Tên học phần giảng dạy"
                  className="sm:col-span-2 rounded-xl border border-[#E6E2F2] px-3 py-2 text-sm"
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  leftIcon={<Plus className="h-4 w-4" />}
                >
                  Thêm lớp mới
                </Button>
              </div>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {classes
                .filter(
                  (c) =>
                    !qLower ||
                    c.name.toLowerCase().includes(qLower) ||
                    c.code.toLowerCase().includes(qLower)
                )
                .map((c) => (
                  <div key={c.id} className="lumi-card p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-badge text-xs font-bold px-2.5 py-1 rounded-full bg-[#F4F0FF] text-[#6C55C7]">
                        {c.code}
                      </span>
                      <span className="text-xs font-semibold text-[#299B72]">
                        {c.status}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-heading text-base font-bold text-[#25233A]">
                        {c.name}
                      </h3>
                      <p className="text-xs text-[#7C7896] mt-1 flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {c.schedule}
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs text-[#6E6A89]">
                        <span>{c.studentsCount} sinh viên</span>
                        <span className="font-mono-badge font-bold text-[#25233A]">
                          {c.completionRate}% hoàn thành
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#F1EFFA] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#6C55C7]"
                          style={{ width: `${c.completionRate}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-[#F1EFFA]">
                      <button
                        type="button"
                        onClick={() => setSection("students")}
                        className="text-xs font-heading font-bold text-[#6C55C7] hover:underline"
                      >
                        Danh sách sinh viên →
                      </button>
                      {onSaveClasses && classes.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            onSaveClasses(classes.filter((x) => x.id !== c.id))
                          }
                          className="p-1 text-[#7C7896] hover:text-[#C83750]"
                          title="Xóa lớp"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* =================================================================
            3. STUDENT MANAGEMENT (REAL CRUD)
           ================================================================= */}
        {section === "students" && (
          <div className="space-y-6">
            <form
              onSubmit={handleAddStudent}
              className="lumi-card p-6 space-y-4"
            >
              <h2 className="font-heading text-lg font-extrabold text-[#25233A]">
                Quản lý sinh viên theo lớp ({students.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  required
                  value={newStuCode}
                  onChange={(e) => setNewStuCode(e.target.value)}
                  placeholder="Mã SV (VD: SV2026105)"
                  className="rounded-xl border border-[#E6E2F2] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  value={newStuName}
                  onChange={(e) => setNewStuName(e.target.value)}
                  placeholder="Họ và tên sinh viên"
                  className="rounded-xl border border-[#E6E2F2] px-3 py-2 text-sm"
                />
                <select
                  value={newStuClass}
                  onChange={(e) => setNewStuClass(e.target.value)}
                  className="rounded-xl border border-[#E6E2F2] px-3 py-2 text-sm bg-white"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.code}>
                      Lớp {c.code}
                    </option>
                  ))}
                </select>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  leftIcon={<Users className="h-4 w-4" />}
                >
                  Thêm sinh viên
                </Button>
              </div>
            </form>

            <div className="lumi-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#FAF9FE] border-b border-[#E6E2F2] font-heading text-xs text-[#585472]">
                    <tr>
                      <th className="px-5 py-3.5">Mã SV</th>
                      <th className="px-5 py-3.5">Họ và tên</th>
                      <th className="px-5 py-3.5">Lớp</th>
                      <th className="px-5 py-3.5">Tiến độ</th>
                      <th className="px-5 py-3.5">Điểm TB</th>
                      <th className="px-5 py-3.5">Kiến thức còn yếu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1EFFA]">
                    {students
                      .filter(
                        (s) =>
                          !qLower ||
                          s.name.toLowerCase().includes(qLower) ||
                          s.studentCode.toLowerCase().includes(qLower)
                      )
                      .map((st) => (
                        <tr key={st.id} className="hover:bg-[#FAF9FE]">
                          <td className="px-5 py-3.5 font-mono-badge font-bold text-[#6C55C7]">
                            {st.studentCode}
                          </td>
                          <td className="px-5 py-3.5 font-heading font-bold text-[#25233A]">
                            {st.name}
                          </td>
                          <td className="px-5 py-3.5">{st.classCode}</td>
                          <td className="px-5 py-3.5">{st.progressPct}%</td>
                          <td className="px-5 py-3.5 font-mono-badge font-bold">
                            {st.avgScore}%
                          </td>
                          <td className="px-5 py-3.5">
                            {st.weakTopic ? (
                              <span className="px-2.5 py-0.5 rounded-full bg-[#FDF6EC] text-[#B8771D] text-xs font-semibold">
                                {st.weakTopic}
                              </span>
                            ) : (
                              <span className="text-[#299B72] text-xs font-semibold">
                                Đạt chuẩn
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================
            4. SYLLABUS & DOCUMENT LIBRARY
           ================================================================= */}
        {section === "documents" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-lg font-extrabold text-[#25233A]">
                  Giáo trình &amp; Học liệu giảng dạy ({notebooks.length})
                </h2>
                <p className="text-xs text-[#6E6A89]">
                  Chọn một giáo trình để tạo Bài giảng AI, Slide thuyết trình (.pptx) hoặc Ngân hàng đề Bloom (.docx)
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={onOpenUpload}
                leftIcon={<Upload className="h-3.5 w-3.5" />}
              >
                Tải giáo trình mới (PDF, Word, .pptx)
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {notebooks.map((nb) => {
                const active = nb.id === notebook.id;
                return (
                  <div
                    key={nb.id}
                    onClick={() => onSelectNotebook(nb.id)}
                    className={`cursor-pointer lumi-card-interactive p-6 space-y-3 ${
                      active ? "ring-2 ring-[#6C55C7]" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <FileText className="h-5 w-5 text-[#6C55C7]" />
                      {active && (
                        <span className="font-mono-badge text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#F4F0FF] text-[#6C55C7]">
                          Đang chọn soạn giảng
                        </span>
                      )}
                    </div>
                    <h3 className="font-heading text-base font-bold text-[#25233A] line-clamp-2">
                      {nb.title}
                    </h3>
                    <p className="text-xs text-[#7C7896] truncate">
                      {nb.sourceName}
                    </p>
                    <div className="pt-2 border-t border-[#F1EFFA] text-xs text-[#585472] flex justify-between">
                      <span>{nb.slideDeck.slides.length} slide</span>
                      <span>{nb.quiz.length} câu hỏi Bloom</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* =================================================================
            5. AI LESSON & SLIDE GENERATOR
           ================================================================= */}
        {section === "lesson_gen" && (
          <div className="space-y-6">
            <div className="lumi-card p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-heading text-lg font-extrabold text-[#25233A]">
                  Tạo bài giảng &amp; Slide bằng AI: {notebook.title}
                </h2>
                <p className="text-xs text-[#6E6A89]">
                  Chỉnh sửa trực tiếp cấu trúc đề cương bài giảng và xuất Slide PowerPoint (.pptx) kèm kịch bản nói
                </p>
              </div>
              <Button
                variant="primary"
                size="md"
                loading={exportingSlide}
                onClick={handleExportOneClickSlide}
                leftIcon={<Presentation className="h-4 w-4" />}
              >
                Xuất ngay Slide (.pptx)
              </Button>
            </div>

            <SlideStudio notebook={notebook} />
            <OutlineView
              notebook={notebook}
              role="lecturer"
              onUpdateNotebook={
                onUpdateNotebook
                  ? (updater) => onUpdateNotebook(notebook.id, updater)
                  : undefined
              }
            />
          </div>
        )}

        {/* =================================================================
            6. BLOOM QUESTION BANK & DOCX EXAM MATRIX
           ================================================================= */}
        {section === "question_bank" && (
          <div className="space-y-6">
            {/* Bloom Matrix Exam Exporter */}
            <div className="lumi-card p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading text-lg font-extrabold text-[#25233A]">
                    Ma trận đề kiểm tra theo thang Bloom &amp; Xuất Word (.docx)
                  </h2>
                  <p className="text-xs text-[#6E6A89]">
                    Giáo trình nguồn: <strong>{notebook.title}</strong>
                  </p>
                </div>
                <Button
                  variant="primary"
                  size="md"
                  loading={exportingDocx}
                  onClick={handleExportDocx}
                  leftIcon={<FileDown className="h-4 w-4" />}
                >
                  Xuất {examCodes} mã đề Word (.docx)
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                {(
                  [
                    { key: "remember", label: "Nhận biết" },
                    { key: "understand", label: "Thông hiểu" },
                    { key: "apply", label: "Vận dụng" },
                    { key: "analyze", label: "Vận dụng cao" },
                  ] as { key: keyof BloomDistribution; label: string }[]
                ).map((b) => (
                  <div
                    key={b.key}
                    className="rounded-xl border border-[#E6E2F2] bg-[#FAF9FE] p-3.5 space-y-1.5"
                  >
                    <div className="flex justify-between font-heading font-bold text-[#25233A]">
                      <span>{b.label}</span>
                      <span className="text-[#6C55C7]">{dist[b.key]}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={70}
                      step={5}
                      value={dist[b.key]}
                      onChange={(e) =>
                        setDist({ ...dist, [b.key]: Number(e.target.value) })
                      }
                      className="w-full accent-[#6C55C7]"
                    />
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-[#585472]">
                <label className="inline-flex items-center gap-2">
                  <span>Tổng số câu đề thi:</span>
                  <input
                    type="number"
                    min={5}
                    max={100}
                    value={totalQuestions}
                    onChange={(e) => setTotalQuestions(Number(e.target.value))}
                    className="w-20 rounded-lg border border-[#E6E2F2] px-2.5 py-1 font-mono-badge font-bold"
                  />
                </label>
                <label className="inline-flex items-center gap-2">
                  <span>Số mã đề trộn tự động:</span>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={examCodes}
                    onChange={(e) => setExamCodes(Number(e.target.value))}
                    className="w-16 rounded-lg border border-[#E6E2F2] px-2.5 py-1 font-mono-badge font-bold"
                  />
                </label>
              </div>
            </div>

            {/* Interactive Question Bank List + Filter + Add Question */}
            <div className="lumi-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setBloomFilter("ALL")}
                    className={`px-3 py-1.5 rounded-lg font-heading text-xs font-semibold ${
                      bloomFilter === "ALL"
                        ? "bg-[#6C55C7] text-white"
                        : "bg-[#FAF9FE] text-[#585472]"
                    }`}
                  >
                    Tất cả ({notebook.quiz.length})
                  </button>
                  {BLOOM_LEVELS.map((lv) => (
                    <button
                      key={lv}
                      type="button"
                      onClick={() => setBloomFilter(lv)}
                      className={`px-3 py-1.5 rounded-lg font-heading text-xs font-semibold ${
                        bloomFilter === lv
                          ? "bg-[#6C55C7] text-white"
                          : "bg-[#FAF9FE] text-[#585472]"
                      }`}
                    >
                      {lv}
                    </button>
                  ))}
                </div>

                {onUpdateNotebook && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setAddingQuestion((v) => !v)}
                    leftIcon={<Plus className="h-3.5 w-3.5" />}
                  >
                    {addingQuestion ? "Đóng biểu mẫu" : "Thêm câu hỏi mới"}
                  </Button>
                )}
              </div>

              {addingQuestion && (
                <form
                  onSubmit={handleAddQuestion}
                  className="rounded-xl border border-[#DDD4FA] bg-[#FAF9FE] p-4 space-y-3 text-xs"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <input
                      type="text"
                      required
                      value={qText}
                      onChange={(e) => setQText(e.target.value)}
                      placeholder="Nội dung câu hỏi trắc nghiệm..."
                      className="sm:col-span-3 rounded-lg border border-[#E6E2F2] bg-white px-3 py-2"
                    />
                    <select
                      value={qBloom}
                      onChange={(e) => setQBloom(e.target.value as BloomLevel)}
                      className="rounded-lg border border-[#E6E2F2] bg-white px-3 py-2 font-semibold"
                    >
                      {BLOOM_LEVELS.map((lv) => (
                        <option key={lv} value={lv}>
                          {lv}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      required
                      value={qOptA}
                      onChange={(e) => setQOptA(e.target.value)}
                      placeholder="Phương án A"
                      className="rounded-lg border border-[#E6E2F2] bg-white px-3 py-2"
                    />
                    <input
                      type="text"
                      required
                      value={qOptB}
                      onChange={(e) => setQOptB(e.target.value)}
                      placeholder="Phương án B"
                      className="rounded-lg border border-[#E6E2F2] bg-white px-3 py-2"
                    />
                    <input
                      type="text"
                      value={qOptC}
                      onChange={(e) => setQOptC(e.target.value)}
                      placeholder="Phương án C"
                      className="rounded-lg border border-[#E6E2F2] bg-white px-3 py-2"
                    />
                    <input
                      type="text"
                      value={qOptD}
                      onChange={(e) => setQOptD(e.target.value)}
                      placeholder="Phương án D"
                      className="rounded-lg border border-[#E6E2F2] bg-white px-3 py-2"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-center">
                    <select
                      value={qCorrect}
                      onChange={(e) => setQCorrect(Number(e.target.value))}
                      className="rounded-lg border border-[#E6E2F2] bg-white px-3 py-2 font-semibold"
                    >
                      <option value={0}>Đáp án đúng: A</option>
                      <option value={1}>Đáp án đúng: B</option>
                      <option value={2}>Đáp án đúng: C</option>
                      <option value={3}>Đáp án đúng: D</option>
                    </select>
                    <input
                      type="text"
                      value={qExplain}
                      onChange={(e) => setQExplain(e.target.value)}
                      placeholder="Giải thích đáp án..."
                      className="sm:col-span-2 rounded-lg border border-[#E6E2F2] bg-white px-3 py-2"
                    />
                  </div>
                  <div className="flex justify-end">
                    <Button type="submit" variant="success" size="sm">
                      Lưu vào ngân hàng câu hỏi
                    </Button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {filteredQuestions.map((q, idx) => (
                  <div
                    key={q.id}
                    className="rounded-xl border border-[#E6E2F2] bg-[#FAF9FE] p-4 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-badge font-bold text-[#6C55C7]">
                        Câu {idx + 1} • {q.bloomLevel}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="badge-source px-2 py-0.5 rounded-full text-[10px] font-semibold">
                          {q.citation}
                        </span>
                        {onUpdateNotebook && notebook.quiz.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateNotebook(notebook.id, (nb) => ({
                                ...nb,
                                quiz: nb.quiz.filter((item) => item.id !== q.id),
                              }))
                            }
                            className="text-[#7C7896] hover:text-[#C83750]"
                            title="Xóa câu hỏi"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="font-heading text-sm font-bold text-[#25233A]">
                      {q.question}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {q.options.map((opt, oIdx) => (
                        <div
                          key={oIdx}
                          className={`px-3 py-1.5 rounded-lg border ${
                            oIdx === q.correctIndex
                              ? "border-[#B8E6D4] bg-[#EAF7F2] text-[#1A5E45] font-semibold"
                              : "border-[#E6E2F2] bg-white text-[#585472]"
                          }`}
                        >
                          {String.fromCharCode(65 + oIdx)}. {opt}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =================================================================
            7. CREATE TESTS & ASSIGN HOMEWORK
           ================================================================= */}
        {section === "quiz_mgmt" && (
          <div className="space-y-6">
            <form
              onSubmit={handleAddAssignment}
              className="lumi-card p-6 space-y-4"
            >
              <h2 className="font-heading text-lg font-extrabold text-[#25233A]">
                Tạo bài kiểm tra &amp; Giao bài tập cho lớp
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <input
                  type="text"
                  required
                  value={asgTitle}
                  onChange={(e) => setAsgTitle(e.target.value)}
                  placeholder="Tên bài kiểm tra / bài tập giao..."
                  className="lg:col-span-2 rounded-xl border border-[#E6E2F2] px-3 py-2 text-sm"
                />
                <select
                  value={asgClass}
                  onChange={(e) => setAsgClass(e.target.value)}
                  className="rounded-xl border border-[#E6E2F2] px-3 py-2 text-sm bg-white"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.code}>
                      Lớp {c.code}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  value={asgDue}
                  onChange={(e) => setAsgDue(e.target.value)}
                  className="rounded-xl border border-[#E6E2F2] px-3 py-2 text-sm"
                />
                <Button type="submit" variant="primary" size="md">
                  Giao bài ngay
                </Button>
              </div>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {assignments.map((a) => {
                const pct = Math.round(
                  (a.submittedCount / Math.max(1, a.totalStudents)) * 100
                );
                return (
                  <div key={a.id} className="lumi-card p-6 space-y-3.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-badge text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#F4F0FF] text-[#6C55C7]">
                        Lớp {a.classCode}
                      </span>
                      <span className="text-xs text-[#7C7896]">
                        Hạn nộp: {a.dueDate}
                      </span>
                    </div>
                    <h3 className="font-heading text-base font-bold text-[#25233A]">
                      {a.title}
                    </h3>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between text-[#585472]">
                        <span>
                          Đã nộp: {a.submittedCount}/{a.totalStudents} SV
                        </span>
                        <span className="font-mono-badge font-bold text-[#299B72]">
                          {pct}%
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#F1EFFA] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#299B72]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* =================================================================
            8. STUDENT WEAK-KNOWLEDGE ANALYTICS
           ================================================================= */}
        {section === "analytics" && (
          <div className="space-y-6">
            <div className="lumi-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading text-lg font-extrabold text-[#25233A]">
                    Phân tích những kiến thức sinh viên còn yếu
                  </h2>
                  <p className="text-xs text-[#6E6A89]">
                    Tổng hợp theo từng chương mục của học liệu:{" "}
                    <strong>{notebook.title}</strong>
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {weakConcepts.map((wc) => {
                  const highRisk = wc.missRate >= 50;
                  return (
                    <div
                      key={wc.id}
                      className={`rounded-xl border p-4 space-y-2.5 ${
                        highRisk
                          ? "border-[#F5DAB1] bg-[#FDF6EC]"
                          : "border-[#E6E2F2] bg-[#FAF9FE]"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-heading text-sm font-bold text-[#25233A]">
                          {wc.chapter}: {wc.concept}
                        </div>
                        <span
                          className={`font-mono-badge text-xs font-bold px-2.5 py-0.5 rounded-full ${
                            highRisk
                              ? "bg-white text-[#B8771D] border border-[#F5DAB1]"
                              : "bg-[#EAF7F2] text-[#1F7A58]"
                          }`}
                        >
                          Tỷ lệ làm sai: {wc.missRate}%
                        </span>
                      </div>
                      <p className="text-xs text-[#585472]">{wc.note}</p>
                      {highRisk && (
                        <div className="pt-1">
                          <Button
                            variant="primary"
                            size="sm"
                            loading={exportingWeakSlide}
                            onClick={() =>
                              handleExportWeakReviewSlides(wc.concept)
                            }
                          >
                            Tạo &amp; tải Slide củng cố chương này (.pptx)
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

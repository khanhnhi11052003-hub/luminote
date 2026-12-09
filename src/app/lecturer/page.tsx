"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  BarChart3,
  Bell,
  BookMarked,
  ChevronDown,
  ClipboardCheck,
  FileSpreadsheet,
  FolderOpen,
  GraduationCap,
  LayoutDashboard,
  Menu,
  Plus,
  Search,
  Settings,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import {
  StudyNotebook,
  TeacherAssignmentItem,
  TeacherClassItem,
  TeacherStudentItem,
} from "@/types/luminote";
import {
  loadCustomApiKey,
  loadNotebooks,
  loadTeacherAssignments,
  loadTeacherClasses,
  loadTeacherStudents,
  saveCustomApiKey,
  saveNotebooks,
  saveRole,
  saveTeacherAssignments,
  saveTeacherClasses,
  saveTeacherStudents,
} from "@/lib/storage";
import {
  LecturerWorkspace,
  TeacherSection,
} from "@/components/LecturerWorkspace";
import { UploadModal } from "@/components/UploadModal";
import { SettingsModal } from "@/components/SettingsModal";
import { LoadingState } from "@/components/ui/FeedbackStates";

const TEACHER_NAV: {
  id: TeacherSection;
  label: string;
  icon: React.ReactNode;
}[] = [
  { id: "overview", label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: "courses", label: "Quản lý lớp học", icon: <BookMarked className="h-4 w-4" /> },
  { id: "students", label: "Sinh viên", icon: <Users className="h-4 w-4" /> },
  { id: "documents", label: "Giáo trình", icon: <FolderOpen className="h-4 w-4" /> },
  { id: "lesson_gen", label: "Soạn bài & Slide AI", icon: <Sparkles className="h-4 w-4" /> },
  { id: "question_bank", label: "Ngân hàng đề Bloom", icon: <FileSpreadsheet className="h-4 w-4" /> },
  { id: "quiz_mgmt", label: "Bài tập & Kiểm tra", icon: <ClipboardCheck className="h-4 w-4" /> },
  { id: "analytics", label: "Phân tích lỗ hổng", icon: <BarChart3 className="h-4 w-4" /> },
];

function LecturerSubsystemContent() {
  const searchParams = useSearchParams();

  const [hydrated, setHydrated] = useState(false);
  const [notebooks, setNotebooks] = useState<StudyNotebook[]>([]);
  const [activeId, setActiveId] = useState("");
  const [section, setSection] = useState<TeacherSection>("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [customApiKey, setCustomApiKey] = useState("");
  const [serverHasKey, setServerHasKey] = useState(false);

  const [classes, setClasses] = useState<TeacherClassItem[]>([]);
  const [students, setStudents] = useState<TeacherStudentItem[]>([]);
  const [assignments, setAssignments] = useState<TeacherAssignmentItem[]>([]);

  useEffect(() => {
    saveRole("lecturer");
    const loaded = loadNotebooks();
    setNotebooks(loaded);

    const nbParam = searchParams.get("nb");
    if (nbParam && loaded.some((n) => n.id === nbParam)) {
      setActiveId(nbParam);
    } else {
      setActiveId(loaded[0]?.id || "");
    }

    setCustomApiKey(loadCustomApiKey());
    setClasses(loadTeacherClasses());
    setStudents(loadTeacherStudents());
    setAssignments(loadTeacherAssignments());
    setHydrated(true);

    fetch("/api/status")
      .then((r) => r.json())
      .then((d) => setServerHasKey(Boolean(d.serverHasGeminiKey)))
      .catch(() => {});
  }, [searchParams]);

  const activeNotebook =
    notebooks.find((n) => n.id === activeId) || notebooks[0] || null;

  const updateNotebook = (
    id: string,
    updater: (nb: StudyNotebook) => StudyNotebook
  ) => {
    setNotebooks((prev) => {
      const next = prev.map((n) =>
        n.id === id ? { ...updater(n), updatedAt: new Date().toISOString() } : n
      );
      saveNotebooks(next);
      return next;
    });
  };

  const handleCreated = (newNb: StudyNotebook) => {
    setNotebooks((prev) => {
      const next = [newNb, ...prev.filter((n) => n.id !== newNb.id)];
      saveNotebooks(next);
      return next;
    });
    setActiveId(newNb.id);
    setSection("lesson_gen");
  };

  const isGeminiReady = serverHasKey || Boolean(customApiKey);

  return (
    <div
      data-role="lecturer"
      className="lumi-shell min-h-screen flex bg-[#F8F7FC] text-[#25233A]"
    >
      {/* EDUFLOW-INSPIRED DEEP-INDIGO TEACHER SIDEBAR (IMAGE 3) */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#25233A]/45 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        className={`${
          mobileOpen ? "fixed inset-y-0 left-0 z-40 flex" : "hidden"
        } lg:static lg:flex flex-col justify-between w-66 shrink-0 bg-[#1E1B34] text-white p-4 gap-6`}
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between px-2 pt-1">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-[#6C55C7] flex items-center justify-center shadow-xs">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <div className="leading-tight">
                <span className="font-heading text-base font-extrabold text-white block">
                  LumiNote
                </span>
                <span className="text-[10px] text-[#C5C0DC]">
                  Phân hệ Giảng viên
                </span>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-1 text-[#C5C0DC]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="space-y-1">
            {TEACHER_NAV.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSection(item.id);
                    setMobileOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-heading text-xs sm:text-sm font-semibold transition ${
                    active
                      ? "bg-[#6C55C7] text-white shadow-sm"
                      : "text-[#C5C0DC] hover:bg-white/8 hover:text-white"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 pt-4 border-t border-white/10">
          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            className="w-full py-2.5 px-3 rounded-xl bg-[#6C55C7] hover:bg-[#5B44B2] text-white font-heading text-xs font-bold inline-flex items-center justify-center gap-1.5 transition"
          >
            <Plus className="h-4 w-4" />
            <span>Tải giáo trình mới</span>
          </button>
          <Link
            href="/"
            className="block text-center py-2 text-xs text-[#A9A3C4] hover:text-white transition"
          >
            ← Về Trang chủ LumiNote
          </Link>
        </div>
      </aside>

      {/* RIGHT MAIN CONTENT COLUMN */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top White EduFlow Header */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-md border-b border-[#E6E2F2] px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-lg">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#E6E2F2]"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="relative flex-1">
              <Search className="h-4 w-4 text-[#7C7896] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm lớp học, bài kiểm tra, sinh viên..."
                className="w-full rounded-xl border border-[#E6E2F2] bg-[#FAF9FE] focus:bg-white pl-10 pr-4 py-2 text-xs sm:text-sm focus:border-[#6C55C7] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E6E2F2] text-xs font-heading font-semibold hover:border-[#6C55C7]"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isGeminiReady ? "bg-[#299B72]" : "bg-[#E6A23C]"
                }`}
              />
              <span className="hidden sm:inline">Gemini AI</span>
              <Settings className="h-3.5 w-3.5 sm:hidden" />
            </button>

            <button
              type="button"
              onClick={() => setSection("analytics")}
              title="Cảnh báo học tập lớp"
              className="relative p-2 rounded-xl border border-[#E6E2F2] hover:border-[#6C55C7]"
            >
              <Bell className="h-4 w-4 text-[#585472]" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#6C55C7]" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setRoleMenuOpen((v) => !v)}
                className="inline-flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl border border-[#E6E2F2] hover:border-[#6C55C7] bg-white"
              >
                <div className="h-8 w-8 rounded-lg bg-[#F4F0FF] text-[#6C55C7] flex items-center justify-center">
                  <GraduationCap className="h-4 w-4" />
                </div>
                <div className="hidden sm:block text-left leading-tight">
                  <div className="font-heading text-xs font-bold text-[#25233A]">
                    TS. Trần Quang Minh
                  </div>
                  <div className="text-[10px] text-[#7C7896]">Giảng viên</div>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-[#7C7896]" />
              </button>

              {roleMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-[#E6E2F2] shadow-xl p-2 z-50 text-xs font-heading font-semibold">
                  <Link
                    href="/student"
                    className="block px-3 py-2 rounded-xl text-[#585472] hover:bg-[#FAF9FE]"
                  >
                    Chuyển sang Phân hệ Sinh viên
                  </Link>
                  <Link
                    href="/parent"
                    className="block px-3 py-2 rounded-xl text-[#585472] hover:bg-[#FAF9FE]"
                  >
                    Chuyển sang Phân hệ Phụ huynh
                  </Link>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-7 lg:p-8 overflow-y-auto max-w-[1440px] w-full mx-auto">
          {!hydrated || !activeNotebook ? (
            <LoadingState title="Đang tải Phân hệ Giảng viên..." />
          ) : (
            <LecturerWorkspace
              activeSection={section}
              onSectionChange={setSection}
              searchQuery={searchQuery}
              notebooks={notebooks}
              notebook={activeNotebook}
              onSelectNotebook={setActiveId}
              onUpdateNotebook={updateNotebook}
              onOpenUpload={() => setUploadOpen(true)}
              classes={classes}
              onSaveClasses={(list) => {
                setClasses(list);
                saveTeacherClasses(list);
              }}
              students={students}
              onSaveStudents={(list) => {
                setStudents(list);
                saveTeacherStudents(list);
              }}
              assignments={assignments}
              onSaveAssignments={(list) => {
                setAssignments(list);
                saveTeacherAssignments(list);
              }}
            />
          )}
        </main>
      </div>

      <UploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onCreated={handleCreated}
        customApiKey={customApiKey}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        serverHasKey={serverHasKey}
        customApiKey={customApiKey}
        onSaveApiKey={(k) => {
          setCustomApiKey(k);
          saveCustomApiKey(k);
        }}
      />
    </div>
  );
}

export default function LecturerPage() {
  return (
    <Suspense
      fallback={
        <div className="p-10">
          <LoadingState title="Đang tải Phân hệ Giảng viên..." />
        </div>
      }
    >
      <LecturerSubsystemContent />
    </Suspense>
  );
}

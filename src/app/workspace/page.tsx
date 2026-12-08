"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Plus,
  Trash2,
  FileText,
  GraduationCap,
  HeartHandshake,
  User,
  Menu,
  X,
  Sun,
  Moon,
  ArrowLeft,
  PanelLeftClose,
  PanelLeftOpen,
  Timer,
  Play,
  Pause,
  RotateCcw,
} from "lucide-react";
import {
  ChatMessage,
  Flashcard,
  StudyNotebook,
  ThemeMode,
  UserRole,
} from "@/types/luminote";
import {
  loadCustomApiKey,
  loadNotebooks,
  loadRole,
  loadThemeMode,
  saveCustomApiKey,
  saveNotebooks,
  saveRole,
  saveThemeMode,
} from "@/lib/storage";
import { createSampleNotebook } from "@/lib/sample-notebook";
import { UploadModal } from "@/components/UploadModal";
import { SettingsModal } from "@/components/SettingsModal";
import { StudentDashboard } from "@/components/StudentDashboard";
import { LecturerWorkspace } from "@/components/LecturerWorkspace";
import { ParentWorkspace } from "@/components/ParentWorkspace";

const ROLES: {
  id: UserRole;
  label: string;
  icon: React.ReactNode;
}[] = [
  { id: "student", label: "Sinh viên", icon: <User className="h-3.5 w-3.5" /> },
  { id: "lecturer", label: "Giảng viên", icon: <GraduationCap className="h-3.5 w-3.5" /> },
  { id: "parent", label: "Phụ huynh", icon: <HeartHandshake className="h-3.5 w-3.5" /> },
];

export default function WorkspacePage() {
  const [notebooks, setNotebooks] = useState<StudyNotebook[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [role, setRole] = useState<UserRole>("student");
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [customApiKey, setCustomApiKey] = useState("");
  const [serverHasKey, setServerHasKey] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [pomoSeconds, setPomoSeconds] = useState(25 * 60);
  const [pomoRunning, setPomoRunning] = useState(false);

  useEffect(() => {
    if (!pomoRunning) return;
    const t = setInterval(() => {
      setPomoSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [pomoRunning]);

  useEffect(() => {
    const loaded = loadNotebooks();
    setNotebooks(loaded);

    const params = new URLSearchParams(window.location.search);
    const roleParam = params.get("role");
    const nbParam = params.get("nb");

    if (roleParam === "student" || roleParam === "lecturer" || roleParam === "parent") {
      setRole(roleParam);
      saveRole(roleParam);
    } else {
      setRole(loadRole());
    }

    if (nbParam && loaded.some((n) => n.id === nbParam)) {
      setActiveId(nbParam);
    } else {
      setActiveId(loaded[0]?.id || "");
    }

    setTheme(loadThemeMode());
    setCustomApiKey(loadCustomApiKey());
    setHydrated(true);

    fetch("/api/status")
      .then((r) => r.json())
      .then((d) => setServerHasKey(Boolean(d.serverHasGeminiKey)))
      .catch(() => {});
  }, []);

  const activeNotebook =
    notebooks.find((n) => n.id === activeId) || notebooks[0] || null;

  const isDarkStudent = role === "student" && theme === "dark";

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
    setMobileMenuOpen(false);
  };

  const handleDelete = (id: string) => {
    setNotebooks((prev) => {
      const filtered = prev.filter((n) => n.id !== id);
      const next = filtered.length > 0 ? filtered : [createSampleNotebook()];
      saveNotebooks(next);
      if (activeId === id) {
        setActiveId(next[0].id);
      }
      return next;
    });
  };

  const handleRoleChange = (nextRole: UserRole) => {
    setRole(nextRole);
    saveRole(nextRole);
  };

  const handleToggleTheme = () => {
    const next: ThemeMode = theme === "light" ? "dark" : "light";
    setTheme(next);
    saveThemeMode(next);
  };

  const handleSaveApiKey = (key: string) => {
    setCustomApiKey(key);
    saveCustomApiKey(key);
  };

  const handleRateCard = (cardId: string, updatedCard: Flashcard) => {
    if (!activeNotebook) return;
    updateNotebook(activeNotebook.id, (nb) => ({
      ...nb,
      flashcards: nb.flashcards.map((c) => (c.id === cardId ? updatedCard : c)),
      stats: {
        ...nb.stats,
        cardsReviewed: nb.stats.cardsReviewed + 1,
      },
    }));
  };

  const handleCompleteQuiz = (scorePercent: number) => {
    if (!activeNotebook) return;
    updateNotebook(activeNotebook.id, (nb) => ({
      ...nb,
      stats: {
        ...nb.stats,
        quizAttempts: nb.stats.quizAttempts + 1,
        quizBestScore: Math.max(nb.stats.quizBestScore ?? 0, scorePercent),
      },
    }));
  };

  const handleUpdateChat = (history: ChatMessage[]) => {
    if (!activeNotebook) return;
    updateNotebook(activeNotebook.id, (nb) => ({
      ...nb,
      chatHistory: history,
    }));
  };

  const isGeminiReady = serverHasKey || Boolean(customApiKey);

  return (
    <div
      data-role={role}
      data-theme={role === "student" ? theme : "light"}
      className="lumi-shell min-h-screen flex flex-col"
    >
      {/* UNIFIED SAAS TOP HEADER */}
      <header
        className="sticky top-0 z-30 h-15 border-b backdrop-blur-md px-4 lg:px-6 flex items-center transition-colors"
        style={{
          backgroundColor: isDarkStudent
            ? "rgba(11, 18, 32, 0.9)"
            : "rgba(255, 255, 255, 0.92)",
          borderColor: "var(--lumi-border)",
        }}
      >
        <div className="max-w-[1640px] w-full mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {role !== "parent" && (
              <>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((o) => !o)}
                  className="lg:hidden p-2 rounded-lg border transition"
                  style={{
                    borderColor: "var(--lumi-border)",
                    color: "var(--lumi-text)",
                  }}
                  aria-label="Mở thư viện tài liệu"
                >
                  {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => setSidebarCollapsed((c) => !c)}
                  className="hidden lg:inline-flex p-2 rounded-lg hover:bg-slate-500/10 transition"
                  style={{ color: "var(--lumi-muted)" }}
                  title={sidebarCollapsed ? "Mở thanh bên" : "Thu gọn thanh bên"}
                >
                  {sidebarCollapsed ? (
                    <PanelLeftOpen className="h-4 w-4" />
                  ) : (
                    <PanelLeftClose className="h-4 w-4" />
                  )}
                </button>
              </>
            )}

            <Link href="/" className="flex items-center gap-2 group">
              <div className="h-8 w-8 rounded-lg bg-[#0F2544] flex items-center justify-center shadow-2xs">
                <Sparkles className="h-4 w-4 text-[#22D3EE]" />
              </div>
              <span className="font-heading text-base font-extrabold tracking-[-0.02em] lumi-heading">
                LumiNote
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-xs lumi-muted group-hover:text-[#0891B2] transition ml-1">
                <ArrowLeft className="h-3 w-3" />
                Trang chủ
              </span>
            </Link>
          </div>

          {/* Role Switcher */}
          <div
            className="flex items-center gap-0.5 p-1 rounded-xl border shrink-0"
            style={{
              backgroundColor: "var(--lumi-card-muted)",
              borderColor: "var(--lumi-border)",
            }}
          >
            {ROLES.map((r) => {
              const active = role === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleRoleChange(r.id)}
                  className={`whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-heading font-semibold text-xs transition-all ${
                    active
                      ? "bg-[#0F2544] text-white shadow-2xs"
                      : "hover:text-[#0F2544] lumi-muted"
                  }`}
                >
                  {r.icon}
                  <span>{r.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {role === "student" && (
              <button
                type="button"
                onClick={handleToggleTheme}
                className="p-2 rounded-lg border hover:bg-slate-500/8 transition"
                style={{
                  backgroundColor: "var(--lumi-card)",
                  borderColor: "var(--lumi-border)",
                  color: "var(--lumi-text)",
                }}
                title="Chuyển Light / Dark Mode"
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4 text-[#22D3EE]" />
                ) : (
                  <Moon className="h-4 w-4 text-slate-600" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-heading font-semibold transition hover:border-[#1E3A5F]"
              style={{
                backgroundColor: "var(--lumi-card)",
                borderColor: "var(--lumi-border)",
                color: "var(--lumi-text)",
              }}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isGeminiReady ? "bg-emerald-500" : "bg-amber-400"
                }`}
              />
              <span className="hidden md:inline">
                {isGeminiReady ? "Gemini AI" : "API Key"}
              </span>
            </button>

            {role !== "parent" && (
              <button
                type="button"
                onClick={() => setUploadOpen(true)}
                className="whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F2544] hover:bg-[#1E3A5F] text-white font-heading font-semibold text-xs shadow-2xs transition"
              >
                <Plus className="h-3.5 w-3.5 text-[#22D3EE] stroke-[2.5] shrink-0" />
                <span>Tải tài liệu</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* BODY */}
      <div className="flex-1 flex max-w-[1640px] w-full mx-auto">
        {/* Clean Sidebar for Student & Teacher */}
        {role !== "parent" && !sidebarCollapsed && (
          <aside
            className={`${
              mobileMenuOpen ? "fixed inset-y-15 left-0 z-20 block shadow-2xl" : "hidden"
            } lg:static lg:flex lg:flex-col justify-between w-68 shrink-0 border-r p-4 gap-4 overflow-y-auto`}
            style={{
              backgroundColor: "var(--lumi-card)",
              borderColor: "var(--lumi-border)",
            }}
          >
            <div className="space-y-3.5">
              <div className="flex items-center justify-between px-1">
                <span className="font-heading text-xs font-bold uppercase tracking-wider lumi-muted">
                  Tài liệu ({notebooks.length})
                </span>
              </div>

              <button
                type="button"
                onClick={() => setUploadOpen(true)}
                className="w-full py-2.5 px-3 rounded-xl bg-[#EEF4FB] hover:bg-[#E2ECF8] text-[#0F2544] font-heading text-xs font-bold inline-flex items-center justify-center gap-1.5 transition"
              >
                <Plus className="h-4 w-4 text-[#0891B2]" />
                <span>Tải tài liệu mới</span>
              </button>

              <div className="space-y-1">
                {notebooks.map((nb) => {
                  const isActive = activeNotebook?.id === nb.id;
                  return (
                    <div
                      key={nb.id}
                      onClick={() => {
                        setActiveId(nb.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`group cursor-pointer p-3 rounded-xl border transition ${
                        isActive
                          ? "border-[#1E3A5F]/25 bg-[#EEF4FB]/70"
                          : "border-transparent hover:bg-slate-500/5"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2 min-w-0">
                          <FileText
                            className={`h-4 w-4 mt-0.5 shrink-0 ${
                              isActive ? "text-[#1E3A5F]" : "lumi-muted"
                            }`}
                          />
                          <div className="min-w-0">
                            <p className="font-heading text-xs font-bold truncate lumi-heading">
                              {nb.title}
                            </p>
                            <p className="text-[11px] lumi-muted truncate mt-0.5">
                              {nb.sourceName}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(nb.id);
                          }}
                          className="opacity-0 group-hover:opacity-100 p-1 rounded-lg lumi-muted hover:text-rose-600 transition"
                          title="Xóa tài liệu"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {role === "student" && (
              <div
                className="rounded-xl border p-3.5 space-y-2.5"
                style={{
                  backgroundColor: "var(--lumi-card-muted)",
                  borderColor: "var(--lumi-border)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-heading text-xs font-bold lumi-heading flex items-center gap-1.5">
                    <Timer className="h-3.5 w-3.5 text-[#0891B2]" />
                    Pomodoro 25p
                  </span>
                  <span className="font-mono-badge text-sm font-extrabold text-[#0891B2]">
                    {String(Math.floor(pomoSeconds / 60)).padStart(2, "0")}:
                    {String(pomoSeconds % 60).padStart(2, "0")}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPomoRunning((r) => !r)}
                    className="flex-1 py-1.5 rounded-lg bg-[#0F2544] hover:bg-[#1E3A5F] text-white font-heading text-xs font-semibold inline-flex items-center justify-center gap-1 transition"
                  >
                    {pomoRunning ? (
                      <>
                        <Pause className="h-3.5 w-3.5" /> Tạm dừng
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" /> Bắt đầu
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPomoRunning(false);
                      setPomoSeconds(25 * 60);
                    }}
                    className="p-1.5 rounded-lg border lumi-card"
                    title="Đặt lại 25:00"
                  >
                    <RotateCcw className="h-3.5 w-3.5 lumi-muted" />
                  </button>
                </div>
              </div>
            )}
          </aside>
        )}

        {/* MAIN DASHBOARD AREA */}
        <main className="flex-1 p-5 sm:p-7 lg:p-9 overflow-y-auto">
          {!hydrated || !activeNotebook ? (
            <div className="p-12 text-center lumi-muted">
              Đang tải bảng điều khiển LumiNote...
            </div>
          ) : role === "student" ? (
            <StudentDashboard
              notebooks={notebooks}
              activeNotebook={activeNotebook}
              onSelectNotebook={(id) => setActiveId(id)}
              onDeleteNotebook={handleDelete}
              onOpenUpload={() => setUploadOpen(true)}
              onRateCard={handleRateCard}
              onCompleteQuiz={handleCompleteQuiz}
              onUpdateChat={handleUpdateChat}
              customApiKey={customApiKey}
            />
          ) : role === "lecturer" ? (
            <LecturerWorkspace
              notebooks={notebooks}
              notebook={activeNotebook}
              onSelectNotebook={(id) => setActiveId(id)}
              onOpenUpload={() => setUploadOpen(true)}
            />
          ) : (
            <ParentWorkspace />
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
        onSaveApiKey={handleSaveApiKey}
      />
    </div>
  );
}

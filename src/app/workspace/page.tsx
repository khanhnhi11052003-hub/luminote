"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Lightbulb,
  Plus,
  BookOpen,
  Layers,
  Presentation,
  Trash2,
  FileText,
  GraduationCap,
  HeartHandshake,
  User,
  Menu,
  X,
  Zap,
  Mic,
  Sun,
  Moon,
  Flame,
  ArrowLeft,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  Pause,
  RotateCcw,
  Timer,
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
import { OutlineView } from "@/components/OutlineView";
import { FlashcardQuizTab } from "@/components/FlashcardQuizTab";
import { ShortsPodcastTab } from "@/components/ShortsPodcastTab";
import { VoiceFeynmanTab } from "@/components/VoiceFeynmanTab";
import { SlideStudio } from "@/components/SlideStudio";
import { QuizStudio } from "@/components/QuizStudio";
import { FlashcardStudio } from "@/components/FlashcardStudio";
import { RoleExtrasBanner } from "@/components/RoleExtrasBanner";
import { LecturerWorkspace } from "@/components/LecturerWorkspace";
import { ParentWorkspace } from "@/components/ParentWorkspace";

type StudioTab =
  | "outline"
  | "practice"
  | "shorts_podcast"
  | "feynman"
  | "slides";

const ROLES: {
  id: UserRole;
  label: string;
  icon: React.ReactNode;
}[] = [
  { id: "student", label: "Sinh viên", icon: <User className="h-4 w-4" /> },
  { id: "lecturer", label: "Giảng viên", icon: <GraduationCap className="h-4 w-4" /> },
  { id: "parent", label: "Phụ huynh", icon: <HeartHandshake className="h-4 w-4" /> },
];

export default function WorkspacePage() {
  const [notebooks, setNotebooks] = useState<StudyNotebook[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [activeTab, setActiveTab] = useState<StudioTab>("outline");
  const [role, setRole] = useState<UserRole>("student");
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [customApiKey, setCustomApiKey] = useState("");
  const [serverHasKey, setServerHasKey] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Mini Pomodoro Timer state (25:00)
  const [pomoSeconds, setPomoSeconds] = useState(25 * 60);
  const [pomoRunning, setPomoRunning] = useState(false);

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

  useEffect(() => {
    if (!pomoRunning) return;
    const t = setInterval(() => {
      setPomoSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [pomoRunning]);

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
    setActiveTab("outline");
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
    if (
      nextRole === "parent" &&
      (activeTab === "shorts_podcast" || activeTab === "feynman" || activeTab === "slides")
    ) {
      setActiveTab("outline");
    }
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
  const pomoMin = String(Math.floor(pomoSeconds / 60)).padStart(2, "0");
  const pomoSec = String(pomoSeconds % 60).padStart(2, "0");

  const visibleTabs = [
    {
      id: "outline" as const,
      label: "Đề cương",
      icon: <BookOpen className="h-4 w-4" />,
      roles: ["student", "lecturer", "parent"] as UserRole[],
    },
    {
      id: "practice" as const,
      label: "Flashcard & Quiz",
      icon: <Layers className="h-4 w-4" />,
      roles: ["student", "lecturer", "parent"] as UserRole[],
    },
    {
      id: "shorts_podcast" as const,
      label: "Shorts & Podcast",
      icon: <Zap className="h-4 w-4" />,
      roles: ["student"] as UserRole[],
    },
    {
      id: "feynman" as const,
      label: "Luyện nói Feynman",
      icon: <Mic className="h-4 w-4" />,
      roles: ["student"] as UserRole[],
    },
    {
      id: "slides" as const,
      label: "Studio Slide",
      icon: <Presentation className="h-4 w-4" />,
      roles: ["student", "lecturer"] as UserRole[],
    },
  ].filter((t) => t.roles.includes(role));

  return (
    <div
      data-role={role}
      data-theme={role === "student" ? theme : "light"}
      className="lumi-shell min-h-screen flex flex-col"
    >
      {/* CALM PRECISION HEADER */}
      <header
        className="sticky top-0 z-30 h-15 border-b backdrop-blur-md px-4 lg:px-6 flex items-center transition-colors"
        style={{
          backgroundColor: isDarkStudent
            ? "rgba(11, 17, 32, 0.88)"
            : role === "parent"
              ? "rgba(255, 253, 249, 0.94)"
              : "rgba(255, 255, 255, 0.88)",
          borderColor: "var(--lumi-border)",
        }}
      >
        <div className="max-w-[1640px] w-full mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              className="lg:hidden p-2 rounded-lg border transition"
              style={{
                borderColor: "var(--lumi-border)",
                color: "var(--lumi-text)",
              }}
              aria-label="Mở tủ tài liệu"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              className="hidden lg:inline-flex p-2 rounded-lg hover:bg-slate-500/10 transition"
              style={{ color: "var(--lumi-muted)" }}
              title={sidebarCollapsed ? "Mở rộng Tủ tài liệu" : "Thu gọn Tủ tài liệu"}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>

            <Link href="/" className="flex items-center gap-2 group">
              <div className="h-8 w-8 rounded-lg bg-[#0D9488] flex items-center justify-center shadow-2xs">
                <Lightbulb className="h-4 w-4 text-[#F59E0B] fill-[#F59E0B]/30" />
              </div>
              <span className="font-heading text-base font-extrabold tracking-[-0.02em] lumi-heading">
                LumiNote
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-xs lumi-muted group-hover:text-[#0D9488] transition ml-1">
                <ArrowLeft className="h-3 w-3" />
                Trang chủ
              </span>
            </Link>
          </div>

          {/* ROLE SWITCHER */}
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
                      ? "bg-[#0D9488] text-white shadow-2xs"
                      : "hover:text-[#0D9488] lumi-muted"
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
                  <Sun className="h-4 w-4 text-[#F59E0B]" />
                ) : (
                  <Moon className="h-4 w-4 text-slate-600" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-heading font-semibold transition hover:border-[#0D9488]"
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

            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white font-heading font-semibold text-xs shadow-2xs transition hover:-translate-y-0.5"
            >
              <Plus className="h-3.5 w-3.5 text-[#F59E0B] stroke-[2.5] shrink-0" />
              <span>Tải tài liệu</span>
            </button>
          </div>
        </div>
      </header>

      {/* BODY */}
      <div className="flex-1 flex max-w-[1680px] w-full mx-auto">
        {/* LEFT COLLAPSIBLE SIDEBAR */}
        {!sidebarCollapsed && (
          <aside
            className={`${
              mobileMenuOpen ? "fixed inset-y-16 left-0 z-20 block shadow-2xl" : "hidden"
            } lg:static lg:flex lg:flex-col justify-between w-72 shrink-0 border-r p-5 gap-5 overflow-y-auto transition-all duration-300`}
            style={{
              backgroundColor: "var(--lumi-card)",
              borderColor: "var(--lumi-border)",
            }}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-heading text-xs font-extrabold uppercase tracking-wider lumi-heading">
                  Tủ tài liệu của tôi ({notebooks.length})
                </span>
              </div>

              <button
                type="button"
                onClick={() => setUploadOpen(true)}
                className="w-full lumi-btn inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#0D9488] hover:bg-[#0F766E] text-white font-heading text-xs sm:text-sm font-bold shadow-xs"
              >
                <Plus className="h-4 w-4 shrink-0" />
                <span>Tải tài liệu mới</span>
              </button>
              <p className="text-[11px] lumi-muted leading-relaxed">
                Hỗ trợ PDF, Word, YouTube, Ghi âm trực tiếp trên lớp, Quét ảnh vở viết tay.
              </p>

              {/* Notebooks List */}
              <div className="space-y-2">
                {notebooks.map((nb) => {
                  const isActive = activeNotebook?.id === nb.id;
                  return (
                    <div
                      key={nb.id}
                      onClick={() => {
                        setActiveId(nb.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`group cursor-pointer p-3.5 sm:p-4 border rounded-2xl transition-all duration-200 hover:-translate-y-0.5 ${
                        isActive
                          ? "border-[#0D9488] bg-teal-500/10 shadow-xs"
                          : "border-transparent hover:border-teal-500/30"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <FileText
                            className={`h-4 w-4 mt-0.5 shrink-0 ${
                              isActive ? "text-[#0D9488]" : "lumi-muted"
                            }`}
                          />
                          <div className="min-w-0">
                            <p className="font-heading text-xs sm:text-sm font-bold truncate lumi-heading">
                              {nb.title}
                            </p>
                            <p className="text-[11px] lumi-muted truncate mt-1">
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

            {/* Bottom Sidebar Widgets: Chuỗi học 7 ngày + Đồng hồ Pomodoro */}
            <div className="space-y-3.5 pt-4 border-t" style={{ borderColor: "var(--lumi-border)" }}>
              <div className="rounded-2xl bg-amber-500/12 border border-amber-400/40 p-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Flame className="h-5 w-5 text-[#F59E0B] fill-[#F59E0B]" />
                  <div>
                    <div className="font-heading text-xs font-extrabold text-[#B45309]">
                      Chuỗi học 7 ngày 🔥
                    </div>
                    <div className="text-[11px] text-[#92400E] mt-0.5">
                      Giữ nhịp mỗi ngày +50 Lumi
                    </div>
                  </div>
                </div>
              </div>

              <div
                className="rounded-2xl border p-4 space-y-3"
                style={{
                  backgroundColor: "var(--lumi-card-muted)",
                  borderColor: "var(--lumi-border)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-heading text-xs font-bold lumi-heading flex items-center gap-1.5">
                    <Timer className="h-3.5 w-3.5 text-[#0D9488]" />
                    Pomodoro tập trung
                  </span>
                  <span className="font-mono-badge text-sm font-extrabold text-[#0D9488]">
                    {pomoMin}:{pomoSec}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPomoRunning((r) => !r)}
                    className="flex-1 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-heading text-xs font-bold inline-flex items-center justify-center gap-1 transition"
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
                    className="p-2 rounded-xl lumi-card border"
                    title="Đặt lại 25:00"
                  >
                    <RotateCcw className="h-3.5 w-3.5 lumi-muted" />
                  </button>
                </div>
              </div>
            </div>
          </aside>
        )}

        {/* MAIN AREA */}
        <main className="flex-1 p-5 sm:p-8 lg:p-10 overflow-y-auto space-y-7">
          {!hydrated || !activeNotebook ? (
            <div className="p-14 text-center lumi-muted">
              Đang mở không gian học tập LumiNote...
            </div>
          ) : (
            <>
              <div className="pb-1">
                <h1 className="font-heading text-xl sm:text-2xl lg:text-[26px] font-extrabold lumi-heading">
                  {activeNotebook.title}
                </h1>
                <p className="text-xs sm:text-sm lumi-muted mt-1.5">
                  Nguồn học liệu: <strong>{activeNotebook.sourceName}</strong>
                </p>
              </div>

              {role === "lecturer" ? (
                <div key="role-lecturer" className="lumi-tab-panel">
                  <LecturerWorkspace
                    notebook={activeNotebook}
                    onOpenUpload={() => setUploadOpen(true)}
                  />
                </div>
              ) : role === "parent" ? (
                <div key="role-parent" className="lumi-tab-panel">
                  <ParentWorkspace />
                </div>
              ) : (
                <div key="role-student" className="space-y-7">
                  <RoleExtrasBanner role={role} notebook={activeNotebook} />

                  {/* Clean Zero-Scrollbar Underline Tab Bar */}
                  <div
                    className="flex items-center gap-1 border-b"
                    style={{ borderColor: "var(--lumi-border)" }}
                    role="tablist"
                  >
                    {visibleTabs.map((tab) => {
                      const active = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setActiveTab(tab.id)}
                          className={`relative whitespace-nowrap inline-flex items-center gap-2 px-3.5 py-2.5 font-heading font-semibold text-xs sm:text-sm transition-colors duration-200 ${
                            active
                              ? "text-[#0D9488]"
                              : "lumi-muted hover:text-[#0F172A]"
                          }`}
                        >
                          {tab.icon}
                          <span>{tab.label}</span>
                          {active && (
                            <span className="absolute inset-x-2 -bottom-[1px] h-0.5 rounded-full bg-[#0D9488]" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Animated Tab Panel Wrapper */}
                  <div
                    key={`${activeNotebook.id}_${activeTab}`}
                    className="lumi-tab-panel"
                  >
                    {activeTab === "outline" && (
                      <OutlineView notebook={activeNotebook} role={role} />
                    )}

                    {activeTab === "practice" && (
                      <FlashcardQuizTab
                        notebook={activeNotebook}
                        onRateCard={handleRateCard}
                        onCompleteQuiz={handleCompleteQuiz}
                      />
                    )}

                    {activeTab === "shorts_podcast" && (
                      <ShortsPodcastTab
                        notebook={activeNotebook}
                        customApiKey={customApiKey}
                      />
                    )}

                    {activeTab === "feynman" && (
                      <VoiceFeynmanTab
                        notebook={activeNotebook}
                        customApiKey={customApiKey}
                        onUpdateChat={handleUpdateChat}
                      />
                    )}

                    {activeTab === "slides" && (
                      <SlideStudio notebook={activeNotebook} />
                    )}
                  </div>
                </div>
              )}
            </>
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

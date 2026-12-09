"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  BarChart3,
  Compass,
  FileText,
  Layers,
  LayoutDashboard,
  MessageSquare,
  Mic,
  Plus,
  Presentation,
  Radio,
  ShieldCheck,
  Timer,
  Users,
  CheckSquare,
} from "lucide-react";
import {
  ChatMessage,
  Flashcard,
  LearningPathConfig,
  ParentSharingPermissions,
  StudyGroupRoom,
  StudyNotebook,
  StudySessionRecord,
  ThemeMode,
} from "@/types/luminote";
import {
  loadCustomApiKey,
  loadLearningPath,
  loadNotebooks,
  loadParentPermissions,
  loadStudyRooms,
  loadStudySessions,
  loadThemeMode,
  recordStudySession,
  saveCustomApiKey,
  saveLearningPath,
  saveNotebooks,
  saveParentPermissions,
  saveRole,
  saveStudyRooms,
  saveThemeMode,
} from "@/lib/storage";
import { isCardDue } from "@/lib/fsrs";
import { createSampleNotebook } from "@/lib/sample-notebook";
import {
  StudentDashboard,
  StudentNavSection,
} from "@/components/StudentDashboard";
import { UploadModal } from "@/components/UploadModal";
import { SettingsModal } from "@/components/SettingsModal";
import { AppHeader, RoleSidebar, SidebarNavItem } from "@/components/ui/AppShell";
import { Button } from "@/components/ui/Button";
import { LoadingState } from "@/components/ui/FeedbackStates";
import { uid } from "@/lib/utils";

function StudentSubsystemContent() {
  const searchParams = useSearchParams();

  const [hydrated, setHydrated] = useState(false);
  const [notebooks, setNotebooks] = useState<StudyNotebook[]>([]);
  const [activeId, setActiveId] = useState("");
  const [section, setSection] = useState<StudentNavSection>("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [customApiKey, setCustomApiKey] = useState("");
  const [serverHasKey, setServerHasKey] = useState(false);

  const [sessions, setSessions] = useState<StudySessionRecord[]>([]);
  const [learningPath, setLearningPath] = useState<LearningPathConfig | null>(
    null
  );
  const [studyRooms, setStudyRooms] = useState<StudyGroupRoom[]>([]);
  const [parentPerms, setParentPerms] =
    useState<ParentSharingPermissions | null>(null);

  useEffect(() => {
    saveRole("student");
    const loaded = loadNotebooks();
    setNotebooks(loaded);

    const nbParam = searchParams.get("nb");
    if (nbParam && loaded.some((n) => n.id === nbParam)) {
      setActiveId(nbParam);
      setSection("notes");
    } else {
      setActiveId(loaded[0]?.id || "");
    }

    setTheme(loadThemeMode());
    setCustomApiKey(loadCustomApiKey());
    setSessions(loadStudySessions());
    setLearningPath(loadLearningPath());
    setStudyRooms(loadStudyRooms());
    setParentPerms(loadParentPermissions());
    setHydrated(true);

    fetch("/api/status")
      .then((r) => r.json())
      .then((d) => setServerHasKey(Boolean(d.serverHasGeminiKey)))
      .catch(() => {});
  }, [searchParams]);

  const activeNotebook =
    notebooks.find((n) => n.id === activeId) || notebooks[0] || null;

  const dueCount = useMemo(
    () =>
      notebooks.reduce(
        (sum, nb) => sum + nb.flashcards.filter((c) => isCardDue(c.fsrs)).length,
        0
      ),
    [notebooks]
  );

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
    setSection("notes");
  };

  const handleDelete = (id: string) => {
    setNotebooks((prev) => {
      const filtered = prev.filter((n) => n.id !== id);
      const next = filtered.length > 0 ? filtered : [createSampleNotebook()];
      saveNotebooks(next);
      if (activeId === id) setActiveId(next[0].id);
      return next;
    });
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
    setSessions(
      recordStudySession({
        id: uid("sess_fc"),
        notebookId: activeNotebook.id,
        notebookTitle: activeNotebook.title,
        type: "flashcard",
        durationMinutes: 3,
        xpEarned: 25,
        completedAt: new Date().toISOString(),
      })
    );
  };

  const handleCompleteQuiz = (
    scorePercent: number,
    wrongQuestionIds?: string[]
  ) => {
    if (!activeNotebook) return;
    updateNotebook(activeNotebook.id, (nb) => ({
      ...nb,
      wrongQuestionIds: wrongQuestionIds ?? nb.wrongQuestionIds,
      stats: {
        ...nb.stats,
        quizAttempts: nb.stats.quizAttempts + 1,
        quizBestScore: Math.max(nb.stats.quizBestScore ?? 0, scorePercent),
      },
    }));
    setSessions(
      recordStudySession({
        id: uid("sess_qz"),
        notebookId: activeNotebook.id,
        notebookTitle: activeNotebook.title,
        type: "quiz",
        durationMinutes: 12,
        xpEarned: 80 + Math.round(scorePercent * 0.5),
        scorePercent,
        completedAt: new Date().toISOString(),
      })
    );
  };

  const sidebarItems: SidebarNavItem[] = [
    {
      id: "overview",
      label: "Tổng quan",
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: "notes",
      label: "Tài liệu & Đề cương",
      icon: <FileText className="h-4 w-4" />,
      badge: notebooks.length,
    },
    {
      id: "flashcards",
      label: "Flashcard FSRS",
      icon: <Layers className="h-4 w-4" />,
      badge: dueCount > 0 ? dueCount : undefined,
    },
    {
      id: "tutor",
      label: "Lumi AI Tutor",
      icon: <MessageSquare className="h-4 w-4" />,
    },
    {
      id: "quizzes",
      label: "Quiz & Luyện đề",
      icon: <CheckSquare className="h-4 w-4" />,
    },
    {
      id: "learning_path",
      label: "Smart Learning Path",
      icon: <Compass className="h-4 w-4" />,
    },
    {
      id: "analytics",
      label: "Learning Analytics",
      icon: <BarChart3 className="h-4 w-4" />,
    },
    {
      id: "study_space",
      label: "Study Space (Nhóm)",
      icon: <Users className="h-4 w-4" />,
      badge: studyRooms.length,
    },
    {
      id: "podcast",
      label: "Shorts & Podcast",
      icon: <Radio className="h-4 w-4" />,
    },
    {
      id: "slides",
      label: "Studio Slide .pptx",
      icon: <Presentation className="h-4 w-4" />,
    },
    {
      id: "feynman",
      label: "Luyện nói Feynman",
      icon: <Mic className="h-4 w-4" />,
    },
    {
      id: "pomodoro",
      label: "Pomodoro & Lịch ôn",
      icon: <Timer className="h-4 w-4" />,
    },
    {
      id: "profile",
      label: "Quyền chia sẻ Phụ huynh",
      icon: <ShieldCheck className="h-4 w-4" />,
    },
  ];

  const notifications = [
    {
      id: "sn_1",
      title: `Bạn có ${dueCount} thẻ Flashcard FSRS đến hạn ôn hôm nay`,
      time: "Lịch ôn thông minh",
    },
    {
      id: "sn_2",
      title: `Tài liệu gần nhất: ${activeNotebook?.title || "Đang sẵn sàng"}`,
      time: "Vừa cập nhật",
    },
  ];

  return (
    <div
      data-role="student"
      data-theme={theme}
      className="lumi-shell min-h-screen flex flex-col"
    >
      <AppHeader
        role="student"
        accountName="Nguyễn Khánh Nhi"
        accountSub="Phân hệ Sinh viên"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Tìm tài liệu, môn học, đề cương..."
        notifications={notifications}
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={() => setSidebarCollapsed((c) => !c)}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((m) => !m)}
        theme={theme}
        onToggleTheme={() => {
          const next: ThemeMode = theme === "light" ? "dark" : "light";
          setTheme(next);
          saveThemeMode(next);
        }}
        isGeminiReady={serverHasKey || Boolean(customApiKey)}
        onOpenSettings={() => setSettingsOpen(true)}
        primaryAction={
          <Button
            variant="primary"
            size="sm"
            onClick={() => setUploadOpen(true)}
            leftIcon={<Plus className="h-3.5 w-3.5" />}
          >
            Tải tài liệu
          </Button>
        }
      />

      <div className="flex-1 flex max-w-[1640px] w-full mx-auto">
        <RoleSidebar
          roleLabel="Phân hệ Sinh viên"
          roleSubLabel="Nguyễn Khánh Nhi • Đại học năm 3"
          navItems={sidebarItems}
          activeNavId={section}
          onSelectNav={(id) => setSection(id as StudentNavSection)}
          collapsed={sidebarCollapsed}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="flex-1 p-5 sm:p-7 lg:p-8 overflow-y-auto">
          {!hydrated || !activeNotebook ? (
            <LoadingState
              title="Đang khởi tạo Phân hệ Sinh viên..."
              description="Đang đồng bộ tài liệu cá nhân, lịch ôn FSRS và tiến độ học tập."
            />
          ) : (
            <StudentDashboard
              activeSection={section}
              onSectionChange={setSection}
              searchQuery={searchQuery}
              notebooks={notebooks}
              activeNotebook={activeNotebook}
              onSelectNotebook={setActiveId}
              onUpdateNotebook={updateNotebook}
              onDeleteNotebook={handleDelete}
              onOpenUpload={() => setUploadOpen(true)}
              onRateCard={handleRateCard}
              onCompleteQuiz={handleCompleteQuiz}
              onUpdateChat={(history: ChatMessage[]) =>
                updateNotebook(activeNotebook.id, (nb) => ({
                  ...nb,
                  chatHistory: history,
                }))
              }
              customApiKey={customApiKey}
              sessions={sessions}
              onRecordPomodoro={(mins) =>
                setSessions(
                  recordStudySession({
                    id: uid("sess_pomo"),
                    notebookId: activeNotebook.id,
                    notebookTitle: activeNotebook.title,
                    type: "pomodoro",
                    durationMinutes: mins,
                    xpEarned: 120,
                    completedAt: new Date().toISOString(),
                  })
                )
              }
              onRecordTutorSession={() =>
                setSessions(
                  recordStudySession({
                    id: uid("sess_tut"),
                    notebookId: activeNotebook.id,
                    notebookTitle: activeNotebook.title,
                    type: "tutor",
                    durationMinutes: 5,
                    xpEarned: 35,
                    completedAt: new Date().toISOString(),
                  })
                )
              }
              learningPath={learningPath || undefined}
              onSaveLearningPath={(cfg) => {
                setLearningPath(cfg);
                saveLearningPath(cfg);
              }}
              studyRooms={studyRooms}
              onSaveStudyRooms={(rooms) => {
                setStudyRooms(rooms);
                saveStudyRooms(rooms);
              }}
              parentPerms={parentPerms || undefined}
              onSaveParentPerms={(perms) => {
                setParentPerms(perms);
                saveParentPermissions(perms);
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

export default function StudentPage() {
  return (
    <Suspense
      fallback={
        <div className="p-10">
          <LoadingState title="Đang tải Phân hệ Sinh viên..." />
        </div>
      }
    >
      <StudentSubsystemContent />
    </Suspense>
  );
}

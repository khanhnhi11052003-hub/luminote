import {
  LearningPathConfig,
  ParentSharingPermissions,
  ProcessingHistoryRecord,
  StudyGroupRoom,
  StudyNotebook,
  StudySessionRecord,
  TeacherAssignmentItem,
  TeacherClassItem,
  TeacherStudentItem,
  ThemeMode,
  UserRole,
} from "@/types/luminote";
import { createSampleNotebook } from "@/lib/sample-notebook";

const NOTEBOOKS_KEY = "luminote_notebooks_v3";
const ROLE_KEY = "luminote_role_v2";
const THEME_KEY = "luminote_student_theme_v1";
const API_KEY_STORAGE = "luminote_custom_gemini_key_v1";
const HISTORY_KEY = "luminote_processing_history_v1";
const SESSIONS_KEY = "luminote_study_sessions_v1";
const LEARNING_PATH_KEY = "luminote_learning_path_v1";
const STUDY_ROOMS_KEY = "luminote_study_rooms_v1";
const PARENT_PERMS_KEY = "luminote_parent_permissions_v1";
const TEACHER_CLASSES_KEY = "luminote_teacher_classes_v1";
const TEACHER_STUDENTS_KEY = "luminote_teacher_students_v1";
const TEACHER_ASSIGNMENTS_KEY = "luminote_teacher_assignments_v1";

function safeGet<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSet<T>(key: string, val: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore storage quota overflow gracefully
  }
}

/* ==========================================================================
   1. NOTEBOOKS
   ========================================================================== */
export function loadNotebooks(): StudyNotebook[] {
  if (typeof window === "undefined") return [createSampleNotebook()];
  try {
    const raw = window.localStorage.getItem(NOTEBOOKS_KEY);
    if (!raw) {
      const initial = [createSampleNotebook()];
      window.localStorage.setItem(NOTEBOOKS_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as StudyNotebook[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const initial = [createSampleNotebook()];
      window.localStorage.setItem(NOTEBOOKS_KEY, JSON.stringify(initial));
      return initial;
    }
    return parsed;
  } catch {
    return [createSampleNotebook()];
  }
}

export function saveNotebooks(notebooks: StudyNotebook[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(NOTEBOOKS_KEY, JSON.stringify(notebooks));
  } catch {
    try {
      const compact = notebooks.map((nb) => ({
        ...nb,
        rawText:
          nb.rawText.length > 60000
            ? nb.rawText.slice(0, 60000) +
              "\n\n... (Nội dung gốc rất dài đã được rút gọn khi lưu cache trình duyệt)"
            : nb.rawText,
      }));
      window.localStorage.setItem(NOTEBOOKS_KEY, JSON.stringify(compact));
    } catch {
      // Ignore gracefully
    }
  }
}

/* ==========================================================================
   2. ROLE, THEME & API KEY
   ========================================================================== */
export function loadRole(): UserRole {
  if (typeof window === "undefined") return "student";
  const val =
    window.localStorage.getItem(ROLE_KEY) ||
    window.localStorage.getItem("luminote_role_v1");
  if (val === "teacher" || val === "lecturer") return "lecturer";
  if (val === "parent") return "parent";
  return "student";
}

export function saveRole(role: UserRole): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ROLE_KEY, role);
}

export function loadThemeMode(): ThemeMode {
  if (typeof window === "undefined") return "light";
  const val = window.localStorage.getItem(THEME_KEY);
  return val === "dark" ? "dark" : "light";
}

export function saveThemeMode(theme: ThemeMode): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(THEME_KEY, theme);
}

export function loadCustomApiKey(): string {
  if (typeof window === "undefined") return "";
  const val = (window.localStorage.getItem(API_KEY_STORAGE) || "").trim();
  if (val.startsWith("AQ.Ab8RN6Kl")) {
    window.localStorage.removeItem(API_KEY_STORAGE);
    return "";
  }
  return val;
}

export function saveCustomApiKey(key: string): void {
  if (typeof window === "undefined") return;
  if (!key.trim()) {
    window.localStorage.removeItem(API_KEY_STORAGE);
  } else {
    window.localStorage.setItem(API_KEY_STORAGE, key.trim());
  }
}

/* ==========================================================================
   3. UPLOAD PROCESSING HISTORY
   ========================================================================== */
export function loadProcessingHistory(): ProcessingHistoryRecord[] {
  return safeGet<ProcessingHistoryRecord[]>(HISTORY_KEY, []);
}

export function appendProcessingHistory(record: ProcessingHistoryRecord): void {
  const existing = loadProcessingHistory();
  const next = [record, ...existing].slice(0, 25);
  safeSet(HISTORY_KEY, next);
}

/* ==========================================================================
   4. STUDY SESSIONS (XP, POMODORO, ANALYTICS & PARENT TIME SYNC)
   ========================================================================== */
const DEFAULT_SESSIONS: StudySessionRecord[] = [
  {
    id: "sess_init_1",
    notebookTitle: "Kinh tế vĩ mô & Lạm phát",
    type: "pomodoro",
    durationMinutes: 25,
    xpEarned: 120,
    completedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    id: "sess_init_2",
    notebookTitle: "Quản trị Chuỗi cung ứng",
    type: "flashcard",
    durationMinutes: 20,
    xpEarned: 150,
    completedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: "sess_init_3",
    notebookTitle: "Kinh tế số & Mô hình Nền tảng",
    type: "quiz",
    durationMinutes: 18,
    xpEarned: 180,
    scorePercent: 88,
    completedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
  {
    id: "sess_init_4",
    notebookTitle: "Kinh tế số & Mô hình Nền tảng",
    type: "tutor",
    durationMinutes: 25,
    xpEarned: 140,
    completedAt: new Date().toISOString(),
  },
];

export function loadStudySessions(): StudySessionRecord[] {
  const loaded = safeGet<StudySessionRecord[] | null>(SESSIONS_KEY, null);
  if (!loaded || !Array.isArray(loaded)) {
    safeSet(SESSIONS_KEY, DEFAULT_SESSIONS);
    return DEFAULT_SESSIONS;
  }
  return loaded;
}

export function recordStudySession(session: StudySessionRecord): StudySessionRecord[] {
  const existing = loadStudySessions();
  const next = [session, ...existing].slice(0, 100);
  safeSet(SESSIONS_KEY, next);
  return next;
}

/* ==========================================================================
   5. SMART LEARNING PATH & STUDY SPACE ROOMS
   ========================================================================== */
export function loadLearningPath(): LearningPathConfig {
  const futureDate = new Date(Date.now() + 21 * 86400000)
    .toISOString()
    .slice(0, 10);
  return safeGet<LearningPathConfig>(LEARNING_PATH_KEY, {
    goalTitle: "Đạt điểm A học phần cuối kỳ",
    examDate: futureDate,
    dailyMinutes: 45,
    targetScore: 85,
    completedStageIds: [],
  });
}

export function saveLearningPath(cfg: LearningPathConfig): void {
  safeSet(LEARNING_PATH_KEY, cfg);
}

const DEFAULT_ROOMS: StudyGroupRoom[] = [
  {
    id: "room_kts",
    name: "Nhóm Ôn thi Kinh tế số & Chuỗi cung ứng",
    subject: "Kinh tế & Quản trị",
    inviteCode: "LUMI-KTS88",
    sharedNotebookTitle: "Kinh tế số: Nền tảng & Dữ liệu",
    members: [
      { name: "Nguyễn Khánh Nhi", role: "Trưởng nhóm", xp: 920 },
      { name: "Hoàng Nam", role: "Thành viên", xp: 860 },
      { name: "Lê Thảo Vy", role: "Thành viên", xp: 790 },
    ],
    messages: [
      {
        id: "rm_1",
        author: "Hoàng Nam",
        text: "Mình vừa ôn xong bộ Flashcard chương Hiệu ứng mạng lưới, câu số 2 dễ nhầm chi phí biên lắm nhé!",
        createdAt: "10:15",
      },
      {
        id: "rm_2",
        author: "Nguyễn Khánh Nhi",
        text: "Cả nhóm làm thử 1 lượt Quiz chung để so điểm xem phần nào cần hỏi lại Lumi Tutor nha.",
        createdAt: "10:22",
      },
    ],
    createdAt: new Date().toISOString(),
  },
];

export function loadStudyRooms(): StudyGroupRoom[] {
  const loaded = safeGet<StudyGroupRoom[] | null>(STUDY_ROOMS_KEY, null);
  if (!loaded || !Array.isArray(loaded) || loaded.length === 0) {
    safeSet(STUDY_ROOMS_KEY, DEFAULT_ROOMS);
    return DEFAULT_ROOMS;
  }
  return loaded;
}

export function saveStudyRooms(rooms: StudyGroupRoom[]): void {
  safeSet(STUDY_ROOMS_KEY, rooms);
}

/* ==========================================================================
   6. PARENT SHARING PERMISSIONS (CONTROLLED BY STUDENT)
   ========================================================================== */
const DEFAULT_PARENT_PERMS: ParentSharingPermissions = {
  shareProgress: true,
  shareStudyTime: true,
  shareQuizResults: true,
  shareGoals: true,
  weeklyGoalHours: 6,
  monthlyGoalSessions: 20,
};

export function loadParentPermissions(): ParentSharingPermissions {
  return safeGet<ParentSharingPermissions>(PARENT_PERMS_KEY, DEFAULT_PARENT_PERMS);
}

export function saveParentPermissions(perms: ParentSharingPermissions): void {
  safeSet(PARENT_PERMS_KEY, perms);
}

/* ==========================================================================
   7. LECTURER PERSISTENT STORE (CLASSES, STUDENTS, ASSIGNMENTS)
   ========================================================================== */
const DEFAULT_CLASSES: TeacherClassItem[] = [
  {
    id: "cls_1",
    code: "KTS-01",
    name: "Kinh tế số & Mô hình Nền tảng",
    schedule: "Thứ 2 & Thứ 5 • 08:00 - 09:45",
    room: "Giảng đường B204",
    studentsCount: 45,
    completionRate: 84,
    averageScore: 81,
    status: "Đang giảng dạy",
  },
  {
    id: "cls_2",
    code: "SCM-02",
    name: "Quản trị Chuỗi cung ứng Hiện đại",
    schedule: "Thứ 3 & Thứ 6 • 10:00 - 11:45",
    room: "Giảng đường A301",
    studentsCount: 52,
    completionRate: 76,
    averageScore: 77,
    status: "Sắp kiểm tra",
  },
  {
    id: "cls_3",
    code: "AIM-03",
    name: "Ứng dụng AI trong Phân tích Kinh doanh",
    schedule: "Thứ 4 • 13:30 - 16:00",
    room: "Phòng Lab C105",
    studentsCount: 38,
    completionRate: 91,
    averageScore: 86,
    status: "Đang giảng dạy",
  },
];

const DEFAULT_STUDENTS: TeacherStudentItem[] = [
  {
    id: "stu_1",
    studentCode: "SV2026014",
    name: "Nguyễn Khánh Nhi",
    classCode: "KTS-01",
    progressPct: 92,
    avgScore: 90,
    lastActive: "Hôm nay",
  },
  {
    id: "stu_2",
    studentCode: "SV2026032",
    name: "Hoàng Nam",
    classCode: "KTS-01",
    progressPct: 85,
    avgScore: 84,
    weakTopic: "Định giá nền tảng hai phía",
    lastActive: "Hôm nay",
  },
  {
    id: "stu_3",
    studentCode: "SV2026089",
    name: "Trần Quốc Bảo",
    classCode: "SCM-02",
    progressPct: 54,
    avgScore: 62,
    weakTopic: "Hiệu ứng Roi da & Dữ liệu POS",
    lastActive: "2 ngày trước",
  },
  {
    id: "stu_4",
    studentCode: "SV2026042",
    name: "Lê Thảo Vy",
    classCode: "AIM-03",
    progressPct: 88,
    avgScore: 87,
    lastActive: "Hôm qua",
  },
];

const DEFAULT_ASSIGNMENTS: TeacherAssignmentItem[] = [
  {
    id: "asg_1",
    title: "Kiểm tra giữa kỳ: Hiệu ứng mạng lưới & Chi phí biên",
    classCode: "KTS-01",
    dueDate: "2026-12-15",
    questionCount: 20,
    submittedCount: 39,
    totalStudents: 45,
    bloomFocus: "Thông hiểu & Vận dụng",
  },
  {
    id: "asg_2",
    title: "Bài tập tình huống: Giải pháp giảm Hiệu ứng Roi da",
    classCode: "SCM-02",
    dueDate: "2026-12-18",
    questionCount: 15,
    submittedCount: 36,
    totalStudents: 52,
    bloomFocus: "Vận dụng cao",
  },
];

export function loadTeacherClasses(): TeacherClassItem[] {
  const loaded = safeGet<TeacherClassItem[] | null>(TEACHER_CLASSES_KEY, null);
  if (!loaded || !Array.isArray(loaded) || loaded.length === 0) {
    safeSet(TEACHER_CLASSES_KEY, DEFAULT_CLASSES);
    return DEFAULT_CLASSES;
  }
  return loaded;
}

export function saveTeacherClasses(list: TeacherClassItem[]): void {
  safeSet(TEACHER_CLASSES_KEY, list);
}

export function loadTeacherStudents(): TeacherStudentItem[] {
  const loaded = safeGet<TeacherStudentItem[] | null>(TEACHER_STUDENTS_KEY, null);
  if (!loaded || !Array.isArray(loaded) || loaded.length === 0) {
    safeSet(TEACHER_STUDENTS_KEY, DEFAULT_STUDENTS);
    return DEFAULT_STUDENTS;
  }
  return loaded;
}

export function saveTeacherStudents(list: TeacherStudentItem[]): void {
  safeSet(TEACHER_STUDENTS_KEY, list);
}

export function loadTeacherAssignments(): TeacherAssignmentItem[] {
  const loaded = safeGet<TeacherAssignmentItem[] | null>(
    TEACHER_ASSIGNMENTS_KEY,
    null
  );
  if (!loaded || !Array.isArray(loaded) || loaded.length === 0) {
    safeSet(TEACHER_ASSIGNMENTS_KEY, DEFAULT_ASSIGNMENTS);
    return DEFAULT_ASSIGNMENTS;
  }
  return loaded;
}

export function saveTeacherAssignments(list: TeacherAssignmentItem[]): void {
  safeSet(TEACHER_ASSIGNMENTS_KEY, list);
}

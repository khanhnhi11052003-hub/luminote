export type UserRole = "student" | "lecturer" | "parent";
export type ThemeMode = "light" | "dark";

export type OutlineFormat = "cornell" | "mindmap" | "comparison" | "cheatsheet";

export type BloomLevel = "Nhận biết" | "Thông hiểu" | "Vận dụng" | "Vận dụng cao";

export type StudyMaterialKind =
  | "outline"
  | "mindmap"
  | "flashcards"
  | "quiz"
  | "slides"
  | "podcast"
  | "shorts";

export interface ExtractedChapter {
  id: string;
  title: string;
  preview: string;
  charCount: number;
}

export interface OutlineSection {
  id: string;
  heading: string;
  cue: string;
  content: string;
  keyPoints: string[];
  sourceType: "source" | "enrichment";
  citation: string;
}

export interface ComparisonTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface OutlineData {
  summary: string;
  sections: OutlineSection[];
  comparisonTable?: ComparisonTable;
}

export interface FSRSState {
  stability: number;
  difficulty: number;
  reps: number;
  lapses: number;
  state: "new" | "learning" | "review" | "relearning";
  nextReviewAt: string;
  lastReviewAt?: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  hint?: string;
  citation: string;
  fsrs: FSRSState;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  memoryTip: string;
  citation: string;
  bloomLevel: BloomLevel;
}

export interface SlideItem {
  id: string;
  title: string;
  subtitle?: string;
  bullets: string[];
  speakerNotes: string;
  layout: "title" | "content" | "two-column" | "summary";
}

export interface PredictedQA {
  question: string;
  suggestedAnswer: string;
}

export interface SlideDeck {
  title: string;
  subtitle: string;
  slides: SlideItem[];
  predictedQA: PredictedQA[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "lumi";
  content: string;
  timestamp: string;
  citation?: string;
  insufficientSource?: boolean;
}

export interface MaterialQualityRating {
  stars: number; // 1..5
  note?: string;
  updatedAt: string;
}

export interface StudyNotebook {
  id: string;
  title: string;
  sourceName: string;
  sourceType: "pdf" | "docx" | "pptx" | "txt" | "paste";
  rawText: string;
  createdAt: string;
  updatedAt: string;
  aiMode: "gemini" | "demo";
  enrichmentEnabled: boolean;
  chapters?: ExtractedChapter[];
  selectedOutputs?: StudyMaterialKind[];
  qualityRating?: MaterialQualityRating;
  wrongQuestionIds?: string[];
  outline: OutlineData;
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
  slideDeck: SlideDeck;
  chatHistory: ChatMessage[];
  stats: {
    quizBestScore?: number;
    quizAttempts: number;
    cardsReviewed: number;
  };
}

/* ==========================================================================
   EXTENDED ECOSYSTEM ENTITIES (STUDENT, LECTURER, PARENT)
   ========================================================================== */

export interface ProcessingHistoryRecord {
  id: string;
  fileName: string;
  charCount: number;
  chaptersCount: number;
  outputs: StudyMaterialKind[];
  status: "completed" | "failed";
  errorMessage?: string;
  notebookId?: string;
  createdAt: string;
}

export interface StudySessionRecord {
  id: string;
  notebookId?: string;
  notebookTitle: string;
  type: "pomodoro" | "flashcard" | "quiz" | "tutor";
  durationMinutes: number;
  xpEarned: number;
  scorePercent?: number;
  completedAt: string;
}

export interface LearningPathConfig {
  goalTitle: string;
  examDate: string;
  dailyMinutes: number;
  targetScore: number;
  completedStageIds: string[];
}

export interface StudyRoomMessage {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface StudyGroupRoom {
  id: string;
  name: string;
  subject: string;
  inviteCode: string;
  sharedNotebookId?: string;
  sharedNotebookTitle?: string;
  members: { name: string; role: string; xp: number }[];
  messages: StudyRoomMessage[];
  createdAt: string;
}

export interface ParentSharingPermissions {
  shareProgress: boolean;
  shareStudyTime: boolean;
  shareQuizResults: boolean;
  shareGoals: boolean;
  weeklyGoalHours: number;
  monthlyGoalSessions: number;
}

export interface TeacherClassItem {
  id: string;
  code: string;
  name: string;
  schedule: string;
  room: string;
  studentsCount: number;
  completionRate: number;
  averageScore: number;
  status: "Đang giảng dạy" | "Sắp kiểm tra" | "Hoàn thành";
}

export interface TeacherStudentItem {
  id: string;
  studentCode: string;
  name: string;
  classCode: string;
  progressPct: number;
  avgScore: number;
  weakTopic?: string;
  lastActive: string;
}

export interface TeacherAssignmentItem {
  id: string;
  title: string;
  classCode: string;
  dueDate: string;
  questionCount: number;
  submittedCount: number;
  totalStudents: number;
  bloomFocus: string;
  notebookId?: string;
}

export type UserRole = "student" | "lecturer" | "parent";
export type ThemeMode = "light" | "dark";

export type OutlineFormat = "cornell" | "mindmap" | "comparison" | "cheatsheet";

export type BloomLevel = "Nhận biết" | "Thông hiểu" | "Vận dụng" | "Vận dụng cao";

export interface OutlineSection {
  id: string;
  heading: string;
  cue: string; // Câu hỏi gợi nhớ bên trái (Cornell) hoặc nhánh chính (Mindmap)
  content: string;
  keyPoints: string[];
  sourceType: "source" | "enrichment";
  citation: string; // Ví dụ: "Từ tài liệu gốc - Đoạn 2" hoặc "Lumi Mở rộng"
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
  stability: number; // Số ngày dự kiến nhớ
  difficulty: number; // 1..10
  reps: number;
  lapses: number;
  state: "new" | "learning" | "review" | "relearning";
  nextReviewAt: string; // ISO string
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
}

export interface StudyNotebook {
  id: string;
  title: string;
  sourceName: string;
  sourceType: "pdf" | "docx" | "txt" | "paste";
  rawText: string;
  createdAt: string;
  updatedAt: string;
  aiMode: "gemini" | "demo";
  enrichmentEnabled: boolean;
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

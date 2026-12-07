import { StudyNotebook, ThemeMode, UserRole } from "@/types/luminote";
import { createSampleNotebook } from "@/lib/sample-notebook";

const NOTEBOOKS_KEY = "luminote_notebooks_v3";
const ROLE_KEY = "luminote_role_v2";
const THEME_KEY = "luminote_student_theme_v1";
const API_KEY_STORAGE = "luminote_custom_gemini_key_v1";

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
    // Nếu tài liệu quá dài vượt hạn mức ~5MB của localStorage trình duyệt,
    // giữ nguyên Đề cương/Flashcard/Quiz/Slide và chỉ rút gọn rawText khi lưu cache.
    try {
      const compact = notebooks.map((nb) => ({
        ...nb,
        rawText:
          nb.rawText.length > 60000
            ? nb.rawText.slice(0, 60000) + "\n\n... (Nội dung gốc rất dài đã được rút gọn khi lưu cache trình duyệt)"
            : nb.rawText,
      }));
      window.localStorage.setItem(NOTEBOOKS_KEY, JSON.stringify(compact));
    } catch {
      // Ignore gracefully
    }
  }
}

export function loadRole(): UserRole {
  if (typeof window === "undefined") return "student";
  const val = window.localStorage.getItem(ROLE_KEY) || window.localStorage.getItem("luminote_role_v1");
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
  // Tự động dọn khóa cũ đã bị thu hồi nếu còn lưu trong trình duyệt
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

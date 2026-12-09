import { NextRequest, NextResponse } from "next/server";
import { ParentSharingPermissions } from "@/types/luminote";

interface RawNotebookSummary {
  id: string;
  title: string;
  chaptersCount: number;
  cardsReviewed: number;
  quizAttempts: number;
  quizBestScore?: number;
  weakTopicsCount: number;
}

interface RawSessionInput {
  durationMinutes: number;
  completedAt: string;
  type: string;
  scorePercent?: number;
}

/**
 * Backend Access-Control Filter cho Phân hệ Phụ huynh:
 * Chỉ trả về các trường dữ liệu đã được tài khoản Sinh viên cấp quyền.
 * Tuyệt đối không bao giờ nhận hoặc trả nội dung rawText / tài liệu cá nhân của sinh viên.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const permissions = body.permissions as ParentSharingPermissions | undefined;
    const period: "week" | "month" =
      body.period === "month" ? "month" : "week";

    if (!permissions || typeof permissions !== "object") {
      return NextResponse.json(
        { error: "Thiếu thông tin xác thực quyền chia sẻ dữ liệu." },
        { status: 403 }
      );
    }

    const notebooks = (
      Array.isArray(body.notebooks) ? body.notebooks : []
    ) as RawNotebookSummary[];
    const sessions = (
      Array.isArray(body.sessions) ? body.sessions : []
    ) as RawSessionInput[];

    const windowDays = period === "month" ? 30 : 7;
    const cutoff = Date.now() - windowDays * 86400000;
    const filteredSessions = sessions.filter(
      (s) => new Date(s.completedAt).getTime() >= cutoff
    );

    const totalMinutes = filteredSessions.reduce(
      (sum, s) => sum + (Number(s.durationMinutes) || 0),
      0
    );

    // Xử lý nghiêm ngặt từng nhóm quyền ở Backend
    const authorizedProgress = permissions.shareProgress
      ? {
          totalDocuments: notebooks.length,
          totalChapters: notebooks.reduce(
            (sum, n) => sum + (n.chaptersCount || 0),
            0
          ),
          totalCardsReviewed: notebooks.reduce(
            (sum, n) => sum + (n.cardsReviewed || 0),
            0
          ),
          sessionsCompleted: filteredSessions.length,
        }
      : null;

    const authorizedStudyTime = permissions.shareStudyTime
      ? {
          totalMinutes,
          formatted: `${Math.floor(totalMinutes / 60)}g ${totalMinutes % 60}p`,
          dailyBars: buildDailyOrWeeklyBars(filteredSessions, period),
        }
      : null;

    const authorizedQuizResults = permissions.shareQuizResults
      ? notebooks.map((n) => ({
          id: n.id,
          subject: n.title,
          attempts: n.quizAttempts,
          bestScore: n.quizBestScore ?? null,
          needsImprovement: n.weakTopicsCount > 0,
        }))
      : null;

    const authorizedGoals = permissions.shareGoals
      ? {
          targetHours:
            period === "month"
              ? permissions.weeklyGoalHours * 4
              : permissions.weeklyGoalHours,
          completionPct: Math.min(
            100,
            Math.round(
              (totalMinutes /
                60 /
                Math.max(
                  1,
                  period === "month"
                    ? permissions.weeklyGoalHours * 4
                    : permissions.weeklyGoalHours
                )) *
                100
            )
          ),
          targetSessions:
            period === "month"
              ? permissions.monthlyGoalSessions
              : Math.max(4, Math.round(permissions.monthlyGoalSessions / 4)),
          completedSessions: filteredSessions.length,
        }
      : null;

    return NextResponse.json({
      period,
      authorized: {
        progress: authorizedProgress,
        studyTime: authorizedStudyTime,
        quizResults: authorizedQuizResults,
        goals: authorizedGoals,
      },
    });
  } catch (err) {
    console.error("[/api/parent-report Error]", err);
    return NextResponse.json(
      { error: "Không thể tổng hợp báo cáo phụ huynh." },
      { status: 500 }
    );
  }
}

function buildDailyOrWeeklyBars(
  sessions: RawSessionInput[],
  period: "week" | "month"
): { label: string; minutes: number }[] {
  if (period === "week") {
    const labels = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
    const buckets = [0, 0, 0, 0, 0, 0, 0];
    for (const s of sessions) {
      const d = new Date(s.completedAt).getDay(); // 0 = CN, 1 = T2..6 = T7
      const idx = d === 0 ? 6 : d - 1;
      buckets[idx] += Number(s.durationMinutes) || 0;
    }
    return labels.map((label, i) => ({ label, minutes: buckets[i] }));
  }

  const buckets = [0, 0, 0, 0];
  const now = Date.now();
  for (const s of sessions) {
    const daysAgo = Math.floor(
      (now - new Date(s.completedAt).getTime()) / 86400000
    );
    const weekIdx = Math.min(3, Math.max(0, 3 - Math.floor(daysAgo / 7)));
    buckets[weekIdx] += Number(s.durationMinutes) || 0;
  }
  return ["Tuần 1", "Tuần 2", "Tuần 3", "Tuần 4"].map((label, i) => ({
    label,
    minutes: buckets[i],
  }));
}

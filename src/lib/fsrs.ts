import { FSRSState } from "@/types/luminote";

export type FSRSRating = 1 | 2 | 3 | 4; // 1: Quên, 2: Khó, 3: Tốt, 4: Dễ

export function createInitialFSRS(): FSRSState {
  return {
    stability: 0,
    difficulty: 5,
    reps: 0,
    lapses: 0,
    state: "new",
    nextReviewAt: new Date().toISOString(),
  };
}

/**
 * Thuật toán lặp lại ngắt quãng lấy cảm hứng từ FSRS v4.5
 * Tính toán độ ổn định trí nhớ (Stability - ngày) và độ khó (Difficulty)
 */
export function scheduleFSRS(current: FSRSState, rating: FSRSRating): {
  next: FSRSState;
  intervalLabel: string;
} {
  const now = new Date();
  let { stability, difficulty, reps, lapses, state } = current;

  if (state === "new") {
    reps = 1;
    if (rating === 1) {
      stability = 0.01; // ~15 phút
      difficulty = Math.min(10, difficulty + 1.5);
      lapses += 1;
      state = "learning";
    } else if (rating === 2) {
      stability = 0.5; // 12 giờ
      difficulty = Math.min(10, difficulty + 0.6);
      state = "learning";
    } else if (rating === 3) {
      stability = 2; // 2 ngày
      state = "review";
    } else {
      stability = 5; // 5 ngày
      difficulty = Math.max(1, difficulty - 0.8);
      state = "review";
    }
  } else {
    if (rating === 1) {
      stability = 0.01;
      difficulty = Math.min(10, difficulty + 1.2);
      lapses += 1;
      state = "relearning";
    } else {
      reps += 1;
      const baseGrowth = rating === 2 ? 1.3 : rating === 3 ? 2.2 : 3.1;
      const diffFactor = Math.max(0.65, 1.35 - difficulty * 0.07);
      stability = Math.max(1, Number((Math.max(stability, 0.8) * baseGrowth * diffFactor).toFixed(2)));
      if (rating === 2) difficulty = Math.min(10, difficulty + 0.4);
      if (rating === 4) difficulty = Math.max(1, difficulty - 0.5);
      state = "review";
    }
  }

  const nextMs = now.getTime() + stability * 24 * 60 * 60 * 1000;
  const nextReviewAt = new Date(nextMs).toISOString();

  return {
    next: {
      stability,
      difficulty: Number(difficulty.toFixed(2)),
      reps,
      lapses,
      state,
      nextReviewAt,
      lastReviewAt: now.toISOString(),
    },
    intervalLabel: formatInterval(stability),
  };
}

export function formatInterval(days: number): string {
  if (days < 0.04) return "15 phút";
  if (days < 1) return `${Math.round(days * 24)} giờ`;
  if (days < 30) return `${Math.round(days)} ngày`;
  const months = Math.round(days / 30);
  return `${months} tháng`;
}

export function isCardDue(fsrs: FSRSState): boolean {
  return new Date(fsrs.nextReviewAt).getTime() <= Date.now();
}

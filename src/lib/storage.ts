"use client";

export interface BirthdayProgress {
  enteredExperience: boolean;
  poppedBalloons: number[];
  cakeWished: boolean;
  flippedCards: number[];
  quizCompleted: boolean;
  viewedMemories: number[];
  scratchRevealed: boolean;
  doorOpened: boolean;
  letterRead: boolean;
  dontClickCount: number;
  foundSecrets: string[];
  finalOpened: boolean;
}

const STORAGE_KEY = "birthday-surprise-2026-progress-v1";

export const defaultProgress: BirthdayProgress = {
  enteredExperience: false,
  poppedBalloons: [],
  cakeWished: false,
  flippedCards: [],
  quizCompleted: false,
  viewedMemories: [],
  scratchRevealed: false,
  doorOpened: false,
  letterRead: false,
  dontClickCount: 0,
  foundSecrets: [],
  finalOpened: false,
};

export function loadProgress(): BirthdayProgress {
  if (typeof window === "undefined") return defaultProgress;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProgress;
    const parsed = JSON.parse(raw) as Partial<BirthdayProgress>;
    return {
      ...defaultProgress,
      ...parsed,
      poppedBalloons: Array.isArray(parsed.poppedBalloons) ? parsed.poppedBalloons : [],
      flippedCards: Array.isArray(parsed.flippedCards) ? parsed.flippedCards : [],
      viewedMemories: Array.isArray(parsed.viewedMemories) ? parsed.viewedMemories : [],
      foundSecrets: Array.isArray(parsed.foundSecrets) ? parsed.foundSecrets : [],
    };
  } catch {
    return defaultProgress;
  }
}

export function saveProgress(progress: BirthdayProgress): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

export function resetProgressStorage(): BirthdayProgress {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
  return defaultProgress;
}

export function getActivityCompletionStats(p: BirthdayProgress) {
  const activities = [
    { id: "balloons", label: "Pop Balloons", done: p.poppedBalloons.length >= 20 },
    { id: "cake", label: "Birthday Cake", done: p.cakeWished },
    { id: "about-you", label: "About You", done: p.flippedCards.length >= 10 },
    { id: "quiz", label: "Fun Quiz", done: p.quizCompleted },
    { id: "memories", label: "Memory Corner", done: p.viewedMemories.length >= 1 },
    { id: "scratch", label: "Scratch Card", done: p.scratchRevealed },
    { id: "door", label: "Mystery Door", done: p.doorOpened },
    { id: "letter", label: "Secret Letter", done: p.letterRead },
    { id: "dont-click", label: "Mystery Button", done: p.dontClickCount > 0 },
    { id: "finale", label: "One Last Thing", done: p.finalOpened },
  ];

  const completedCount = activities.filter((a) => a.done).length;
  return {
    activities,
    completedCount,
    totalCount: activities.length,
    percentage: Math.round((completedCount / activities.length) * 100),
  };
}

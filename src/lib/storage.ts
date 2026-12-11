"use client";

export interface BirthdayProgress {
  enteredExperience: boolean;
  beyondRealityTriggered: boolean;
  poppedBalloons: number[];
  cakeWished: boolean;
  flippedCards: number[];
  littleThingsViewed: number[];
  complimentsSeen: number[];
  quizCompleted: boolean;
  viewedMemories: number[];
  flipbookVisited: boolean;
  cinemaWatched: boolean;
  mosaicRevealed: boolean;
  curtainOpened: boolean;
  puzzleSolved: boolean;
  vaultUnlockedIds: string[];
  openWhenIds: string[];
  wishJarSeenIndices: number[];
  adventureCompleted: boolean;
  wheelSpunCount: number;
  mysteryPhotoRevealed: boolean;
  litStars: number[];
  scratchRevealed: boolean;
  scratchPhotoRevealed: boolean;
  doorOpened: boolean;
  letterRead: boolean;
  dontClickCount: number;
  foundSecrets: string[];
  sixFiguresSkillsViewed: string[];
  careerStarsLit: string[];
  futureLetterOpened: boolean;
  sixFiguresBadgeRevealed: boolean;
  careerChallengeCompleted: boolean;
  finalOpened: boolean;
}

const LIVE_STORAGE_KEY = "birthday-surprise-2026-progress-v3";
const PREVIEW_STORAGE_KEY = "birthday-surprise-2026-dev-preview-v3";

export const defaultProgress: BirthdayProgress = {
  enteredExperience: false,
  beyondRealityTriggered: false,
  poppedBalloons: [],
  cakeWished: false,
  flippedCards: [],
  littleThingsViewed: [],
  complimentsSeen: [],
  quizCompleted: false,
  viewedMemories: [],
  flipbookVisited: false,
  cinemaWatched: false,
  mosaicRevealed: false,
  curtainOpened: false,
  puzzleSolved: false,
  vaultUnlockedIds: [],
  openWhenIds: [],
  wishJarSeenIndices: [],
  adventureCompleted: false,
  wheelSpunCount: 0,
  mysteryPhotoRevealed: false,
  litStars: [],
  scratchRevealed: false,
  scratchPhotoRevealed: false,
  doorOpened: false,
  letterRead: false,
  dontClickCount: 0,
  foundSecrets: [],
  sixFiguresSkillsViewed: [],
  careerStarsLit: [],
  futureLetterOpened: false,
  sixFiguresBadgeRevealed: false,
  careerChallengeCompleted: false,
  finalOpened: false,
};

function getStorageKey(isPreview: boolean) {
  return isPreview ? PREVIEW_STORAGE_KEY : LIVE_STORAGE_KEY;
}

export function loadProgress(isPreview = false): BirthdayProgress {
  if (typeof window === "undefined") return defaultProgress;
  try {
    const raw = window.localStorage.getItem(getStorageKey(isPreview));
    if (!raw) return defaultProgress;
    const parsed = JSON.parse(raw) as Partial<BirthdayProgress>;
    return {
      ...defaultProgress,
      ...parsed,
      poppedBalloons: Array.isArray(parsed.poppedBalloons) ? parsed.poppedBalloons : [],
      flippedCards: Array.isArray(parsed.flippedCards) ? parsed.flippedCards : [],
      littleThingsViewed: Array.isArray(parsed.littleThingsViewed) ? parsed.littleThingsViewed : [],
      complimentsSeen: Array.isArray(parsed.complimentsSeen) ? parsed.complimentsSeen : [],
      viewedMemories: Array.isArray(parsed.viewedMemories) ? parsed.viewedMemories : [],
      vaultUnlockedIds: Array.isArray(parsed.vaultUnlockedIds) ? parsed.vaultUnlockedIds : [],
      openWhenIds: Array.isArray(parsed.openWhenIds) ? parsed.openWhenIds : [],
      wishJarSeenIndices: Array.isArray(parsed.wishJarSeenIndices)
        ? parsed.wishJarSeenIndices
        : [],
      litStars: Array.isArray(parsed.litStars) ? parsed.litStars : [],
      foundSecrets: Array.isArray(parsed.foundSecrets) ? parsed.foundSecrets : [],
      sixFiguresSkillsViewed: Array.isArray(parsed.sixFiguresSkillsViewed)
        ? parsed.sixFiguresSkillsViewed
        : [],
      careerStarsLit: Array.isArray(parsed.careerStarsLit) ? parsed.careerStarsLit : [],
    };
  } catch {
    return defaultProgress;
  }
}

export function saveProgress(progress: BirthdayProgress, isPreview = false): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(getStorageKey(isPreview), JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

export function resetProgressStorage(isPreview = false): BirthdayProgress {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(getStorageKey(isPreview));
    } catch {
      // Ignore
    }
  }
  return defaultProgress;
}

export function getActivityCompletionStats(p: BirthdayProgress) {
  const activities = [
    { id: "story-scroll", label: "Scroll Story", done: true },
    { id: "memories", label: "Memory Wall", done: p.viewedMemories.length >= 1 },
    { id: "flipbook", label: "Photo Album", done: p.flipbookVisited },
    { id: "cinema", label: "Memory Cinema", done: p.cinemaWatched },
    { id: "mosaic", label: "Photo Mosaic", done: p.mosaicRevealed },
    { id: "curtain", label: "Curtain Reveal", done: p.curtainOpened },
    { id: "puzzle", label: "Photo Puzzle", done: p.puzzleSolved },
    { id: "vault", label: "Photo Vault", done: p.vaultUnlockedIds.length >= 1 },
    { id: "balloons", label: "Balloon Game", done: p.poppedBalloons.length >= 20 },
    { id: "cake", label: "Birthday Cake", done: p.cakeWished },
    { id: "about-you", label: "About You Cards", done: p.flippedCards.length >= 10 },
    { id: "little-things", label: "Little Things", done: p.littleThingsViewed.length >= 3 },
    { id: "compliments", label: "Compliments", done: p.complimentsSeen.length >= 3 },
    { id: "quiz", label: "Know Me Quiz", done: p.quizCompleted },
    { id: "wish-jar", label: "Wish Jar", done: p.wishJarSeenIndices.length >= 1 },
    { id: "constellation", label: "Sky of Wishes", done: p.litStars.length >= 5 },
    { id: "open-when", label: "Open When", done: p.openWhenIds.length >= 1 },
    { id: "spin-wheel", label: "Spin Wheel", done: p.wheelSpunCount >= 1 },
    { id: "adventure", label: "Adventure", done: p.adventureCompleted },
    { id: "mystery-photo", label: "Mystery Gift Photo", done: p.mysteryPhotoRevealed },
    { id: "scratch", label: "Scratch Card", done: p.scratchRevealed },
    { id: "scratch-photo", label: "Scratch Photo", done: p.scratchPhotoRevealed },
    { id: "door", label: "Mystery Door", done: p.doorOpened },
    { id: "project-six-figures", label: "Project Six Figures", done: p.futureLetterOpened || p.sixFiguresBadgeRevealed || p.careerChallengeCompleted },
    { id: "living-ascii", label: "Living ASCII & AR", done: p.beyondRealityTriggered },
    { id: "letter", label: "Secret Letter", done: p.letterRead },
    { id: "dont-click", label: "Don't Click", done: p.dontClickCount > 0 },
    { id: "finale", label: "Final Surprise", done: p.finalOpened },
  ];

  const completedCount = activities.filter((a) => a.done).length;
  return {
    activities,
    completedCount,
    totalCount: activities.length,
    percentage: Math.round((completedCount / activities.length) * 100),
  };
}

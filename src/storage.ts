import type { Quiz, Section, StudyStats } from "./types";

const QUIZZES_KEY = "study-loop:quizzes";
const STATS_KEY = "study-loop:stats";
const SECTIONS_KEY = "study-loop:sections";

const EMPTY_STATS: StudyStats = {
  attempts: 0,
  mistakes: 0,
  completed: 0,
  progressByQuiz: {},
  questionStats: {},
  quizStats: {},
};

export function loadQuizzes(): Quiz[] {
  try {
    return JSON.parse(localStorage.getItem(QUIZZES_KEY) ?? "[]") as Quiz[];
  } catch {
    return [];
  }
}

export function saveQuizzes(quizzes: Quiz[]) {
  localStorage.setItem(QUIZZES_KEY, JSON.stringify(quizzes));
}

export function loadSections(): Section[] {
  try {
    return JSON.parse(localStorage.getItem(SECTIONS_KEY) ?? "[]") as Section[];
  } catch {
    return [];
  }
}

export function saveSections(sections: Section[]) {
  localStorage.setItem(SECTIONS_KEY, JSON.stringify(sections));
}

export function loadStats(): StudyStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return { ...EMPTY_STATS };
    // Se completan los campos nuevos para datos guardados con la versión anterior.
    return { ...EMPTY_STATS, ...(JSON.parse(raw) as Partial<StudyStats>) };
  } catch {
    return { ...EMPTY_STATS };
  }
}

export function saveStats(stats: StudyStats) {
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
}

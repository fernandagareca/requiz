import type { QuestionStat, QuizStat, StudyStats } from "./types";

const emptyQuizStat = (): QuizStat => ({
  attempts: 0,
  mistakes: 0,
  completed: 0,
  runs: 0,
  lastPercent: 0,
  bestPercent: 0,
});

/** Registra una respuesta (acierto o error) de una pregunta. */
export function recordAnswer(
  current: StudyStats,
  quizId: string,
  questionId: string,
  correct: boolean
): StudyStats {
  const prevQ: QuestionStat = current.questionStats?.[questionId] ?? {
    attempts: 0,
    mistakes: 0,
  };
  const prevQuiz = current.quizStats?.[quizId] ?? emptyQuizStat();

  return {
    ...current,
    attempts: current.attempts + 1,
    mistakes: current.mistakes + (correct ? 0 : 1),
    questionStats: {
      ...current.questionStats,
      [questionId]: {
        attempts: prevQ.attempts + 1,
        mistakes: prevQ.mistakes + (correct ? 0 : 1),
      },
    },
    quizStats: {
      ...current.quizStats,
      [quizId]: {
        ...prevQuiz,
        attempts: prevQuiz.attempts + 1,
        mistakes: prevQuiz.mistakes + (correct ? 0 : 1),
      },
    },
  };
}

/** Registra que se dominó el cuestionario completo (cuenta como ronda completada). */
export function recordCompleted(current: StudyStats, quizId: string): StudyStats {
  const prevQuiz = current.quizStats?.[quizId] ?? emptyQuizStat();
  return {
    ...current,
    completed: current.completed + 1,
    quizStats: {
      ...current.quizStats,
      [quizId]: { ...prevQuiz, completed: prevQuiz.completed + 1 },
    },
  };
}

/** Registra el resultado de una pasada completa en modo normal. */
export function recordRun(
  current: StudyStats,
  quizId: string,
  percent: number
): StudyStats {
  const prevQuiz = current.quizStats?.[quizId] ?? emptyQuizStat();
  return {
    ...current,
    quizStats: {
      ...current.quizStats,
      [quizId]: {
        ...prevQuiz,
        runs: prevQuiz.runs + 1,
        lastPercent: percent,
        bestPercent: Math.max(prevQuiz.bestPercent, percent),
      },
    },
  };
}

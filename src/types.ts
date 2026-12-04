export type QuestionType = "multiple" | "boolean" | "text";

export interface Question {
  id: string;
  statement: string;
  type: QuestionType;
  options: string[];
  correctAnswer: string;
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  questions: Question[];
  createdAt: string;
  updatedAt: string;
  /** Sección (materia) a la que pertenece. Vacío = sin sección. */
  sectionId?: string;
}

/** Sección para agrupar cuestionarios (por ejemplo, por materia). */
export interface Section {
  id: string;
  name: string;
  createdAt: string;
}

export interface QuizProgress {
  correct: number; // preguntas acertadas en la última ronda
  total: number;   // total de preguntas del quiz (al momento de practicar)
}

/** Aciertos y errores acumulados de una pregunta. */
export interface QuestionStat {
  attempts: number;
  mistakes: number;
}

/** Estadísticas acumuladas de un cuestionario. */
export interface QuizStat {
  attempts: number;
  mistakes: number;
  completed: number;   // veces que se dominó completo (sin errores pendientes)
  runs: number;        // pasadas completas en modo normal
  lastPercent: number; // % de aciertos de la última pasada completa (modo normal)
  bestPercent: number; // mejor % de aciertos en una pasada completa (modo normal)
}

export interface StudyStats {
  attempts: number;
  mistakes: number;
  completed: number;
  progressByQuiz: Record<string, QuizProgress>;
  /** Por id de pregunta. Opcional para que funcionen datos guardados antes. */
  questionStats?: Record<string, QuestionStat>;
  /** Por id de cuestionario. Opcional para que funcionen datos guardados antes. */
  quizStats?: Record<string, QuizStat>;
}

export type PracticeMode = "survival" | "normal";

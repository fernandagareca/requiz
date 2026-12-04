import type { Quiz } from "./types";

/** Id especial de la "materia" que agrupa los cuestionarios que no tienen materia. */
export const NO_SUBJECT = "none";

/** Pantalla de la materia a la que pertenece un cuestionario. */
export const subjectPath = (quiz: Pick<Quiz, "sectionId">) =>
  `/subjects/${quiz.sectionId || NO_SUBJECT}`;

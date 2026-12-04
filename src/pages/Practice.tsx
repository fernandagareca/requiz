
import { Link, useParams, useSearchParams } from "react-router-dom";

import type { PracticeMode, Quiz, StudyStats } from "../types";
import "./Practice.css";
import NormalSession from "../components/practice/NormalSession";
import SurvivalSession from "../components/practice/SurvivalSession";


interface Props {
  quizzes: Quiz[];
  onStats: (update: (current: StudyStats) => StudyStats) => void;
}

export default function Practice({ quizzes, onStats }: Props) {
  const { id } = useParams();
  const [searchParams] = useSearchParams();

  const quiz = quizzes.find((item) => item.id === id);

  if (!quiz) {
    return (
      <div className="empty-state">
        <h2>No encontramos ese cuestionario</h2>
        <Link to="/subjects">Volver a materias</Link>
      </div>
    );
  }

  if (quiz.questions.length === 0) {
    return (
      <div className="empty-state">
        <h2>Este cuestionario todavía no tiene preguntas</h2>
        <Link to={`/edit/${quiz.id}`}>Agregar preguntas</Link>
      </div>
    );
  }

  const modeParam = searchParams.get("mode");
  const mode: PracticeMode | null =
    modeParam === "normal" || modeParam === "survival" ? modeParam : null;

  return (
    <>
      {!mode ? (
        <div>
          <Link to="/subjects">Volver a materias</Link>
        </div>
      ) : mode === "normal" ? (
        <NormalSession key={`${quiz.id}-normal`} quiz={quiz} onStats={onStats} />
      ) : (
        <SurvivalSession key={`${quiz.id}-survival`} quiz={quiz} onStats={onStats} />
      )}
    </>
  );
}

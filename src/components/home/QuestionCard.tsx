import { Link } from "react-router-dom";
import {
  BookOpen,
  ChartNoAxesColumn,
  Clock3,
  FolderInput,
  Play,
  Pencil,
  Trash2,
} from "lucide-react";
import type { Quiz } from "../../types";
import "../../pages/Dashboard.css";


interface Props {
  quiz: Quiz;
  /** Nombre de la materia, si pertenece a una. */
  subject?: string;
  correct: number;
  total: number;
  onDelete: ()=> void;
  /** Si se pasa, aparece el botón para mover el cuestionario a otra materia. */
  onMove?: () => void;
  onPractice: (quiz: Quiz) => void;
}

export const QuestionCard = ({ quiz, subject, correct, total, onDelete, onMove ,onPractice}: Props) => {
  const percent = total === 0 ? 0 : Math.round((correct / total) * 100);

  return (
    <article className="quiz-card">
      <div className="quiz-card-top">
        <span className="quiz-icon">
          <BookOpen size={19} />
        </span>
        <span className="question-count">
          {quiz.questions.length} preguntas
        </span>
      </div>

      {subject && <span className="subject-tag">{subject}</span>}

      <h3>{quiz.title}</h3>

      <p className="quiz-description">
        {quiz.description || "Sin descripción"}
      </p>

      <div className="quiz-meta">
        <Clock3 size={14} />
        Actualizado{" "}
        {new Date(quiz.updatedAt).toLocaleDateString("es-AR")}
      </div>

      {/* Barra de racha */}
      <div className="quiz-progress">
        <div className="quiz-progress-info">
          <span>Mejor Racha: {correct} de {total}</span>
          <span>{percent}%</span>
        </div>
        <div className="quiz-progress-track">
          <div
            className="quiz-progress-bar"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <div className="quiz-actions">

        <Link
          className="icon-button"
          aria-label="Ver estadísticas"
          title="Estadísticas"
          to={`/statistics?quiz=${quiz.id}`}
        >
          <ChartNoAxesColumn size={16} />
        </Link>

        {onMove && (
          <button
            className="icon-button"
            aria-label="Mover a otra materia"
            title="Mover a otra materia"
            onClick={onMove}
          >
            <FolderInput size={16} />
          </button>
        )}
        <button
          type="button"
          className="button button-primary"
          onClick={() => onPractice(quiz)}
        >
          <Play size={15} />
          Practicar
        </button>
        <Link
          className="icon-button"
          aria-label="Editar"
          title="Editar"
          to={`/edit/${quiz.id}`}
        >
          <Pencil size={16} />
        </Link>

        <button
          className="icon-button danger"
          aria-label="Eliminar"
          title="Eliminar"
          onClick={onDelete}
        >
          <Trash2 size={16} />
        </button>
      </div>
    </article>
  );
};
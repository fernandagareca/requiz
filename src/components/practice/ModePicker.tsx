import { Flame, ListChecks, X } from "lucide-react";
import type { PracticeMode, Quiz } from "../../types";

interface Props {
  quiz: Quiz;
  onPick: (mode: PracticeMode) => void;
  onCancel: () => void;
}

/** Pantalla para elegir cómo practicar un cuestionario. */
export function ModePicker({ quiz, onPick, onCancel }: Props) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div
        className="practice-wrap modal-panel"
        onClick={(e) => e.stopPropagation()}  // evita que clics internos cierren
      >
        <button
          className="confirm-close"
          onClick={onCancel}
          aria-label="Cerrar"
        >
          <X size={18} />
        </button>

        <div className="practice-heading">
          <span className="eyebrow">ELEGÍ UN MODO</span>
          <h1>{quiz.title}</h1>
          <p className="description-text">
            {quiz.questions.length} pregunta
            {quiz.questions.length === 1 ? "" : "s"}
          </p>
        </div>

        <div className="mode-grid">
          <button
            type="button"
            className="mode-card"
            onClick={() => onPick("normal")}
          >
            <span className="mode-icon">
              <ListChecks size={22} />
            </span>
            <h3>Modo normal</h3>
            <p>
              Respondés todas las preguntas sin reiniciar. Al final ves tu
              resultado y podés repasar solo las que te equivocaste.
            </p>
          </button>

          <button
            type="button"
            className="mode-card"
            onClick={() => onPick("survival")}
          >
            <span className="mode-icon mode-icon-fire">
              <Flame size={22} />
            </span>
            <h3>Modo supervivencia</h3>
            <p>
              Un error y volvés a empezar desde la primera pregunta. Ganás
              cuando respondés todo bien en una misma ronda.
            </p>
          </button>
        </div>
      </div>
    </div>
  );
}
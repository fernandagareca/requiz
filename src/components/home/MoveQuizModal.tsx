import { Check, FolderInput, X } from "lucide-react";
import type { Quiz, Section } from "../../types";
import "./MoveQuizModal.css";

interface Props {
  quiz: Quiz;
  sections: Section[];
  /** sectionId vacío = sin materia */
  onMove: (sectionId: string | undefined) => void;
  onCancel: () => void;
}

/** Ventana para elegir a qué materia se mueve un cuestionario. */
export default function MoveQuizModal({ quiz, sections, onMove, onCancel }: Props) {
  const current = sections.some((s) => s.id === quiz.sectionId)
    ? quiz.sectionId
    : undefined;

  const options: { id: string | undefined; name: string }[] = [
    ...sections.map((s) => ({ id: s.id as string | undefined, name: s.name })),
    { id: undefined, name: "Sin materia" },
  ];

  return (
    <div className="move-overlay" onClick={onCancel}>
      <div
        className="move-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="move-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="move-close" onClick={onCancel} aria-label="Cerrar">
          <X size={18} />
        </button>

        <div className="move-icon">
          <FolderInput size={24} />
        </div>
        <h3 id="move-title">Mover cuestionario</h3>
        <p>
          Elegí la materia para <strong>{quiz.title}</strong>. Se mueve, no se
          duplica.
        </p>

        <ul className="move-list">
          {options.map((option) => {
            const isCurrent = option.id === current;
            return (
              <li key={option.id ?? "none"}>
                <button
                  type="button"
                  disabled={isCurrent}
                  onClick={() => onMove(option.id)}
                >
                  <span>{option.name}</span>
                  {isCurrent && (
                    <small>
                      <Check size={13} /> Está acá
                    </small>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

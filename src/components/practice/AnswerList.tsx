import { CheckCircle2, XCircle } from "lucide-react";
import type { Question } from "../../types";

interface Props {
  question: Question;
  answer: string;
  feedback: "correct" | "wrong" | null;
  onSelect: (option: string) => void;
}

/** Lista de opciones de una pregunta (compartida por todos los modos). */
export function AnswerList({ question, answer, feedback, onSelect }: Props) {
  const options =
    question.type === "boolean"
      ? ["Verdadero", "Falso"]
      : question.options.filter((o) => o.trim());

  return (
    <div className="answer-options">
      {options.map((option, i) => (
        <button
          type="button"
          key={`${option}-${i}`}
          disabled={!!feedback}
          className={[
            "answer-option",
            answer === option ? "selected" : "",
            feedback && option === question.correctAnswer ? "is-correct" : "",
            feedback === "wrong" && answer === option ? "is-wrong" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          onClick={() => onSelect(option)}
        >
          <span className="answer-letter">
            {question.type === "boolean"
              ? i === 0
                ? "V"
                : "F"
              : String.fromCharCode(65 + i)}
          </span>

          <span className="answer-text">{option}</span>

          {feedback === "correct" && answer === option && (
            <CheckCircle2 size={18} />
          )}
          {feedback === "wrong" && answer === option && <XCircle size={18} />}
        </button>
      ))}
    </div>
  );
}

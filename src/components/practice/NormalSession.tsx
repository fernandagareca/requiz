import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Trophy,
  ListChecks,
  RotateCcw,
  Repeat,
} from "lucide-react";

import { subjectPath } from "../../paths";
import type { Question, Quiz, StudyStats } from "../../types";
import { recordAnswer, recordCompleted, recordRun } from "../../stats";
import { AnswerList } from "./AnswerList";

interface Props {
  quiz: Quiz;
  onStats: (update: (current: StudyStats) => StudyStats) => void;
}

/**
 * Modo normal: se responden todas las preguntas sin reiniciar.
 * Al final se puede repasar solo lo que se falló, ronda tras ronda,
 * hasta que no quede ninguna pendiente.
 */
export default function NormalSession({ quiz, onStats }: Props) {
  // Preguntas de la ronda actual (la ronda 1 es el cuestionario completo)
  const [queue, setQueue] = useState<Question[]>(quiz.questions);
  const [round, setRound] = useState(1);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [wrong, setWrong] = useState<Question[]>([]); // falladas en esta ronda
  const [finished, setFinished] = useState(false);

  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const isReview = round > 1;

  function startRound(questions: Question[], nextRound: number) {
    window.clearTimeout(timer.current);
    setQueue(questions);
    setRound(nextRound);
    setIndex(0);
    setAnswer("");
    setFeedback(null);
    setWrong([]);
    setFinished(false);
  }

  /** Avanza a la siguiente pregunta o cierra la ronda. */
  function goNext(wrongSoFar: Question[]) {
    if (index === queue.length - 1) {
      const correctCount = queue.length - wrongSoFar.length;
      const percent = Math.round((correctCount / queue.length) * 100);
      if (round === 1) onStats((s) => recordRun(s, quiz.id, percent));
      if (wrongSoFar.length === 0) onStats((s) => recordCompleted(s, quiz.id));
      setFinished(true);
      return;
    }
    setIndex(index + 1);
    setAnswer("");
    setFeedback(null);
  }

  function check(option: string) {
    if (feedback) return;
    const question = queue[index];
    const isCorrect = option === question.correctAnswer;

    setAnswer(option);
    setFeedback(isCorrect ? "correct" : "wrong");
    onStats((s) => recordAnswer(s, quiz.id, question.id, isCorrect));

    if (isCorrect) {
      timer.current = window.setTimeout(() => goNext(wrong), 650);
    } else {
      // Al fallar se espera a que la persona toque "Siguiente" para poder leer la respuesta
      setWrong((w) => [...w, question]);
    }
  }

  // ---------------- Resumen de la ronda ----------------
  if (finished) {
    const total = queue.length;
    const correctCount = total - wrong.length;
    const percent = Math.round((correctCount / total) * 100);
    const perfect = wrong.length === 0;

    return (
      <div className="completion-card">
        <div className="completion-icon">
          {perfect ? <Trophy size={32} /> : <ListChecks size={32} />}
        </div>

        <span className="eyebrow">
          {isReview ? `REPASO · RONDA ${round}` : "RESULTADO"}
        </span>

        <h1>
          {perfect
            ? isReview
              ? "¡Ya las dominás todas!"
              : "¡Perfecto!"
            : `${percent}% de aciertos`}
        </h1>

        <p>
          {perfect ? (
            isReview ? (
              <>
                Corregiste todos los errores de <strong>{quiz.title}</strong>.
              </>
            ) : (
              <>
                Respondiste todo <strong>{quiz.title}</strong> sin errores.
              </>
            )
          ) : (
            <>
              Acertaste {correctCount} de {total}. Podés repasar solo las{" "}
              {wrong.length} que fallaste.
            </>
          )}
        </p>

        <div className="result-stats">
          <span>
            <strong>{correctCount}</strong>
            aciertos
          </span>
          <span>
            <strong>{wrong.length}</strong>
            errores
          </span>
          <span>
            <strong>{total}</strong>
            preguntas
          </span>
        </div>

        {!perfect && (
          <ul className="missed-list">
            {wrong.map((q) => (
              <li key={q.id}>
                <strong>{q.statement}</strong>
                <span>Correcta: {q.correctAnswer}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="completion-actions">
          {!perfect && (
            <button
              className="button button-primary"
              onClick={() => startRound(wrong, round + 1)}
            >
              <Repeat size={16} />
              Repasar las que fallé ({wrong.length})
            </button>
          )}

          <button
            className={`button ${perfect ? "button-primary" : "button-secondary"}`}
            onClick={() => startRound(quiz.questions, 1)}
          >
            <RotateCcw size={16} />
            Empezar de nuevo
          </button>
        </div>

        <Link className="back-link centered" to={subjectPath(quiz)}>
          Volver a la materia
        </Link>
      </div>
    );
  }

  // ---------------- Pregunta en curso ----------------
  const question = queue[index];
  const progress = (index / queue.length) * 100;

  return (
    <div className="practice-wrap">
      <Link className="back-link" to={subjectPath(quiz)}>
        <ArrowLeft size={16} />
        Salir de la práctica
      </Link>

      <div className="practice-heading">
        <span className="eyebrow">
          {isReview ? <Repeat size={20} /> : <ListChecks size={20} />}
          {isReview ? `REPASO DE ERRORES · RONDA ${round}` : "MODO NORMAL"}
        </span>

        <h1>{quiz.title}</h1>
      </div>

      <div className="progress-info">
        <span>
          Pregunta {index + 1} de {queue.length}
        </span>
        <span>{Math.round(progress)}% completado</span>
      </div>

      <div className="progress-track">
        <div style={{ width: `${progress}%` }} />
      </div>

      <section className={`practice-card ${feedback ?? ""}`}>
        <span className="question-number">
          PREGUNTA {String(index + 1).padStart(2, "0")}
        </span>

        <h2>{question.statement}</h2>

        <AnswerList
          question={question}
          answer={answer}
          feedback={feedback}
          onSelect={check}
        />

        {feedback === "wrong" && (
          <div className="feedback wrong-feedback">
            <XCircle size={18} />
            <div>
              <strong>Respuesta incorrecta</strong>
              <span>La correcta es: {question.correctAnswer}</span>
            </div>
          </div>
        )}

        {feedback === "correct" && (
          <div className="feedback correct-feedback">
            <CheckCircle2 size={18} />
            <strong>¡Correcto!</strong>
          </div>
        )}

        {feedback === "wrong" && (
          <button
            className="button button-primary next-button"
            onClick={() => goNext(wrong)}
          >
            {index === queue.length - 1 ? "Ver resultado" : "Siguiente"}
            <ArrowRight size={16} />
          </button>
        )}
      </section>

      <div className="practice-footnote">
        <XCircle size={14} />
        Errores en esta ronda: {wrong.length}
      </div>
    </div>
  );
}

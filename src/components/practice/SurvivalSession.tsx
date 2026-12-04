import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowLeft,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Trophy,
  Flame,
  OctagonAlert,
} from "lucide-react";

import { subjectPath } from "../../paths";
import type { Quiz, StudyStats } from "../../types";
import { recordAnswer, recordCompleted } from "../../stats";
import { AnswerList } from "./AnswerList";

interface Props {
  quiz: Quiz;
  onStats: (update: (current: StudyStats) => StudyStats) => void;
}

/** Modo supervivencia: un error y se vuelve a empezar. */
export default function SurvivalSession({ quiz, onStats }: Props) {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [completed, setCompleted] = useState(false);

  // Racha de la sesión
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);

  // Evita que un temporizador pendiente actúe después de salir de la pantalla
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Reiniciar ronda (conserva el mejor puntaje de la sesión)
  function restart() {
    setIndex(0);
    setAnswer("");
    setFeedback(null);
    setCompleted(false);
    setStreak(0);
  }

  // Reiniciar todo (nueva sesión)
  function restartFull() {
    restart();
    setBestStreak(0);
  }

  function check(option: string) {
    if (feedback) return;
    setAnswer(option);
    const question = quiz.questions[index];
    const total = quiz.questions.length;
    const isCorrect = option === question.correctAnswer;

    // ACIERTO
    if (isCorrect) {
      setFeedback("correct");

      const newStreak = streak + 1;
      setStreak(newStreak);
      setBestStreak((prev) => Math.max(prev, newStreak));

      const reached = index + 1;
      const isLast = index === total - 1;

      onStats((current) => {
        let next = recordAnswer(current, quiz.id, question.id, true);
        const prev = next.progressByQuiz?.[quiz.id];
        next = {
          ...next,
          progressByQuiz: {
            ...next.progressByQuiz,
            [quiz.id]: {
              correct: Math.max(prev?.correct ?? 0, reached),
              total,
            },
          },
        };
        return isLast ? recordCompleted(next, quiz.id) : next;
      });

      timer.current = window.setTimeout(() => {
        if (isLast) {
          setCompleted(true);
        } else {
          setIndex((c) => c + 1);
          setAnswer("");
          setFeedback(null);
        }
      }, 650);

      return;
    }

    // FALLO → reset a 0 (el bestStreak se conserva)
    setFeedback("wrong");
    setMistakes((c) => c + 1);
    setStreak(0);

    onStats((current) => {
      const next = recordAnswer(current, quiz.id, question.id, false);
      const prev = next.progressByQuiz?.[quiz.id];
      return {
        ...next,
        progressByQuiz: {
          ...next.progressByQuiz,
          [quiz.id]: {
            correct: Math.max(prev?.correct ?? 0, index),
            total,
          },
        },
      };
    });

    timer.current = window.setTimeout(() => restart(), 1100);
  }

  // Pantalla de finalización
  if (completed) {
    return (
      <div className="completion-card">
        <div className="completion-icon">
          <Trophy size={32} />
        </div>

        <span className="eyebrow">OBJETIVO ALCANZADO</span>

        <h1>¡Lo lograste!</h1>

        <p>
          Completaste <strong>{quiz.title}</strong> respondiendo todas las
          preguntas correctamente en una misma ronda.
        </p>

        <div className="result-stats">
          <span>
            <strong>{quiz.questions.length}</strong>
            preguntas
          </span>
          <span>
            <strong>{mistakes}</strong>
            errores
          </span>
          <span>
            <strong>{bestStreak}</strong>
            mejor racha
          </span>
        </div>

        <button className="button button-primary" onClick={restartFull}>
          <RotateCcw size={16} />
          Practicar otra vez
        </button>

        <Link className="back-link centered" to={subjectPath(quiz)}>
          Volver a la materia
        </Link>
      </div>
    );
  }

  const question = quiz.questions[index];
  const progress = (index / quiz.questions.length) * 100;

  return (
    <div className="practice-wrap">
      <Link className="back-link" to={subjectPath(quiz)}>
        <ArrowLeft size={16} />
        Salir de la práctica
      </Link>

      <div className="practice-heading">
        <span className="eyebrow">
          <Flame size={20} />
          MODO SUPERVIVENCIA
        </span>

        <h1>{quiz.title}</h1>

        <p className="description-text">
          <OctagonAlert size={16} />
          Un error y volvés a empezar desde la primera pregunta.
        </p>
      </div>

      <div className="streak-info">
        <Flame size={14} />
        Mejor racha de la sesión: {bestStreak}
      </div>

      <div className="progress-info">
        <span>
          Pregunta {index + 1} de {quiz.questions.length}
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
              <span>Volvemos al comienzo del cuestionario...</span>
            </div>
          </div>
        )}

        {feedback === "correct" && (
          <div className="feedback correct-feedback">
            <CheckCircle2 size={18} />
            <strong>¡Correcto!</strong>
          </div>
        )}
      </section>

      <div className="practice-footnote">
        <RotateCcw size={14} />
        Errores en esta sesión: {mistakes}
      </div>
    </div>
  );
}

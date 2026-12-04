import { useSearchParams } from "react-router-dom";
import {
  ChartNoAxesColumn,
  CircleCheck,
  CircleX,
  BookOpen,
  Target,
  Trophy,
  History,
  TriangleAlert,
} from "lucide-react";

import type { Quiz, Section, StudyStats } from "../types";
import "./Statistics.css";

interface Props {
  quizzes: Quiz[];
  sections: Section[];
  stats: StudyStats;
}

interface Row {
  id: string;
  statement: string;
  quizTitle: string;
  attempts: number;
  mistakes: number;
}

const pct = (part: number, whole: number) =>
  whole === 0 ? 0 : Math.round((part / whole) * 100);

export default function Statistics({ quizzes, sections, stats }: Props) {
  const [params, setParams] = useSearchParams();
  const selected = quizzes.find((q) => q.id === params.get("quiz")) ?? null;

  const scopeQuizzes = selected ? [selected] : quizzes;

  // Estadísticas de cada pregunta de los cuestionarios del alcance elegido
  const rows: Row[] = scopeQuizzes.flatMap((quiz) =>
    quiz.questions.map((q) => ({
      id: q.id,
      statement: q.statement,
      quizTitle: quiz.title,
      attempts: stats.questionStats?.[q.id]?.attempts ?? 0,
      mistakes: stats.questionStats?.[q.id]?.mistakes ?? 0,
    }))
  );

  // Las que más errores acumulan primero; a igualdad, mayor porcentaje de error
  const hardest = rows
    .filter((r) => r.mistakes > 0)
    .sort(
      (a, b) =>
        b.mistakes - a.mistakes ||
        pct(b.mistakes, b.attempts) - pct(a.mistakes, a.attempts)
    )
    .slice(0, 10);

  const attempts = selected
    ? stats.quizStats?.[selected.id]?.attempts ?? 0
    : stats.attempts;
  const mistakes = selected
    ? stats.quizStats?.[selected.id]?.mistakes ?? 0
    : stats.mistakes;
  const completed = selected
    ? stats.quizStats?.[selected.id]?.completed ?? 0
    : stats.completed;
  const quizStat = selected ? stats.quizStats?.[selected.id] : undefined;

  const cards = [
    selected
      ? { label: "Preguntas", value: selected.questions.length, icon: BookOpen }
      : { label: "Cuestionarios", value: quizzes.length, icon: BookOpen },
    { label: "Respuestas Realizadas", value: attempts, icon: Target },
    {
      label: "Aciertos",
      value: attempts === 0 ? "–" : `${pct(attempts - mistakes, attempts)}%`,
      icon: CircleCheck,
    },
    { label: "Respuestas incorrectas", value: mistakes, icon: CircleX },
    { label: "Rondas completadas", value: completed, icon: Trophy },
    ...(selected
      ? [
          {
            label: "Último resultado (modo normal)",
            value: quizStat?.runs ? `${quizStat.lastPercent}%` : "–",
            icon: History,
          },
        ]
      : []),
  ];

  // Resumen por cuestionario (solo cuando se ven todos)
  const sectionName = (quiz: Quiz) =>
    sections.find((s) => s.id === quiz.sectionId)?.name;

  return (
    <>
      {/* Encabezado */}
      <div className="form-heading">
        <span className="eyebrow">SEGUIMIENTO</span>
        <h1>Estadísticas</h1>
        <p>Un resumen de tu actividad de estudio en este dispositivo.</p>
      </div>

      {/* Selector de cuestionario */}
      <div className="stats-scope">
        <label htmlFor="stats-quiz">Ver estadísticas de</label>
        <select
          id="stats-quiz"
          value={selected?.id ?? ""}
          onChange={(e) => setParams(e.target.value ? { quiz: e.target.value } : {})}
        >
          <option value="">Todos los cuestionarios</option>
          {quizzes.map((quiz) => (
            <option key={quiz.id} value={quiz.id}>
              {quiz.title}
              {sectionName(quiz) ? ` · ${sectionName(quiz)}` : ""}
            </option>
          ))}
        </select>
      </div>

      {/* Tarjetas */}
      <div className="stats-grid">
        {cards.map(({ label, value, icon: Icon }) => (
          <div className="stat-card" key={label}>
            <span className="stat-icon">
              <Icon size={20} />
            </span>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>

      {/* Preguntas con más errores */}
      <section className="panel stats-section">
        <h3>
          <TriangleAlert size={18} />
          Preguntas donde más te equivocás
        </h3>

        {hardest.length === 0 ? (
          <p className="stats-empty">
            {attempts === 0
              ? "Todavía no hay datos. Practicá un cuestionario y acá vas a ver en qué preguntas fallás más."
              : "No registraste errores en preguntas todavía. ¡Muy bien!"}
          </p>
        ) : (
          <ol className="hardest-list">
            {hardest.map((row, i) => {
              const rate = pct(row.mistakes, row.attempts);
              return (
                <li key={row.id}>
                  <span className="hardest-rank">{i + 1}</span>
                  <div className="hardest-body">
                    <strong>{row.statement}</strong>
                    {!selected && <small>{row.quizTitle}</small>}
                    <div className="bar-track">
                      <div
                        className="bar-fill bar-danger"
                        style={{ width: `${rate}%` }}
                      />
                    </div>
                  </div>
                  <span className="hardest-count">
                    <strong>
                      {row.mistakes} error{row.mistakes === 1 ? "" : "es"}
                    </strong>
                    <small>
                      de {row.attempts} intento{row.attempts === 1 ? "" : "s"} · {rate}%
                    </small>
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      {/* Resumen por cuestionario */}
      {!selected && quizzes.length > 0 && (
        <section className="panel stats-section">
          <h3>
            <BookOpen size={18} />
            Por cuestionario
          </h3>
          <ul className="quiz-stat-list">
            {quizzes.map((quiz) => {
              const qs = stats.quizStats?.[quiz.id];
              const a = qs?.attempts ?? 0;
              const m = qs?.mistakes ?? 0;
              const acc = pct(a - m, a);
              return (
                <li key={quiz.id}>
                  <button
                    type="button"
                    onClick={() => setParams({ quiz: quiz.id })}
                  >
                    <div className="quiz-stat-head">
                      <strong>{quiz.title}</strong>
                      <span>
                        {a === 0
                          ? "Sin practicar"
                          : `${acc}% de aciertos · ${m} error${m === 1 ? "" : "es"}`}
                      </span>
                    </div>
                    {sectionName(quiz) && <small>{sectionName(quiz)}</small>}
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${a === 0 ? 0 : acc}%` }} />
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Información sobre el progreso */}
      <div className="panel stats-note">
        <ChartNoAxesColumn size={22} />
        <div>
          <h3>Tu progreso, paso a paso</h3>
          <p>
            Las estadísticas se guardan localmente en este navegador. Una ronda
            cuenta como completada cuando terminás un cuestionario sin errores
            pendientes: en modo supervivencia, respondiendo todo bien de
            corrido; en modo normal, cuando ya no te queda ninguna pregunta por
            repasar. Los errores por pregunta se empiezan a registrar desde la
            última actualización de la app.
          </p>
        </div>
      </div>
    </>
  );
}

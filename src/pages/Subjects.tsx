import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Check,
  ChevronRight,
  CircleCheck,
  FileText,
  Folder,
  FolderOpen,
  Plus,
  Star,
  X,
} from "lucide-react";

import type { Quiz, Section, StudyStats } from "../types";
import { themeFor } from "../subjectTheme";
import { NO_SUBJECT } from "../paths";
import "./Subjects.css";

interface Props {
  quizzes: Quiz[];
  sections: Section[];
  stats: StudyStats;
  onCreate: (name: string) => Section;
}

/** % de avance de un conjunto de cuestionarios (mejor racha / total de preguntas). */
export function progressOf(quizzes: Quiz[], stats: StudyStats): number {
  let correct = 0;
  let total = 0;
  for (const quiz of quizzes) {
    const p = stats.progressByQuiz?.[quiz.id];
    correct += Math.min(p?.correct ?? 0, quiz.questions.length);
    total += quiz.questions.length;
  }
  return total === 0 ? 0 : Math.round((correct / total) * 100);
}

export default function Subjects({ quizzes, sections, stats, onCreate }: Props) {
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");

  function submit() {
    const trimmed = name.trim();
    if (!trimmed) return;
    const subject = onCreate(trimmed);
    setName("");
    setCreating(false);
    navigate(`/subjects/${subject.id}`);
  }

  function cancel() {
    setCreating(false);
    setName("");
  }

  // Cuestionarios que todavía no están en ninguna materia
  const loose = quizzes.filter(
    (q) => !sections.some((s) => s.id === q.sectionId)
  );

  const accuracy =
    stats.attempts === 0
      ? "–"
      : `${Math.round(((stats.attempts - stats.mistakes) / stats.attempts) * 100)}%`;

  const summary = [
    { label: "Tu rendimiento general", value: accuracy, icon: CircleCheck, tone: "green" },
    { label: "Materias", value: sections.length, icon: Folder, tone: "pink" },
    { label: "Cuestionarios creados", value: quizzes.length, icon: FileText, tone: "violet" },
    { label: "Respuestas Realizadas", value: stats.attempts, icon: Star, tone: "pink" },
  ];

  return (
    <>
      <div className="form-heading">
        <span className="eyebrow">TU BIBLIOTECA</span>
        <h1>Materias</h1>
        <p>Agrupá tus cuestionarios por materia para tenerlos ordenados.</p>
      </div>

      <div className="subject-summary">
        {summary.map(({ label, value, icon: Icon, tone }) => (
          <div className="subject-stat" key={label}>
            <span className={`subject-stat-icon ${tone}`}>
              <Icon size={22} />
            </span>
            <div>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="section-heading">
        <div className="section-title">
          <h2>
            <Folder size={22} /> Mis materias
          </h2>
        </div>
        <div className="section-line"></div>
        <button
          type="button"
          className="button button-primary"
          onClick={() => setCreating(true)}
        >
          <Plus size={17} />
          Nueva materia
        </button>
      </div>

      <div className="subject-grid">
        {loose.length > 0 && (
          <Link
            to={`/subjects/${NO_SUBJECT}`}
            className="subject-card subject-card-loose"
            style={
              { "--c": "#a5a5bb", "--tint": "#6b6f8a" } as React.CSSProperties
            }
          >
            <span className="subject-card-icon">
              <FolderOpen size={30} />
            </span>
            <div className="subject-card-body">
              <h3>Sin materia</h3>
              <p>
                {loose.length} cuestionario{loose.length === 1 ? "" : "s"} para
                ordenar
              </p>
            </div>
            <span className="subject-card-go">
              <ChevronRight size={18} />
            </span>
          </Link>
        )}

        {sections.map((section, i) => {
          const theme = themeFor(i);
          const Icon = theme.icon;
          const own = quizzes.filter((q) => q.sectionId === section.id);
          const percent = progressOf(own, stats);

          return (
            <Link
              key={section.id}
              to={`/subjects/${section.id}`}
              className="subject-card"
              style={
                { "--c": theme.color, "--tint": theme.tint } as React.CSSProperties
              }
            >
              <span className="subject-card-icon">
                <Icon size={30} />
              </span>
              <div className="subject-card-body">
                <h3>{section.name}</h3>
                <p>
                  {own.length} cuestionario{own.length === 1 ? "" : "s"}
                </p>
              </div>
              <div className="subject-card-progress">
                <div className="subject-bar">
                  <div style={{ width: `${percent}%` }} />
                </div>
                <span>{percent}%</span>
              </div>
              <span className="subject-card-go">
                <ChevronRight size={18} />
              </span>
            </Link>
          );
        })}

        {creating ? (
          <form
            className="subject-create is-editing"
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <input
              autoFocus
              value={name}
              maxLength={40}
              placeholder="Nombre de la materia"
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && cancel()}
            />
            <div className="subject-create-actions">
              <button
                type="button"
                className="button button-secondary"
                onClick={cancel}
              >
                <X size={15} /> Cancelar
              </button>
              <button
                type="submit"
                className="button button-primary"
                disabled={!name.trim()}
              >
                <Check size={15} /> Crear
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            className="subject-create"
            onClick={() => setCreating(true)}
          >
            <Plus size={22} />
            <span>Crear materia</span>
          </button>
        )}
      </div>
    </>
  );
}

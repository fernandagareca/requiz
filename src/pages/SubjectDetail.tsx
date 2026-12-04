import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Check,
  NotebookTabs,
  FolderOpen,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type { PracticeMode } from "../types";
import { ModePicker } from "../components/practice/ModePicker";

import type { Quiz, Section, StudyStats } from "../types";
import { QuestionCard } from "../components/home/QuestionCard";
import ConfirmModal from "../components/home/ConfirmModal";
import MoveQuizModal from "../components/home/MoveQuizModal";
import { NO_SUBJECT } from "../paths";
import { themeFor } from "../subjectTheme";
import { progressOf } from "./Subjects";
import "./Dashboard.css";
import "./Subjects.css";

interface Props {
  quizzes: Quiz[];
  sections: Section[];
  stats: StudyStats;
  onDeleteQuiz: (id: string) => void;
  onMoveQuiz: (id: string, sectionId: string | undefined) => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
}

/** Pantalla de una materia: sus cuestionarios y un botón para volver. */
export default function SubjectDetail({
  quizzes,
  sections,
  stats,
  onDeleteQuiz,
  onMoveQuiz,
  onRename,
  onDelete,
}: Props) {
  const { id } = useParams();
  const navigate = useNavigate();

  // "none" es la materia virtual que agrupa los cuestionarios sin materia
  const isNone = id === NO_SUBJECT;
  const index = sections.findIndex((s) => s.id === id);
  const subject: Section | undefined = isNone
    ? { id: NO_SUBJECT, name: "Sin materia", createdAt: "" }
    : sections[index];

  const [renaming, setRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState("");
  const [confirmSubject, setConfirmSubject] = useState(false);
  const [quizToDelete, setQuizToDelete] = useState<Quiz | null>(null);
  const [quizToMove, setQuizToMove] = useState<Quiz | null>(null);
  const [quizToPractice, setQuizToPractice] = useState<Quiz | null>(null);

  if (!subject) {
    return (
      <div className="empty-state">
        <h2>No encontramos esa materia</h2>
        <Link to="/subjects">Volver a materias</Link>
      </div>
    );
  }

  const theme = isNone
    ? { color: "#a5a5bb", tint: "#6b6f8a", icon: FolderOpen }
    : themeFor(index);
  const Icon = theme.icon;
  const own = isNone
    ? quizzes.filter((q) => !sections.some((s) => s.id === q.sectionId))
    : quizzes.filter((q) => q.sectionId === subject.id);
  const percent = progressOf(own, stats);
  const subjectId = subject.id;
  const createLink = isNone ? "/create" : `/create?section=${subject.id}`;

  function submitRename() {
    const name = renameValue.trim();
    if (name) onRename(subjectId, name);
    setRenaming(false);
  }

  return (
    <>
      <Link className="back-link" to="/subjects">
        <ArrowLeft size={16} />
        Volver a materias
      </Link>

      {/* Encabezado de la materia */}
      <section
        className="subject-hero"
        style={{ "--c": theme.color, "--tint": theme.tint } as React.CSSProperties}
      >
        <span className="subject-card-icon">
          <Icon size={32} />
        </span>

        <div className="subject-hero-body">
          {renaming ? (
            <form
              className="subject-rename"
              onSubmit={(e) => {
                e.preventDefault();
                submitRename();
              }}
            >
              <input
                autoFocus
                value={renameValue}
                maxLength={40}
                onChange={(e) => setRenameValue(e.target.value)}
                onKeyDown={(e) => e.key === "Escape" && setRenaming(false)}
              />
              <button
                type="submit"
                className="icon-button"
                aria-label="Guardar nombre"
                disabled={!renameValue.trim()}
              >
                <Check size={16} />
              </button>
              <button
                type="button"
                className="icon-button"
                aria-label="Cancelar"
                onClick={() => setRenaming(false)}
              >
                <X size={16} />
              </button>
            </form>
          ) : (
            <h1>{subject.name}</h1>
          )}
          <p>
            {own.length} cuestionario{own.length === 1 ? "" : "s"} · {percent}%
            de avance
          </p>
          <div className="subject-bar">
            <div style={{ width: `${percent}%` }} />
          </div>
        </div>

        {!renaming && !isNone && (
          <div className="subject-hero-actions">
            <button
              type="button"
              className="icon-button"
              aria-label="Renombrar materia"
              title="Renombrar"
              onClick={() => {
                setRenameValue(subject.name);
                setRenaming(true);
              }}
            >
              <Pencil size={16} />
            </button>
            <button
              type="button"
              className="icon-button danger"
              aria-label="Eliminar materia"
              title="Eliminar materia"
              onClick={() => setConfirmSubject(true)}
            >
              <Trash2 size={16} />
            </button>
          </div>
        )}
      </section>

      <div className="section-heading">
        <div className="section-title">
          <h2>
            <NotebookTabs size={22} /> Cuestionarios
          </h2>
        </div>
        <div className="section-line"></div>
        <Link className="button button-primary" to={createLink}>
          <Plus size={17} />
          Nuevo cuestionario
        </Link>
      </div>

      {own.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <BookOpen size={26} />
          </div>
          <h3>Esta materia todavía está vacía</h3>
          <p>
            {isNone
              ? "Todos tus cuestionarios ya tienen materia."
              : "Creá un cuestionario o mové uno desde otra materia."}
          </p>
          <Link className="button button-primary" to={createLink}>
            <Plus size={17} />
            Crear cuestionario
          </Link>
        </div>
      ) : (
        <div className="quiz-grid">
          {own.map((quiz) => {
            const progress = stats.progressByQuiz?.[quiz.id];
            return (
              <QuestionCard
                key={quiz.id}
                quiz={quiz}
                correct={progress?.correct ?? 0}
                total={progress?.total ?? quiz.questions.length}
                onDelete={() => setQuizToDelete(quiz)}
                onMove={() => setQuizToMove(quiz)}
                onPractice={(quiz) => setQuizToPractice(quiz)}
              />
            );
          })}
        </div>
      )}
      {quizToPractice && (
        <ModePicker
          quiz={quizToPractice}
          onPick={(mode: PracticeMode) => {
            navigate(`/practice/${quizToPractice.id}?mode=${mode}`);
            setQuizToPractice(null);
          }}
          onCancel={() => setQuizToPractice(null)}
        />
      )}

      {quizToDelete && (
        <ConfirmModal
          title="¿Eliminar cuestionario?"
          message={`¿Estás segura de que querés eliminar "${quizToDelete.title}"? Esta acción no se puede deshacer.`}
          onConfirm={() => {
            onDeleteQuiz(quizToDelete.id);
            setQuizToDelete(null);
          }}
          onCancel={() => setQuizToDelete(null)}
        />
      )}

      {quizToMove && (
        <MoveQuizModal
          quiz={quizToMove}
          sections={sections}
          onMove={(sectionId) => {
            onMoveQuiz(quizToMove.id, sectionId);
            setQuizToMove(null);
          }}
          onCancel={() => setQuizToMove(null)}
        />
      )}

      {confirmSubject && (
        <ConfirmModal
          title="¿Eliminar materia?"
          message={`Se eliminará la materia "${subject.name}". Sus cuestionarios no se borran: quedan en "Sin materia" y los podés mover a otra.`}
          onConfirm={() => {
            onDelete(subject.id);
            navigate("/subjects");
          }}
          onCancel={() => setConfirmSubject(false)}
        />
      )}
    </>
  );
}

import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";

import type { Quiz, Section, StudyStats } from "./types";
import {
  loadQuizzes,
  loadSections,
  loadStats,
  saveQuizzes,
  saveSections,
  saveStats,
} from "./storage";
import {QuizEditor} from "./pages/QuizEditor";
import Practice from "./pages/Practice";
import Statistics from "./pages/Statistics";
import Subjects from "./pages/Subjects";
import SubjectDetail from "./pages/SubjectDetail";
import { Navbar } from "./Navbar";
import { Sun, Moon } from "lucide-react";
import { subjectPath } from "./paths";

export default function App() {
  const [quizzes, setQuizzes] = useState<Quiz[]>(loadQuizzes);
  const [stats, setStats] = useState<StudyStats>(loadStats);
  const [sections, setSections] = useState<Section[]>(loadSections);
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("dark");

  const isDark = theme === "dark";
  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };
  useEffect(() => {
      document.documentElement.setAttribute("data-theme", theme);
    }, [theme]);
  useEffect(() => saveQuizzes(quizzes), [quizzes]);
  useEffect(() => saveStats(stats), [stats]);
  useEffect(() => saveSections(sections), [sections]);

  function upsertQuiz(quiz: Quiz) {
    setQuizzes((current) => {
      const exists = current.some((item) => item.id === quiz.id);
      return exists ? current.map((item) => item.id === quiz.id ? quiz : item) : [quiz, ...current];
    });
    // Si el cuestionario está en una materia, se vuelve a ver esa materia
    navigate(subjectPath(quiz));
  }

  // Mover = cambiar la materia del mismo cuestionario (no se duplica)
  function moveQuiz(id: string, sectionId: string | undefined) {
    setQuizzes((current) =>
      current.map((q) => (q.id === id ? { ...q, sectionId } : q))
    );
  }

  function createSection(name: string): Section {
    const section: Section = {
      id: crypto.randomUUID(),
      name: name.trim(),
      createdAt: new Date().toISOString(),
    };
    setSections((current) => [...current, section]);
    return section;
  }

  function renameSection(id: string, name: string) {
    setSections((current) =>
      current.map((s) => (s.id === id ? { ...s, name: name.trim() } : s))
    );
  }

  // Los cuestionarios de la sección NO se borran: quedan sin sección
  function deleteSection(id: string) {
    setSections((current) => current.filter((s) => s.id !== id));
    setQuizzes((current) =>
      current.map((q) => (q.sectionId === id ? { ...q, sectionId: undefined } : q))
    );
  }

  function deleteQuiz(id: string) {
    setQuizzes((current) => current.filter((quiz) => quiz.id !== id));
  }

  return (
    <div className="app-shell">
      
      <main  className={`main-area ${sidebarCollapsed ? "expanded" : ""}`}>
        <header className="topbar">
          <span>Tu espacio de estudio</span>
          <section className="user-controls">
              <span className="user-chip">m.</span>
              <button
                className={`theme-toggle ${isDark ? "dark" : "light"}`}
                onClick={toggleTheme}
                aria-label="Cambiar tema"
              >
                <span className="theme-toggle-thumb">
                  {isDark ? <Moon size={15} /> : <Sun size={15} />}
                </span>
              </button>
          </section>
        </header>
        
        <Navbar 
          sidebarCollapsed={sidebarCollapsed} 
          setSidebarCollapsed={setSidebarCollapsed}
        />
        <div className="page-content">
          <Routes>
            <Route path="/" element={<Navigate to="/subjects" replace />} />
            <Route path="/subjects" element={<Subjects quizzes={quizzes} sections={sections} stats={stats} onCreate={createSection} />} />
            <Route
              path="/subjects/:id"
              element={
                <SubjectDetail
                  quizzes={quizzes}
                  sections={sections}
                  stats={stats}
                  onDeleteQuiz={deleteQuiz}
                  onMoveQuiz={moveQuiz}
                  onRename={renameSection}
                  onDelete={deleteSection}
                />
              }
            />
            <Route path="/create" element={<QuizEditor sections={sections} onSave={upsertQuiz} />} />
            <Route path="/edit/:id" element={<QuizEditor quizzes={quizzes} sections={sections} onSave={upsertQuiz} />} />
            <Route path="/practice/:id" element={<Practice quizzes={quizzes} onStats={setStats} />} />
            <Route path="/statistics" element={<Statistics quizzes={quizzes} sections={sections} stats={stats} />} />
            <Route path="*" element={<Navigate to="/subjects" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
import {
  BookOpen,
  Calculator,
  ChartNoAxesColumn,
  FlaskConical,
  Landmark,
  Languages,
  Server,
  type LucideIcon,
} from "lucide-react";

export interface SubjectTheme {
  /** Color principal (barra, icono). */
  color: string;
  /** Color de fondo de la tarjeta. */
  tint: string;
  icon: LucideIcon;
}

// Cada materia toma un color e ícono según su posición, así se distinguen a simple vista.
const THEMES: SubjectTheme[] = [
  { color: "#f0a0c4", tint: "#d86ea1", icon: Calculator },
  { color: "#b8a4ff", tint: "#8a6cf0", icon: ChartNoAxesColumn },
  { color: "#7fd6c8", tint: "#3fb3a3", icon: Server },
  { color: "#c9b2ff", tint: "#9a7ae8", icon: Landmark },
  { color: "#f2b27c", tint: "#e08a4a", icon: FlaskConical },
  { color: "#8fc4f2", tint: "#4f93d6", icon: Languages },
  { color: "#e9a0e0", tint: "#c46bbb", icon: BookOpen },
];

export const themeFor = (index: number): SubjectTheme =>
  THEMES[index % THEMES.length];

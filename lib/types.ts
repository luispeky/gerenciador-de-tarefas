export type Priority = "baixa" | "media" | "alta";

export type Freq = "diaria" | "semanal" | "mensal" | "anual";

export type RecurrenceEnd =
  | { type: "nunca" }
  | { type: "ocorrencias"; count: number }
  | { type: "data"; until: string };

export interface RecurrenceRule {
  freq: Freq;
  interval: number; // "a cada N" (>= 1)
  weekdays: number[]; // semanal: dias 0-6 (dom-sáb); vazio = usa o dia da data inicial
  monthlyMode: "dia-do-mes" | "dia-da-semana"; // mensal
  end: RecurrenceEnd;
}

export const FREQ_META: Record<
  Freq,
  { label: string; singular: string; plural: string }
> = {
  diaria: { label: "Diária", singular: "dia", plural: "dias" },
  semanal: { label: "Semanal", singular: "semana", plural: "semanas" },
  mensal: { label: "Mensal", singular: "mês", plural: "meses" },
  anual: { label: "Anual", singular: "ano", plural: "anos" },
};

/** Quantidade máxima de ocorrências materializadas (para término "nunca"). */
export const MAX_OCCURRENCES = 365;

export interface Category {
  id: string;
  name: string;
  color: string; // tailwind-safe hex
}

export interface Task {
  id: string;
  title: string;
  description: string;
  date: string; // "YYYY-MM-DD" (dia da tarefa)
  time: string; // "HH:mm" ou "" quando dia inteiro
  priority: Priority;
  categoryId: string | null;
  completed: boolean;
  createdAt: number;
  seriesId?: string | null; // liga tarefas geradas pela mesma recorrência
}

export interface AppState {
  tasks: Task[];
  categories: Category[];
}

export const PRIORITY_META: Record<
  Priority,
  { label: string; dot: string; bg: string; text: string; ring: string }
> = {
  alta: {
    label: "Alta",
    dot: "bg-rose-500",
    bg: "bg-rose-500/15",
    text: "text-rose-300",
    ring: "ring-rose-500/40",
  },
  media: {
    label: "Média",
    dot: "bg-amber-400",
    bg: "bg-amber-400/15",
    text: "text-amber-300",
    ring: "ring-amber-400/40",
  },
  baixa: {
    label: "Baixa",
    dot: "bg-emerald-400",
    bg: "bg-emerald-400/15",
    text: "text-emerald-300",
    ring: "ring-emerald-400/40",
  },
};

export const DEFAULT_CATEGORIES: Category[] = [
  { id: "trabalho", name: "Trabalho", color: "#6366f1" },
  { id: "pessoal", name: "Pessoal", color: "#ec4899" },
  { id: "estudos", name: "Estudos", color: "#14b8a6" },
  { id: "saude", name: "Saúde", color: "#f43f5e" },
  { id: "financeiro", name: "Financeiro", color: "#f59e0b" },
];

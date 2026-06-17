"use client";

import { useState } from "react";
import {
  CalendarCheck2,
  CheckCircle2,
  ChevronDown,
  CircleDashed,
  Plus,
  AlertTriangle,
  LogOut,
  SlidersHorizontal,
  Tag,
  X,
} from "lucide-react";
import { Priority, PRIORITY_META } from "@/lib/types";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export interface Filters {
  priorities: Set<Priority>;
  categories: Set<string>;
  hideCompleted: boolean;
}

interface Stats {
  total: number;
  done: number;
  pending: number;
  overdue: number;
}

interface Props {
  stats: Stats;
  filters: Filters;
  onChangeFilters: (f: Filters) => void;
  onNewTask: () => void;
}

const PALETTE = [
  "#6366f1",
  "#ec4899",
  "#14b8a6",
  "#f43f5e",
  "#f59e0b",
  "#8b5cf6",
  "#0ea5e9",
  "#84cc16",
];
const PRIORITIES: Priority[] = ["alta", "media", "baixa"];

export function Sidebar({ stats, filters, onChangeFilters, onNewTask }: Props) {
  const { categories, addCategory, deleteCategory, user, logout } = useStore();
  const [newCat, setNewCat] = useState("");
  const [color, setColor] = useState(PALETTE[0]);
  const [adding, setAdding] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const activeFilterCount =
    filters.priorities.size +
    filters.categories.size +
    (filters.hideCompleted ? 1 : 0);

  function togglePriority(p: Priority) {
    const next = new Set(filters.priorities);
    next.has(p) ? next.delete(p) : next.add(p);
    onChangeFilters({ ...filters, priorities: next });
  }
  function toggleCategory(id: string) {
    const next = new Set(filters.categories);
    next.has(id) ? next.delete(id) : next.add(id);
    onChangeFilters({ ...filters, categories: next });
  }

  function submitCategory(e: React.FormEvent) {
    e.preventDefault();
    const name = newCat.trim();
    if (!name) return;
    addCategory(name, color);
    setNewCat("");
    setAdding(false);
  }

  const statCards = [
    { label: "Total", value: stats.total, icon: CalendarCheck2, tone: "text-indigo-300" },
    { label: "Pendentes", value: stats.pending, icon: CircleDashed, tone: "text-sky-300" },
    { label: "Concluídas", value: stats.done, icon: CheckCircle2, tone: "text-emerald-300" },
    { label: "Atrasadas", value: stats.overdue, icon: AlertTriangle, tone: "text-rose-300" },
  ];

  return (
    <aside className="flex w-full flex-col gap-5 lg:w-72 lg:shrink-0">
      <div>
        <div className="mb-1 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 shadow-lg shadow-indigo-500/30">
            <CalendarCheck2 size={20} className="text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-base font-bold leading-tight text-white">
              Minhas Tarefas
            </h1>
            <p className="text-[11px] text-slate-400">Agenda &amp; calendário</p>
          </div>
          <button
            onClick={() => logout()}
            title="Sair da conta"
            className="flex shrink-0 items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-xs text-slate-300 transition hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-300"
          >
            <LogOut size={14} /> Sair
          </button>
        </div>
        {user && (
          <p className="mt-1 truncate pl-11 text-xs text-slate-400">
            Olá, <span className="text-slate-200">{user.name}</span>
          </p>
        )}
      </div>

      <button
        onClick={onNewTask}
        className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:from-indigo-400 hover:to-violet-400"
      >
        <Plus size={18} /> Nova tarefa
      </button>

      <div className="grid grid-cols-2 gap-2">
        {statCards.map((s) => (
          <div key={s.label} className="glass rounded-xl p-3">
            <s.icon size={16} className={s.tone} />
            <p className="mt-1.5 text-xl font-bold text-white">{s.value}</p>
            <p className="text-[11px] text-slate-400">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Botão de filtros — só no mobile */}
      <button
        onClick={() => setShowFilters((v) => !v)}
        className="glass flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium text-slate-200 lg:hidden"
      >
        <span className="flex items-center gap-2">
          <SlidersHorizontal size={16} />
          Filtros e categorias
          {activeFilterCount > 0 && (
            <span className="rounded-full bg-indigo-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
              {activeFilterCount}
            </span>
          )}
        </span>
        <ChevronDown
          size={18}
          className={cn("transition", showFilters && "rotate-180")}
        />
      </button>

      <div
        className={cn(
          "flex-col gap-5 lg:flex",
          showFilters ? "flex" : "hidden"
        )}
      >
        <div className="glass rounded-2xl p-4">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
            Prioridade
          </h2>
        <div className="space-y-1.5">
          {PRIORITIES.map((p) => {
            const meta = PRIORITY_META[p];
            const active =
              filters.priorities.size === 0 || filters.priorities.has(p);
            return (
              <button
                key={p}
                onClick={() => togglePriority(p)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm transition",
                  active ? "text-white" : "text-slate-500",
                  "hover:bg-white/5"
                )}
              >
                <span className={cn("h-2.5 w-2.5 rounded-full", meta.dot)} />
                {meta.label}
                {filters.priorities.has(p) && (
                  <span className="ml-auto text-[10px] font-medium text-indigo-300">
                    filtrado
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="glass rounded-2xl p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
            <Tag size={13} /> Categorias
          </h2>
          <button
            onClick={() => setAdding((v) => !v)}
            className="rounded-md p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Adicionar categoria"
          >
            <Plus size={15} />
          </button>
        </div>

        {adding && (
          <form onSubmit={submitCategory} className="mb-3 space-y-2">
            <input
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              placeholder="Nome da categoria"
              autoFocus
              className="w-full rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-indigo-400/60"
            />
            <div className="flex flex-wrap gap-1.5">
              {PALETTE.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={cn(
                    "h-5 w-5 rounded-full transition",
                    color === c && "ring-2 ring-white ring-offset-2 ring-offset-slate-900"
                  )}
                  style={{ backgroundColor: c }}
                  aria-label={`Cor ${c}`}
                />
              ))}
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-white/10 px-2.5 py-1.5 text-sm font-medium text-white transition hover:bg-white/15"
            >
              Adicionar categoria
            </button>
          </form>
        )}

        <div className="space-y-1">
          {categories.map((c) => {
            const active =
              filters.categories.size === 0 || filters.categories.has(c.id);
            return (
              <div
                key={c.id}
                className="group flex items-center gap-2 rounded-lg px-2.5 py-1.5 transition hover:bg-white/5"
              >
                <button
                  onClick={() => toggleCategory(c.id)}
                  className="flex flex-1 items-center gap-2 text-left"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: c.color }}
                  />
                  <span
                    className={cn(
                      "text-sm transition",
                      active ? "text-white" : "text-slate-500"
                    )}
                  >
                    {c.name}
                  </span>
                  {filters.categories.has(c.id) && (
                    <span className="ml-auto text-[10px] font-medium text-indigo-300">
                      filtrado
                    </span>
                  )}
                </button>
                <button
                  onClick={() => deleteCategory(c.id)}
                  className="rounded p-0.5 text-slate-500 opacity-0 transition hover:text-rose-300 group-hover:opacity-100"
                  aria-label={`Excluir categoria ${c.name}`}
                >
                  <X size={13} />
                </button>
              </div>
            );
          })}
          {categories.length === 0 && (
            <p className="px-2.5 py-1 text-xs text-slate-500">
              Nenhuma categoria.
            </p>
          )}
        </div>
      </div>

      <label className="glass flex cursor-pointer items-center justify-between rounded-xl px-4 py-3">
        <span className="text-sm text-slate-300">Ocultar concluídas</span>
        <button
          type="button"
          role="switch"
          aria-checked={filters.hideCompleted}
          onClick={() =>
            onChangeFilters({ ...filters, hideCompleted: !filters.hideCompleted })
          }
          className={cn(
            "relative h-5 w-9 rounded-full transition",
            filters.hideCompleted ? "bg-indigo-500" : "bg-white/15"
          )}
        >
          <span
            className={cn(
              "absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all",
              filters.hideCompleted ? "left-[18px]" : "left-0.5"
            )}
          />
        </button>
      </label>
      </div>
    </aside>
  );
}

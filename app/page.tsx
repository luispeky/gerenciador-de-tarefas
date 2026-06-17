"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  LayoutList,
  Loader2,
  Search,
} from "lucide-react";
import { Priority, Task } from "@/lib/types";
import { addMonths, monthLabel, todayKey } from "@/lib/date";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Sidebar, type Filters } from "@/components/Sidebar";
import { CalendarView } from "@/components/CalendarView";
import { DayPanel } from "@/components/DayPanel";
import { AgendaView } from "@/components/AgendaView";
import { TaskModal } from "@/components/TaskModal";
import { AuthScreen } from "@/components/AuthScreen";

export default function Page() {
  const { authReady, user } = useStore();

  if (!authReady) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <Loader2 size={28} className="animate-spin text-indigo-400" />
      </main>
    );
  }

  if (!user) return <AuthScreen />;

  return <AppShell />;
}

type View = "calendario" | "agenda";
type Scope = "proximas" | "todas";

function nowCursor() {
  const d = new Date();
  return { year: d.getFullYear(), month: d.getMonth() };
}

function AppShell() {
  const { ready, tasks } = useStore();
  const [view, setView] = useState<View>("calendario");
  const [scope, setScope] = useState<Scope>("proximas");
  const [cursor, setCursor] = useState(nowCursor);
  const [selected, setSelected] = useState(todayKey);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Filters>({
    priorities: new Set<Priority>(),
    categories: new Set<string>(),
    hideCompleted: false,
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [modalDate, setModalDate] = useState(todayKey);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      if (filters.hideCompleted && t.completed) return false;
      if (filters.priorities.size && !filters.priorities.has(t.priority))
        return false;
      if (filters.categories.size) {
        if (!t.categoryId || !filters.categories.has(t.categoryId)) return false;
      }
      if (q) {
        const hay = `${t.title} ${t.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tasks, filters, search]);

  const tasksByDay = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const t of filtered) {
      const arr = map.get(t.date) ?? [];
      arr.push(t);
      map.set(t.date, arr);
    }
    return map;
  }, [filtered]);

  const stats = useMemo(() => {
    const today = todayKey();
    let done = 0;
    let overdue = 0;
    for (const t of tasks) {
      if (t.completed) done++;
      else if (t.date < today) overdue++;
    }
    return {
      total: tasks.length,
      done,
      pending: tasks.length - done,
      overdue,
    };
  }, [tasks]);

  function openNew(date?: string) {
    setEditing(null);
    setModalDate(date ?? selected ?? todayKey());
    setModalOpen(true);
  }
  function openEdit(task: Task) {
    setEditing(task);
    setModalDate(task.date);
    setModalOpen(true);
  }

  const selectedTasks = tasksByDay.get(selected) ?? [];

  return (
    <main className="mx-auto max-w-[1400px] px-4 py-6 lg:px-8 lg:py-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
        <Sidebar
          stats={stats}
          filters={filters}
          onChangeFilters={setFilters}
          onNewTask={() => openNew()}
        />

        <div className="min-w-0 flex-1">
          {/* Barra superior */}
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="inline-flex rounded-xl border border-white/10 bg-white/5 p-1">
              <button
                onClick={() => setView("calendario")}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition",
                  view === "calendario"
                    ? "bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow"
                    : "text-slate-300 hover:text-white"
                )}
              >
                <CalendarDays size={16} /> Calendário
              </button>
              <button
                onClick={() => setView("agenda")}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition",
                  view === "agenda"
                    ? "bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow"
                    : "text-slate-300 hover:text-white"
                )}
              >
                <LayoutList size={16} /> Agenda
              </button>
            </div>

            <div className="relative sm:w-64">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar tarefas…"
                className="w-full rounded-xl border border-white/10 bg-white/5 py-2 pl-9 pr-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>
          </div>

          {!ready ? (
            <div className="glass flex items-center justify-center rounded-2xl p-20 text-sm text-slate-400">
              Carregando suas tarefas…
            </div>
          ) : view === "calendario" ? (
            <div className="flex flex-col gap-5 xl:flex-row">
              <div className="min-w-0 flex-1">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-semibold capitalize text-white">
                    {monthLabel(cursor.year, cursor.month)}
                  </h2>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() =>
                        setCursor(addMonths(cursor.year, cursor.month, -1))
                      }
                      className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
                      aria-label="Mês anterior"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      onClick={() => {
                        setCursor(nowCursor());
                        setSelected(todayKey());
                      }}
                      className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                    >
                      Hoje
                    </button>
                    <button
                      onClick={() =>
                        setCursor(addMonths(cursor.year, cursor.month, 1))
                      }
                      className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
                      aria-label="Próximo mês"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                </div>
                <CalendarView
                  year={cursor.year}
                  month={cursor.month}
                  selected={selected}
                  tasksByDay={tasksByDay}
                  onSelectDay={setSelected}
                  onCreateOn={(key) => openNew(key)}
                  onEditTask={openEdit}
                />
              </div>
              <div className="xl:w-80 xl:shrink-0">
                <DayPanel
                  selected={selected}
                  tasks={selectedTasks}
                  onCreate={() => openNew(selected)}
                  onEditTask={openEdit}
                />
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-4 inline-flex rounded-xl border border-white/10 bg-white/5 p-1">
                <button
                  onClick={() => setScope("proximas")}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-sm font-medium transition",
                    scope === "proximas"
                      ? "bg-white/10 text-white"
                      : "text-slate-400 hover:text-white"
                  )}
                >
                  Próximas
                </button>
                <button
                  onClick={() => setScope("todas")}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-sm font-medium transition",
                    scope === "todas"
                      ? "bg-white/10 text-white"
                      : "text-slate-400 hover:text-white"
                  )}
                >
                  Todas
                </button>
              </div>
              <AgendaView
                tasks={filtered}
                scope={scope}
                onEditTask={openEdit}
              />
            </div>
          )}
        </div>
      </div>

      <TaskModal
        open={modalOpen}
        editing={editing}
        defaultDate={modalDate}
        onClose={() => setModalOpen(false)}
      />
    </main>
  );
}

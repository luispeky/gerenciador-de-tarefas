"use client";

import { CalendarPlus, ListChecks } from "lucide-react";
import { Task } from "@/lib/types";
import { compareTime, fullDateLabel, relativeDayLabel } from "@/lib/date";
import { TaskItem } from "./TaskItem";

interface Props {
  selected: string;
  tasks: Task[];
  onCreate: () => void;
  onEditTask: (task: Task) => void;
}

export function DayPanel({ selected, tasks, onCreate, onEditTask }: Props) {
  const sorted = tasks
    .slice()
    .sort(
      (a, b) =>
        Number(a.completed) - Number(b.completed) || compareTime(a.time, b.time)
    );
  const done = tasks.filter((t) => t.completed).length;

  return (
    <div className="glass animate-slide-in flex h-full flex-col rounded-2xl p-4">
      <div className="mb-1 flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-indigo-300">
            {relativeDayLabel(selected)}
          </p>
          <h3 className="text-sm font-semibold capitalize text-white">
            {fullDateLabel(selected)}
          </h3>
        </div>
        <button
          onClick={onCreate}
          className="flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-3 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:from-indigo-400 hover:to-violet-400"
        >
          <CalendarPlus size={15} /> Nova
        </button>
      </div>

      <div className="mb-3 flex items-center gap-1.5 text-xs text-slate-400">
        <ListChecks size={14} />
        {tasks.length === 0
          ? "Nenhuma tarefa"
          : `${done}/${tasks.length} concluída${tasks.length > 1 ? "s" : ""}`}
      </div>

      <div className="-mr-1 flex-1 space-y-2 overflow-y-auto pr-1">
        {sorted.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 py-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/5">
              <CalendarPlus size={22} className="text-slate-500" />
            </div>
            <p className="text-sm text-slate-400">Dia livre por aqui.</p>
            <button
              onClick={onCreate}
              className="text-xs font-medium text-indigo-300 hover:text-indigo-200"
            >
              Adicionar uma tarefa
            </button>
          </div>
        ) : (
          sorted.map((t) => (
            <TaskItem key={t.id} task={t} onEdit={onEditTask} />
          ))
        )}
      </div>
    </div>
  );
}

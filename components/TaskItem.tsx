"use client";

import { Check, Clock, Repeat } from "lucide-react";
import { Category, PRIORITY_META, Task } from "@/lib/types";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

interface Props {
  task: Task;
  onEdit: (task: Task) => void;
  showDate?: boolean;
  dateLabel?: string;
}

export function TaskItem({ task, onEdit, showDate, dateLabel }: Props) {
  const { categories, toggleTask } = useStore();
  const meta = PRIORITY_META[task.priority];
  const category: Category | undefined = categories.find(
    (c) => c.id === task.categoryId
  );

  return (
    <div
      className={cn(
        "group flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3 transition hover:border-white/20 hover:bg-white/[0.07]",
        task.completed && "opacity-55"
      )}
    >
      <button
        onClick={() => toggleTask(task.id)}
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition",
          task.completed
            ? "border-emerald-400/60 bg-emerald-500/80 text-white"
            : "border-white/25 bg-transparent hover:border-emerald-400/60"
        )}
        aria-label={task.completed ? "Marcar como pendente" : "Concluir tarefa"}
      >
        {task.completed && <Check size={13} strokeWidth={3} />}
      </button>

      <button
        onClick={() => onEdit(task)}
        className="flex-1 text-left"
      >
        <div className="flex items-center gap-2">
          <span className={cn("h-2 w-2 shrink-0 rounded-full", meta.dot)} />
          <span
            className={cn(
              "text-sm font-medium text-white",
              task.completed && "line-through decoration-slate-500"
            )}
          >
            {task.title}
          </span>
        </div>
        {task.description && (
          <p className="mt-1 line-clamp-2 pl-4 text-xs text-slate-400">
            {task.description}
          </p>
        )}
        <div className="mt-1.5 flex flex-wrap items-center gap-2 pl-4">
          {task.time && (
            <span className="inline-flex items-center gap-1 rounded-md bg-white/5 px-1.5 py-0.5 text-[11px] text-slate-300">
              <Clock size={11} /> {task.time}
            </span>
          )}
          {task.seriesId && (
            <span className="inline-flex items-center gap-1 rounded-md bg-indigo-500/15 px-1.5 py-0.5 text-[11px] font-medium text-indigo-300">
              <Repeat size={11} /> Repete
            </span>
          )}
          {showDate && dateLabel && (
            <span className="rounded-md bg-white/5 px-1.5 py-0.5 text-[11px] text-slate-300">
              {dateLabel}
            </span>
          )}
          {category && (
            <span
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium"
              style={{
                backgroundColor: `${category.color}22`,
                color: category.color,
              }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: category.color }}
              />
              {category.name}
            </span>
          )}
          <span
            className={cn(
              "rounded-md px-1.5 py-0.5 text-[11px] font-medium",
              meta.bg,
              meta.text
            )}
          >
            {meta.label}
          </span>
        </div>
      </button>
    </div>
  );
}

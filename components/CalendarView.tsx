"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Task, PRIORITY_META } from "@/lib/types";
import {
  WEEKDAYS_SHORT,
  isTodayKey,
  monthMatrix,
  toKey,
} from "@/lib/date";
import { compareTime } from "@/lib/date";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

interface Props {
  year: number;
  month: number;
  selected: string;
  tasksByDay: Map<string, Task[]>;
  onSelectDay: (key: string) => void;
  onCreateOn: (key: string) => void;
  onEditTask: (task: Task) => void;
}

export function CalendarView({
  year,
  month,
  selected,
  tasksByDay,
  onSelectDay,
  onCreateOn,
  onEditTask,
}: Props) {
  const { moveTask } = useStore();
  const [dragId, setDragId] = useState<string | null>(null);
  const [overKey, setOverKey] = useState<string | null>(null);
  const weeks = useMemo(() => monthMatrix(year, month), [year, month]);

  return (
    <div className="glass overflow-hidden rounded-2xl">
      <div className="grid grid-cols-7 border-b border-white/10 bg-white/5">
        {WEEKDAYS_SHORT.map((d) => (
          <div
            key={d}
            className="px-2 py-2.5 text-center text-xs font-semibold uppercase tracking-wide text-slate-400"
          >
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {weeks.flat().map((date) => {
          const key = toKey(date);
          const inMonth = date.getMonth() === month;
          const today = isTodayKey(key);
          const isSelected = key === selected;
          const dayTasks = (tasksByDay.get(key) ?? [])
            .slice()
            .sort((a, b) => compareTime(a.time, b.time));
          const visible = dayTasks.slice(0, 3);
          const extra = dayTasks.length - 3; // desktop (mostra até 3)
          const extraMobile = dayTasks.length - 2; // mobile (mostra até 2)

          return (
            <div
              key={key}
              onClick={() => onSelectDay(key)}
              onDragOver={(e) => {
                if (dragId) {
                  e.preventDefault();
                  setOverKey(key);
                }
              }}
              onDragLeave={() => setOverKey((k) => (k === key ? null : k))}
              onDrop={() => {
                if (dragId) moveTask(dragId, key);
                setDragId(null);
                setOverKey(null);
              }}
              className={cn(
                "group relative min-h-[68px] cursor-pointer border-b border-r border-white/5 p-1 transition last:border-r-0 sm:min-h-[104px] sm:p-1.5",
                inMonth ? "bg-transparent" : "bg-slate-950/40",
                isSelected && "bg-indigo-500/10 ring-1 ring-inset ring-indigo-400/40",
                overKey === key && "bg-indigo-500/20 ring-2 ring-inset ring-indigo-400/70"
              )}
            >
              <div className="mb-1 flex items-center justify-between">
                <span
                  className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold",
                    today
                      ? "bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow"
                      : inMonth
                        ? "text-slate-200"
                        : "text-slate-600"
                  )}
                >
                  {date.getDate()}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onCreateOn(key);
                  }}
                  className="rounded-md p-0.5 text-slate-500 opacity-0 transition hover:bg-white/10 hover:text-white group-hover:opacity-100"
                  aria-label="Adicionar tarefa neste dia"
                >
                  <Plus size={14} />
                </button>
              </div>

              <div className="space-y-1">
                {visible.map((t, i) => {
                  const meta = PRIORITY_META[t.priority];
                  return (
                    <button
                      key={t.id}
                      draggable
                      onDragStart={() => setDragId(t.id)}
                      onDragEnd={() => {
                        setDragId(null);
                        setOverKey(null);
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditTask(t);
                      }}
                      className={cn(
                        "w-full items-center gap-1 rounded-md px-1.5 py-1 text-left text-[11px] leading-tight transition hover:brightness-125",
                        // o 3º chip só aparece a partir de sm (no mobile cabem 2)
                        i === 2 ? "hidden sm:flex" : "flex",
                        meta.bg,
                        t.completed && "opacity-50"
                      )}
                    >
                      <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", meta.dot)} />
                      {t.time && (
                        <span className="shrink-0 font-medium text-slate-300">
                          {t.time}
                        </span>
                      )}
                      <span
                        className={cn(
                          "truncate text-slate-200",
                          t.completed && "line-through"
                        )}
                      >
                        {t.title}
                      </span>
                    </button>
                  );
                })}
                {/* contador desktop (mostra até 3) */}
                {extra > 0 && (
                  <div className="hidden px-1.5 text-[11px] font-medium text-slate-400 sm:block">
                    +{extra} {extra === 1 ? "tarefa" : "tarefas"}
                  </div>
                )}
                {/* contador mobile (mostra até 2) */}
                {extraMobile > 0 && (
                  <div className="px-1 text-[10px] font-medium text-slate-400 sm:hidden">
                    +{extraMobile}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

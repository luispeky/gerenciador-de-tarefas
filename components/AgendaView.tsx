"use client";

import { useMemo } from "react";
import { CalendarX2 } from "lucide-react";
import { Task } from "@/lib/types";
import {
  compareTime,
  fullDateLabel,
  relativeDayLabel,
  todayKey,
} from "@/lib/date";
import { TaskItem } from "./TaskItem";

interface Props {
  tasks: Task[];
  scope: "proximas" | "todas";
  onEditTask: (task: Task) => void;
}

export function AgendaView({ tasks, scope, onEditTask }: Props) {
  const groups = useMemo(() => {
    const today = todayKey();
    const filtered = tasks.filter((t) =>
      scope === "proximas" ? t.date >= today : true
    );
    const map = new Map<string, Task[]>();
    for (const t of filtered) {
      const arr = map.get(t.date) ?? [];
      arr.push(t);
      map.set(t.date, arr);
    }
    return Array.from(map.entries())
      .sort((a, b) => (a[0] < b[0] ? -1 : 1))
      .map(([date, list]) => ({
        date,
        list: list
          .slice()
          .sort(
            (a, b) =>
              Number(a.completed) - Number(b.completed) ||
              compareTime(a.time, b.time)
          ),
      }));
  }, [tasks, scope]);

  if (groups.length === 0) {
    return (
      <div className="glass flex flex-col items-center justify-center gap-3 rounded-2xl p-16 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/5">
          <CalendarX2 size={26} className="text-slate-500" />
        </div>
        <p className="text-sm text-slate-400">
          {scope === "proximas"
            ? "Nenhuma tarefa futura encontrada."
            : "Nenhuma tarefa encontrada com esses filtros."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {groups.map(({ date, list }) => {
        const done = list.filter((t) => t.completed).length;
        return (
          <div key={date} className="glass rounded-2xl p-4">
            <div className="mb-3 flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <h3 className="text-sm font-semibold text-white">
                  {relativeDayLabel(date)}
                </h3>
                <span className="text-xs capitalize text-slate-500">
                  {fullDateLabel(date)}
                </span>
              </div>
              <span className="text-xs text-slate-400">
                {done}/{list.length}
              </span>
            </div>
            <div className="space-y-2">
              {list.map((t) => (
                <TaskItem key={t.id} task={t} onEdit={onEditTask} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

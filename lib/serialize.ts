import type { Task as DbTask, Category as DbCategory } from "@prisma/client";
import type { Category, Priority, Task } from "./types";

/** Converte uma Task do banco para o formato usado no cliente. */
export function serializeTask(t: DbTask): Task {
  return {
    id: t.id,
    title: t.title,
    description: t.description,
    date: t.date,
    time: t.time,
    priority: t.priority as Priority,
    categoryId: t.categoryId,
    completed: t.completed,
    createdAt: t.createdAt.getTime(),
    seriesId: t.seriesId,
  };
}

export function serializeCategory(c: DbCategory): Category {
  return { id: c.id, name: c.name, color: c.color };
}

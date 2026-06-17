"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarDays, Clock, Repeat, Trash2, X } from "lucide-react";
import { Priority, PRIORITY_META, RecurrenceRule, Task } from "@/lib/types";
import { fullDateLabel } from "@/lib/date";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { RecurrenceEditor } from "./RecurrenceEditor";

interface Props {
  open: boolean;
  editing: Task | null;
  defaultDate: string;
  onClose: () => void;
}

const PRIORITIES: Priority[] = ["baixa", "media", "alta"];

export function TaskModal({ open, editing, defaultDate, onClose }: Props) {
  const { categories, addTask, updateTask, deleteTask, deleteSeries } =
    useStore();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState("");
  const [priority, setPriority] = useState<Priority>("media");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [rule, setRule] = useState<RecurrenceRule | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setTitle(editing.title);
      setDescription(editing.description);
      setDate(editing.date);
      setTime(editing.time);
      setPriority(editing.priority);
      setCategoryId(editing.categoryId);
    } else {
      setTitle("");
      setDescription("");
      setDate(defaultDate);
      setTime("");
      setPriority("media");
      setCategoryId(null);
    }
    // a recorrência só vale na criação de novas tarefas
    setRule(null);
    const id = setTimeout(() => titleRef.current?.focus(), 60);
    return () => clearTimeout(id);
  }, [open, editing, defaultDate]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) {
      titleRef.current?.focus();
      return;
    }
    const payload = {
      title: clean,
      description: description.trim(),
      date,
      time,
      priority,
      categoryId,
    };
    if (editing) {
      updateTask(editing.id, payload);
    } else {
      addTask(payload, rule);
    }
    onClose();
  }

  function handleDelete() {
    if (editing) {
      deleteTask(editing.id);
      onClose();
    }
  }

  function handleDeleteSeries() {
    if (editing?.seriesId) {
      deleteSeries(editing.seriesId);
      onClose();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/70 p-4 backdrop-blur-sm sm:items-center"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={submit}
        className="glass animate-scale-in w-full max-w-lg rounded-2xl p-5 shadow-2xl shadow-black/40 sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">
            {editing ? "Editar tarefa" : "Nova tarefa"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Fechar"
          >
            <X size={18} />
          </button>
        </div>

        <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">
          Título
        </label>
        <input
          ref={titleRef}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="O que precisa ser feito?"
          className="mb-4 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/30"
        />

        <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">
          Descrição
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Detalhes, links, anotações…"
          rows={3}
          className="mb-4 w-full resize-none rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/30"
        />

        <div className="mb-4 grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-slate-400">
              <CalendarDays size={13} /> Data
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white outline-none transition focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/30 [color-scheme:dark]"
            />
          </div>
          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-slate-400">
              <Clock size={13} /> Horário
            </label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white outline-none transition focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/30 [color-scheme:dark]"
            />
          </div>
        </div>

        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-400">
          Prioridade
        </label>
        <div className="mb-4 grid grid-cols-3 gap-2">
          {PRIORITIES.map((p) => {
            const meta = PRIORITY_META[p];
            const active = priority === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setPriority(p)}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition",
                  active
                    ? `${meta.bg} ${meta.text} border-transparent ring-2 ${meta.ring}`
                    : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                )}
              >
                <span className={cn("h-2 w-2 rounded-full", meta.dot)} />
                {meta.label}
              </button>
            );
          })}
        </div>

        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-400">
          Categoria
        </label>
        <div className="mb-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategoryId(null)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium transition",
              categoryId === null
                ? "border-white/30 bg-white/15 text-white"
                : "border-white/10 bg-white/5 text-slate-400 hover:bg-white/10"
            )}
          >
            Sem categoria
          </button>
          {categories.map((c) => {
            const active = categoryId === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategoryId(c.id)}
                className={cn(
                  "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition",
                  active
                    ? "border-white/30 bg-white/15 text-white"
                    : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                )}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: c.color }}
                />
                {c.name}
              </button>
            );
          })}
        </div>

        {editing ? (
          editing.seriesId && (
            <div className="mb-5 flex items-center gap-2 rounded-xl border border-indigo-400/20 bg-indigo-500/10 px-3 py-2.5 text-xs text-indigo-200">
              <Repeat size={14} className="shrink-0" />
              Esta tarefa faz parte de uma série recorrente. Editar altera apenas
              este dia.
            </div>
          )
        ) : (
          <RecurrenceEditor startDate={date} rule={rule} onChange={setRule} />
        )}

        <p className="mb-4 text-center text-xs text-slate-500">
          {fullDateLabel(date)}
        </p>

        <div className="flex items-center gap-2">
          {editing && (
            <button
              type="button"
              onClick={handleDelete}
              className="flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm font-medium text-rose-300 transition hover:bg-rose-500/20"
            >
              <Trash2 size={16} /> Excluir
            </button>
          )}
          {editing?.seriesId && (
            <button
              type="button"
              onClick={handleDeleteSeries}
              className="flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 text-sm font-medium text-rose-300 transition hover:bg-rose-500/20"
            >
              <Repeat size={15} /> Série
            </button>
          )}
          <div className="flex-1" />
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:from-indigo-400 hover:to-violet-400"
          >
            {editing ? "Salvar" : "Adicionar"}
          </button>
        </div>
      </form>
    </div>
  );
}

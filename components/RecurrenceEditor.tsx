"use client";

import { useMemo } from "react";
import { CalendarRange, Repeat } from "lucide-react";
import { Freq, FREQ_META, RecurrenceRule } from "@/lib/types";
import {
  ddmm,
  expandRecurrence,
  fromKey,
  monthlyWeekdayLabel,
  WEEKDAYS_LETTERS,
} from "@/lib/date";
import { cn } from "@/lib/utils";

interface Props {
  startDate: string;
  rule: RecurrenceRule | null;
  onChange: (rule: RecurrenceRule | null) => void;
}

const FREQS: Freq[] = ["diaria", "semanal", "mensal", "anual"];

function defaultRule(freq: Freq, startDate: string): RecurrenceRule {
  return {
    freq,
    interval: 1,
    weekdays: freq === "semanal" ? [fromKey(startDate).getDay()] : [],
    monthlyMode: "dia-do-mes",
    end: { type: "ocorrencias", count: 12 },
  };
}

export function RecurrenceEditor({ startDate, rule, onChange }: Props) {
  const dayOfMonth = fromKey(startDate).getDate();

  const preview = useMemo(() => {
    if (!rule) return null;
    const dates = expandRecurrence(startDate, rule);
    return { sample: dates.slice(0, 4), total: dates.length };
  }, [rule, startDate]);

  function setFreq(freq: Freq) {
    if (rule?.freq === freq) return;
    // mantém término/intervalo ao trocar de frequência
    const base = rule ?? defaultRule(freq, startDate);
    onChange({
      ...base,
      freq,
      weekdays:
        freq === "semanal"
          ? base.weekdays.length
            ? base.weekdays
            : [fromKey(startDate).getDay()]
          : [],
    });
  }

  function patch(p: Partial<RecurrenceRule>) {
    if (!rule) return;
    onChange({ ...rule, ...p });
  }

  function toggleWeekday(wd: number) {
    if (!rule) return;
    const has = rule.weekdays.includes(wd);
    const next = has
      ? rule.weekdays.filter((d) => d !== wd)
      : [...rule.weekdays, wd];
    patch({ weekdays: next.sort((a, b) => a - b) });
  }

  function applyPreset(weekdays: number[]) {
    onChange({
      freq: "semanal",
      interval: 1,
      weekdays,
      monthlyMode: "dia-do-mes",
      end: rule?.end ?? { type: "ocorrencias", count: 12 },
    });
  }

  const unit =
    rule &&
    (rule.interval > 1
      ? FREQ_META[rule.freq].plural
      : FREQ_META[rule.freq].singular);

  return (
    <div className="mb-5">
      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-slate-400">
        <Repeat size={13} /> Repetir
      </label>

      <div className="mb-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
        <button
          type="button"
          onClick={() => onChange(null)}
          className={cn(
            "rounded-xl border px-2 py-2 text-xs font-medium transition",
            !rule
              ? "border-indigo-400/60 bg-indigo-500/20 text-white ring-2 ring-indigo-500/30"
              : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
          )}
        >
          Não
        </button>
        {FREQS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFreq(f)}
            className={cn(
              "rounded-xl border px-2 py-2 text-xs font-medium transition",
              rule?.freq === f
                ? "border-indigo-400/60 bg-indigo-500/20 text-white ring-2 ring-indigo-500/30"
                : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
            )}
          >
            {FREQ_META[f].label}
          </button>
        ))}
      </div>

      {/* atalhos rápidos */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => applyPreset([1, 2, 3, 4, 5])}
          className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-300 transition hover:bg-white/10"
        >
          Dias úteis (seg–sex)
        </button>
        <button
          type="button"
          onClick={() => applyPreset([0, 6])}
          className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-300 transition hover:bg-white/10"
        >
          Fim de semana
        </button>
      </div>

      {rule && (
        <div className="space-y-3 rounded-xl border border-white/10 bg-white/5 p-3">
          {/* Intervalo */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-300">A cada</span>
            <input
              type="number"
              min={1}
              max={99}
              value={rule.interval}
              onChange={(e) =>
                patch({
                  interval: Math.max(1, Math.min(99, Number(e.target.value) || 1)),
                })
              }
              className="w-14 rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-center text-sm text-white outline-none focus:border-indigo-400/60 [color-scheme:dark]"
            />
            <span className="text-sm text-slate-300">{unit}</span>
          </div>

          {/* Semanal: dias da semana */}
          {rule.freq === "semanal" && (
            <div>
              <p className="mb-1.5 text-xs text-slate-400">Nos dias</p>
              <div className="flex gap-1.5">
                {WEEKDAYS_LETTERS.map((letter, wd) => {
                  const active = rule.weekdays.includes(wd);
                  return (
                    <button
                      key={wd}
                      type="button"
                      onClick={() => toggleWeekday(wd)}
                      className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold transition",
                        active
                          ? "bg-gradient-to-br from-indigo-500 to-violet-500 text-white"
                          : "border border-white/10 bg-white/5 text-slate-400 hover:bg-white/10"
                      )}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Mensal: por dia do mês ou por posição */}
          {rule.freq === "mensal" && (
            <div className="space-y-1.5">
              {(
                [
                  { mode: "dia-do-mes", label: `No dia ${dayOfMonth} do mês` },
                  {
                    mode: "dia-da-semana",
                    label: `Na ${monthlyWeekdayLabel(startDate)}`,
                  },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.mode}
                  type="button"
                  onClick={() => patch({ monthlyMode: opt.mode })}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition",
                    rule.monthlyMode === opt.mode
                      ? "border-indigo-400/50 bg-indigo-500/10 text-white"
                      : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-4 w-4 items-center justify-center rounded-full border",
                      rule.monthlyMode === opt.mode
                        ? "border-indigo-400 bg-indigo-500"
                        : "border-white/30"
                    )}
                  >
                    {rule.monthlyMode === opt.mode && (
                      <span className="h-1.5 w-1.5 rounded-full bg-white" />
                    )}
                  </span>
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          {/* Término */}
          <div>
            <p className="mb-1.5 text-xs text-slate-400">Termina</p>
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-sm text-slate-300">
                <input
                  type="radio"
                  name="rec-end"
                  checked={rule.end.type === "nunca"}
                  onChange={() => patch({ end: { type: "nunca" } })}
                  className="accent-indigo-500"
                />
                Nunca
              </label>
              <label className="flex flex-wrap items-center gap-2 text-sm text-slate-300">
                <input
                  type="radio"
                  name="rec-end"
                  checked={rule.end.type === "ocorrencias"}
                  onChange={() =>
                    patch({ end: { type: "ocorrencias", count: 12 } })
                  }
                  className="accent-indigo-500"
                />
                Após
                <input
                  type="number"
                  min={1}
                  max={365}
                  disabled={rule.end.type !== "ocorrencias"}
                  value={
                    rule.end.type === "ocorrencias" ? rule.end.count : 12
                  }
                  onChange={(e) =>
                    patch({
                      end: {
                        type: "ocorrencias",
                        count: Math.max(
                          1,
                          Math.min(365, Number(e.target.value) || 1)
                        ),
                      },
                    })
                  }
                  className="w-14 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-center text-sm text-white outline-none focus:border-indigo-400/60 disabled:opacity-40 [color-scheme:dark]"
                />
                ocorrências
              </label>
              <label className="flex flex-wrap items-center gap-2 text-sm text-slate-300">
                <input
                  type="radio"
                  name="rec-end"
                  checked={rule.end.type === "data"}
                  onChange={() =>
                    patch({ end: { type: "data", until: startDate } })
                  }
                  className="accent-indigo-500"
                />
                Em
                <input
                  type="date"
                  disabled={rule.end.type !== "data"}
                  value={rule.end.type === "data" ? rule.end.until : startDate}
                  min={startDate}
                  onChange={(e) =>
                    patch({ end: { type: "data", until: e.target.value } })
                  }
                  className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-sm text-white outline-none focus:border-indigo-400/60 disabled:opacity-40 [color-scheme:dark]"
                />
              </label>
            </div>
          </div>

          {/* Prévia */}
          {preview && (
            <div className="flex items-start gap-2 rounded-lg bg-indigo-500/10 px-3 py-2 text-xs text-indigo-200">
              <CalendarRange size={14} className="mt-0.5 shrink-0" />
              <span>
                {preview.total === 1
                  ? "Apenas a data inicial."
                  : `${preview.total} ocorrências — ${preview.sample
                      .map(ddmm)
                      .join(", ")}${preview.total > preview.sample.length ? "…" : ""}`}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Utilitários de data em pt-BR. As tarefas guardam a data como "YYYY-MM-DD"
// (chave de dia) para evitar problemas de fuso horário.

import { MAX_OCCURRENCES, type RecurrenceRule } from "./types";

export const WEEKDAYS_SHORT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
export const MONTHS = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

function pad(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

/** Converte um Date para a chave "YYYY-MM-DD" usando o horário local. */
export function toKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Converte uma chave "YYYY-MM-DD" para um Date ao meio-dia local (estável). */
export function fromKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

export function todayKey(): string {
  return toKey(new Date());
}

export function isTodayKey(key: string): boolean {
  return key === todayKey();
}

export function isPastKey(key: string): boolean {
  return key < todayKey();
}

/** Retorna uma matriz de semanas (6x7) cobrindo o mês de `month` (0-11). */
export function monthMatrix(year: number, month: number): Date[][] {
  const first = new Date(year, month, 1);
  const start = new Date(year, month, 1 - first.getDay()); // volta até domingo
  const weeks: Date[][] = [];
  const cursor = new Date(start);
  for (let w = 0; w < 6; w++) {
    const week: Date[] = [];
    for (let d = 0; d < 7; d++) {
      week.push(new Date(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(week);
  }
  return weeks;
}

export function addMonths(year: number, month: number, delta: number) {
  const d = new Date(year, month + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
}

export function monthLabel(year: number, month: number): string {
  return `${MONTHS[month]} de ${year}`;
}

/** "Sexta-feira, 17 de junho de 2026" */
export function fullDateLabel(key: string): string {
  const d = fromKey(key);
  const dia = d.toLocaleDateString("pt-BR", { weekday: "long" });
  const cap = dia.charAt(0).toUpperCase() + dia.slice(1);
  return `${cap}, ${d.getDate()} de ${MONTHS[d.getMonth()].toLowerCase()} de ${d.getFullYear()}`;
}

/** "17 de jun." */
export function shortDateLabel(key: string): string {
  const d = fromKey(key);
  return `${d.getDate()} de ${MONTHS[d.getMonth()].slice(0, 3).toLowerCase()}.`;
}

/** Rótulo relativo amigável: Hoje, Amanhã, Ontem ou a data curta. */
export function relativeDayLabel(key: string): string {
  const today = new Date();
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12);
  const target = fromKey(key);
  const diff = Math.round((target.getTime() - t.getTime()) / 86400000);
  if (diff === 0) return "Hoje";
  if (diff === 1) return "Amanhã";
  if (diff === -1) return "Ontem";
  return shortDateLabel(key);
}

export const WEEKDAYS_LETTERS = ["D", "S", "T", "Q", "Q", "S", "S"];
export const WEEKDAYS_FULL = [
  "domingo",
  "segunda-feira",
  "terça-feira",
  "quarta-feira",
  "quinta-feira",
  "sexta-feira",
  "sábado",
];
const ORDINALS = ["1ª", "2ª", "3ª", "4ª", "5ª"];

/** Retorna o (pos+1)-ésimo `weekday` do mês, ou null se não existir. */
function nthWeekdayOfMonth(
  year: number,
  month: number,
  weekday: number,
  pos: number
): Date | null {
  const first = new Date(year, month, 1);
  const offset = (weekday - first.getDay() + 7) % 7;
  const day = 1 + offset + pos * 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  if (day > daysInMonth) return null;
  return new Date(year, month, day, 12);
}

/**
 * Expande uma regra de recorrência em chaves de data ("YYYY-MM-DD"),
 * incluindo a data inicial. Limitado por MAX_OCCURRENCES.
 */
export function expandRecurrence(
  startKey: string,
  rule: RecurrenceRule
): string[] {
  const interval = Math.max(1, Math.floor(rule.interval) || 1);
  const start = fromKey(startKey);
  const out: string[] = [];

  const maxCount =
    rule.end.type === "ocorrencias"
      ? Math.max(1, Math.min(rule.end.count, MAX_OCCURRENCES))
      : MAX_OCCURRENCES;
  const untilKey = rule.end.type === "data" ? rule.end.until : null;

  if (rule.freq === "diaria") {
    const cursor = new Date(start);
    while (out.length < maxCount) {
      const key = toKey(cursor);
      if (untilKey && key > untilKey) break;
      out.push(key);
      cursor.setDate(cursor.getDate() + interval);
    }
  } else if (rule.freq === "semanal") {
    const days = (rule.weekdays.length ? rule.weekdays : [start.getDay()])
      .slice()
      .sort((a, b) => a - b);
    const weekStart = new Date(start);
    weekStart.setDate(start.getDate() - start.getDay()); // domingo da semana inicial
    for (let w = 0; w < 520 && out.length < maxCount; w += interval) {
      let stop = false;
      for (const wd of days) {
        const d = new Date(weekStart);
        d.setDate(weekStart.getDate() + w * 7 + wd);
        const key = toKey(d);
        if (key < startKey) continue;
        if (untilKey && key > untilKey) {
          stop = true;
          break;
        }
        out.push(key);
        if (out.length >= maxCount) {
          stop = true;
          break;
        }
      }
      if (stop) break;
    }
  } else if (rule.freq === "mensal") {
    const dayOfMonth = start.getDate();
    const weekday = start.getDay();
    const pos = Math.floor((start.getDate() - 1) / 7);
    for (let i = 0; i < 600 && out.length < maxCount; i++) {
      const y = start.getFullYear();
      const m = start.getMonth() + i * interval;
      let d: Date | null;
      if (rule.monthlyMode === "dia-da-semana") {
        const ref = new Date(y, m, 1);
        d = nthWeekdayOfMonth(ref.getFullYear(), ref.getMonth(), weekday, pos);
      } else {
        const daysInMonth = new Date(y, m + 1, 0).getDate();
        d = dayOfMonth <= daysInMonth ? new Date(y, m, dayOfMonth, 12) : null;
      }
      if (!d) continue;
      const key = toKey(d);
      if (key < startKey) continue;
      if (untilKey && key > untilKey) break;
      out.push(key);
    }
  } else {
    // anual
    for (let i = 0; i < 200 && out.length < maxCount; i++) {
      const d = new Date(
        start.getFullYear() + i * interval,
        start.getMonth(),
        start.getDate(),
        12
      );
      const key = toKey(d);
      if (key < startKey) continue;
      if (untilKey && key > untilKey) break;
      out.push(key);
    }
  }

  return out;
}

/** Descrição curta da posição mensal: "3ª terça-feira". */
export function monthlyWeekdayLabel(startKey: string): string {
  const d = fromKey(startKey);
  const pos = Math.floor((d.getDate() - 1) / 7);
  return `${ORDINALS[pos] ?? `${pos + 1}ª`} ${WEEKDAYS_FULL[d.getDay()]}`;
}

/** "17/06" a partir de uma chave "YYYY-MM-DD". */
export function ddmm(key: string): string {
  const [, m, d] = key.split("-");
  return `${d}/${m}`;
}

export function compareTime(a: string, b: string): number {
  // tarefas sem horário ("") vão para o fim do dia
  if (a === b) return 0;
  if (!a) return 1;
  if (!b) return -1;
  return a < b ? -1 : 1;
}

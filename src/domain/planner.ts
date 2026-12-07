import { addDays, type DateKey, weekday } from './dates';
import type {
  Activity,
  ActivityInput,
  Completion,
  Occurrence,
  Schedule,
  Snapshot,
  Status,
  Version,
} from './types';

export type ValidationError = 'title' | 'weekdays' | 'time' | 'endDate';

export function validate(a: ActivityInput): ValidationError | null {
  if (!a.title.trim()) return 'title';
  if (a.weekdays.length === 0) return 'weekdays';
  if (a.endTime <= a.startTime) return 'time';
  if (a.endDate && a.endDate < a.startDate) return 'endDate';
  return null;
}

export const sameSchedule = (a: Schedule, b: Schedule) =>
  a.startTime === b.startTime &&
  a.endTime === b.endTime &&
  a.startDate === b.startDate &&
  a.endDate === b.endDate &&
  a.weekdays.join() === b.weekdays.join();

/**
 * Aplica un horario nuevo (o ninguno, si la actividad se desactiva o elimina) desde `effective`.
 * Lo anterior a esa fecha queda intacto.
 */
export function replan(
  activityId: string,
  versions: Version[],
  schedule: Schedule | null,
  effective: DateKey,
): Version[] {
  const lastDay = addDays(effective, -1);
  const result: Version[] = versions
    .filter((v) => v.from < effective)
    .map((v) => ({ ...v, to: v.to && v.to < lastDay ? v.to : lastDay }));
  if (schedule) {
    const from = schedule.startDate > effective ? schedule.startDate : effective;
    if (!schedule.endDate || schedule.endDate >= from) {
      const { weekdays, startTime, endTime, endDate } = schedule;
      result.push({ activityId, from, to: endDate, weekdays, startTime, endTime });
    }
  }
  return result;
}

const key = (activityId: string, date: DateKey) => `${activityId}|${date}`;

export interface DayStats {
  date: DateKey;
  total: number;
  completed: number;
}

export const rate = ({ completed, total }: { completed: number; total: number }) =>
  total === 0 ? null : completed / total;

export const PRODUCTIVE_RATE = 0.8;

/** Consultas sobre los datos. Calendario, inicio, estadísticas y avisos comparten estas reglas. */
export class Planner {
  private readonly activities: Map<string, Activity>;
  private readonly completions: Map<string, Completion>;
  private readonly days = new Map<DateKey, Occurrence[]>();
  private readonly versions: Version[];
  /** Primer día con una actividad planificada. */
  readonly firstDay: DateKey | null;

  constructor(data: Pick<Snapshot, 'activities' | 'versions' | 'completions'>) {
    this.activities = new Map(data.activities.map((a) => [a.id, a]));
    this.completions = new Map(data.completions.map((c) => [key(c.activityId, c.date), c]));
    this.versions = data.versions;
    this.firstDay = data.versions.map((v) => v.from).sort()[0] ?? null;
  }

  on(date: DateKey): Occurrence[] {
    const cached = this.days.get(date);
    if (cached) return cached;
    const day = weekday(date);
    const list: Occurrence[] = [];
    for (const v of this.versions) {
      const activity = this.activities.get(v.activityId);
      if (!activity || v.from > date || (v.to && v.to < date) || !v.weekdays.includes(day))
        continue;
      const status: Status = this.completions.get(key(v.activityId, date))?.status ?? 'pending';
      list.push({ activity, date, startTime: v.startTime, endTime: v.endTime, status });
    }
    list.sort(
      (a, b) =>
        a.startTime.localeCompare(b.startTime) || a.activity.title.localeCompare(b.activity.title),
    );
    this.days.set(date, list);
    return list;
  }

  stats(date: DateKey): DayStats {
    const list = this.on(date);
    return {
      date,
      total: list.length,
      completed: list.filter((o) => o.status === 'completed').length,
    };
  }

  /** Suma de varios días, sin contar los futuros. */
  sum(dates: DateKey[], today: DateKey) {
    const past = dates.filter((d) => d <= today).map((d) => this.stats(d));
    return {
      total: past.reduce((n, d) => n + d.total, 0),
      completed: past.reduce((n, d) => n + d.completed, 0),
    };
  }

  isProductive(date: DateKey) {
    return (rate(this.stats(date)) ?? 0) >= PRODUCTIVE_RATE;
  }

  /** Los días sin actividades son neutros; hoy suma si ya cumple, pero no rompe la racha. */
  streak(today: DateKey): { current: number; best: number } {
    let current = 0;
    let best = 0;
    if (this.firstDay) {
      for (let d = this.firstDay; d <= today; d = addDays(d, 1)) {
        if (this.stats(d).total === 0) continue;
        if (this.isProductive(d)) best = Math.max(best, ++current);
        else if (d !== today) current = 0;
      }
    }
    return { current, best };
  }

  /** Cumplimiento por actividad, de mayor a menor. */
  ranking(dates: DateKey[], today: DateKey) {
    const totals = new Map<string, { activity: Activity; total: number; completed: number }>();
    for (const o of dates.filter((d) => d <= today).flatMap((d) => this.on(d))) {
      const t = totals.get(o.activity.id) ?? { activity: o.activity, total: 0, completed: 0 };
      t.total++;
      if (o.status === 'completed') t.completed++;
      totals.set(o.activity.id, t);
    }
    return [...totals.values()].sort(
      (a, b) => b.completed / b.total - a.completed / a.total || b.completed - a.completed,
    );
  }

  /** Ocurrencias pasadas de una actividad, de la más reciente a la más antigua. */
  history(activityId: string, today: DateKey, limit: number): Occurrence[] {
    const result: Occurrence[] = [];
    if (!this.firstDay) return result;
    for (let d = today; d >= this.firstDay && result.length < limit; d = addDays(d, -1)) {
      const found = this.on(d).find((o) => o.activity.id === activityId);
      if (found) result.push(found);
    }
    return result;
  }
}

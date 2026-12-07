import { addDays, fromKey, toKey } from './dates';
import type { Planner } from './planner';
import type { Occurrence } from './types';

/** iOS conserva 64 avisos pendientes por app; se deja un margen. */
export const MAX_REMINDERS = 60;
const HORIZON_DAYS = 60;

export interface Reminder {
  id: string;
  at: Date;
  occurrence: Occurrence;
}

export function upcomingReminders(planner: Planner, now: Date): Reminder[] {
  const today = toKey(now);
  const result: Reminder[] = [];
  for (let i = 0; i <= HORIZON_DAYS; i++) {
    for (const o of planner.on(addDays(today, i))) {
      if (o.activity.reminder === null || o.status !== 'pending') continue;
      const at = fromKey(o.date, o.startTime);
      at.setMinutes(at.getMinutes() - o.activity.reminder);
      if (at > now) result.push({ id: `${o.activity.id}|${o.date}`, at, occurrence: o });
    }
    // Un aviso puede caer el día anterior (00:05 con 10 min): se corta después de ordenar.
    if (result.length > MAX_REMINDERS * 2) break;
  }
  return result.sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, MAX_REMINDERS);
}

/** Fechas locales como 'YYYY-MM-DD'. Se anclan al mediodía para que el horario de verano no cambie el día. */
export type DateKey = string;

const pad = (n: number) => String(n).padStart(2, '0');

export const toKey = (d: Date): DateKey =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const toTime = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

export function fromKey(key: DateKey, time = '12:00'): Date {
  const [y = 0, m = 1, d = 1] = key.split('-').map(Number);
  const [h = 0, min = 0] = time.split(':').map(Number);
  return new Date(y, m - 1, d, h, min);
}

export function addDays(key: DateKey, days: number): DateKey {
  const d = fromKey(key);
  d.setDate(d.getDate() + days);
  return toKey(d);
}

/** Primer día del mes que está a `months` meses de `key`. */
export function monthStart(key: DateKey, months = 0): DateKey {
  const d = fromKey(key);
  return toKey(new Date(d.getFullYear(), d.getMonth() + months, 1, 12));
}

export const monthEnd = (key: DateKey) => addDays(monthStart(key, 1), -1);

/** Lunes = 1 ... domingo = 7. */
export const weekday = (key: DateKey) => fromKey(key).getDay() || 7;

export const weekStart = (key: DateKey) => addDays(key, 1 - weekday(key));

export function daysBetween(from: DateKey, to: DateKey): DateKey[] {
  const days: DateKey[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) days.push(d);
  return days;
}

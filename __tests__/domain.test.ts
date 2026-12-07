import { addDays, monthEnd, monthStart, toKey, weekday, weekStart } from '@/domain/dates';
import { Planner, replan, validate } from '@/domain/planner';
import { MAX_REMINDERS, upcomingReminders } from '@/domain/reminders';
import type { Activity, Completion, Version } from '@/domain/types';

// El 7 de diciembre de 2026 es lunes.
const MON = '2026-12-07';
const ALL = [1, 2, 3, 4, 5, 6, 7];

const activity = (id: string, over: Partial<Activity> = {}): Activity => ({
  id,
  title: id,
  description: '',
  category: 'study',
  color: '#8B7CFF',
  weekdays: ALL,
  startTime: '15:00',
  endTime: '16:00',
  startDate: MON,
  endDate: null,
  reminder: 10,
  active: true,
  deletedAt: null,
  createdAt: '',
  updatedAt: '',
  ...over,
});

const planner = (activities: Activity[], done: [string, string, 'completed' | 'skipped'][] = []) =>
  new Planner({
    activities,
    versions: activities.flatMap((a) => replan(a.id, [], a, a.startDate)),
    completions: done.map(([activityId, n, status]): Completion => ({
      activityId,
      date: n,
      status,
      markedAt: '',
    })),
  });

describe('fechas', () => {
  test('usa el día local aunque en UTC ya sea otro', () => {
    expect(toKey(new Date(2026, 11, 7, 23, 59))).toBe(MON);
    expect(toKey(new Date(2026, 11, 7, 0, 1))).toBe(MON);
  });
  test('suma días entre meses, años y horario de verano', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2026-03-08', 1)).toBe('2026-03-09');
  });
  test('la semana va de lunes a domingo', () => {
    expect(weekday(MON)).toBe(1);
    expect(weekday('2026-12-13')).toBe(7);
    expect(weekStart('2026-12-13')).toBe(MON);
  });
  test('límites del mes', () => {
    expect([monthStart('2026-12-31', 2), monthEnd('2028-02-10')]).toEqual([
      '2027-02-01',
      '2028-02-29',
    ]);
  });
});

describe('recurrencia', () => {
  test('lunes, martes y miércoles', () => {
    const p = planner([activity('a', { weekdays: [1, 2, 3] })]);
    expect([0, 1, 2, 3, 4, 5, 6, 7].map((n) => p.on(addDays(MON, n)).length)).toEqual([
      1, 1, 1, 0, 0, 0, 0, 1,
    ]);
  });
  test('respeta inicio y fin', () => {
    const p = planner([activity('a', { endDate: '2026-12-08' })]);
    expect(p.on('2026-12-06')).toHaveLength(0);
    expect(p.on('2026-12-08')).toHaveLength(1);
    expect(p.on('2026-12-09')).toHaveLength(0);
  });
  test('ordena por hora', () => {
    const p = planner([
      activity('tarde'),
      activity('temprano', { startTime: '07:00', endTime: '08:00' }),
    ]);
    expect(p.on(MON).map((o) => o.activity.id)).toEqual(['temprano', 'tarde']);
  });
  test('un cambio de horario conserva el pasado', () => {
    const a = activity('a');
    const v1 = replan('a', [], a, MON);
    const v2 = replan('a', v1, { ...a, startTime: '09:00', endTime: '10:00' }, '2026-12-10');
    const p = new Planner({ activities: [a], versions: v2, completions: [] });
    expect(p.on('2026-12-09')[0]?.startTime).toBe('15:00');
    expect(p.on('2026-12-10').map((o) => o.startTime)).toEqual(['09:00']);
  });
  test('dos cambios el mismo día no duplican', () => {
    const a = activity('a');
    let v: Version[] = replan('a', [], a, MON);
    v = replan('a', v, a, MON);
    expect(v).toHaveLength(1);
  });
  test('desactivar corta desde ese día y reactivar continúa', () => {
    const a = activity('a');
    const off = replan('a', replan('a', [], a, MON), null, '2026-12-09');
    const on = replan('a', off, a, '2026-12-11');
    const p = new Planner({ activities: [a], versions: on, completions: [] });
    expect([0, 1, 2, 3, 4].map((n) => p.on(addDays(MON, n)).length)).toEqual([1, 1, 0, 0, 1]);
  });
  test('validaciones', () => {
    expect(validate(activity(' '))).toBe('title');
    expect(validate(activity('a', { weekdays: [] }))).toBe('weekdays');
    expect(validate(activity('a', { startTime: '23:00', endTime: '01:00' }))).toBe('time');
    expect(validate(activity('a', { endDate: '2026-12-01' }))).toBe('endDate');
    expect(validate(activity('a'))).toBeNull();
  });
});

describe('progreso y rachas', () => {
  const five = ['a', 'b', 'c', 'd', 'e'].map((id) => activity(id));
  const done = (n: number, day: number) =>
    five
      .slice(0, n)
      .map((a): [string, string, 'completed'] => [a.id, addDays(MON, day), 'completed']);

  test('exactamente 80 % es productivo; 60 % no', () => {
    const p = planner(five, [...done(4, 0), ...done(3, 1)]);
    expect(p.isProductive(MON)).toBe(true);
    expect(p.isProductive(addDays(MON, 1))).toBe(false);
  });
  test('hoy incompleto no rompe la racha; ayer incompleto sí', () => {
    const p = planner(five, [...done(5, 0), ...done(5, 1)]);
    expect(p.streak(addDays(MON, 2))).toEqual({ current: 2, best: 2 });
    expect(p.streak(addDays(MON, 3))).toEqual({ current: 0, best: 2 });
  });
  test('hoy productivo suma', () => {
    expect(planner(five, done(5, 0)).streak(MON).current).toBe(1);
  });
  test('un día sin actividades no rompe', () => {
    const p = planner(
      [activity('a', { weekdays: [1, 3] })],
      [
        ['a', MON, 'completed'],
        ['a', addDays(MON, 2), 'completed'],
      ],
    );
    expect(p.streak(addDays(MON, 4))).toEqual({ current: 2, best: 2 });
  });
  test('omitida cuenta como no completada', () => {
    const p = planner(
      [activity('a'), activity('b')],
      [
        ['a', MON, 'completed'],
        ['b', MON, 'skipped'],
      ],
    );
    expect(p.stats(MON)).toMatchObject({ total: 2, completed: 1 });
  });
  test('los días futuros no cuentan', () => {
    const p = planner(five, done(5, 0));
    expect(p.sum([MON, addDays(MON, 1)], MON)).toEqual({ total: 5, completed: 5 });
  });
  test('sin datos', () => {
    expect(planner([]).streak(MON)).toEqual({ current: 0, best: 0 });
  });
});

describe('recordatorios', () => {
  const now = new Date(2026, 11, 7, 8, 0);
  test('avisa con la anticipación elegida', () => {
    const [first] = upcomingReminders(planner([activity('a')]), now);
    expect(first?.at).toEqual(new Date(2026, 11, 7, 14, 50));
  });
  test('omite las ya marcadas, las pasadas y las que no avisan', () => {
    const p = planner(
      [
        activity('a'),
        activity('b', { startTime: '07:00', endTime: '07:30' }),
        activity('c', { reminder: null }),
      ],
      [['a', MON, 'completed']],
    );
    expect(upcomingReminders(p, now).every((r) => r.occurrence.date > MON)).toBe(true);
  });
  test('nunca supera el límite ni repite avisos', () => {
    const list = upcomingReminders(
      planner(Array.from({ length: 12 }, (_, i) => activity(`a${i}`))),
      now,
    );
    expect(list).toHaveLength(MAX_REMINDERS);
    expect(new Set(list.map((r) => r.id)).size).toBe(MAX_REMINDERS);
  });
});

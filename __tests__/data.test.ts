import { parse, serialize } from '@/data/backup';
import { database, migrate } from '@/data/database';
import * as repo from '@/data/repository';
import { Planner } from '@/domain/planner';
import type { ActivityInput } from '@/domain/types';

const MON = '2026-12-07';
const WED = '2026-12-09';
const input: ActivityInput = {
  title: ' Estudiar ',
  description: '',
  category: 'study',
  color: '#8B7CFF',
  weekdays: [1, 2, 3],
  startTime: '15:00',
  endTime: '16:00',
  startDate: MON,
  endDate: null,
  reminder: 10,
};
const on = (date: string) => new Planner(repo.load()).on(date);

beforeEach(() => {
  database().execSync(
    'DELETE FROM completions; DELETE FROM activity_versions; DELETE FROM activities; DELETE FROM profile; DELETE FROM settings;',
  );
  repo.saveProfile({ name: 'Ana', avatar: null });
});

test('migrar dos veces no cambia nada', () => {
  migrate(database());
  expect(repo.load().profile).toMatchObject({ name: 'Ana', avatar: null });
});

test('guardar dos veces el mismo id no duplica', () => {
  repo.saveActivity('a', input, MON);
  repo.saveActivity('a', input, MON);
  expect(repo.load().activities).toHaveLength(1);
  expect(on(MON)).toHaveLength(1);
  expect(on(MON)[0]?.activity.title).toBe('Estudiar');
});

test('editar conserva el historial', () => {
  repo.saveActivity('a', input, MON);
  repo.setStatus('a', MON, 'completed');
  repo.saveActivity('a', { ...input, weekdays: [3], startTime: '09:00' }, WED);
  expect(on(MON)[0]).toMatchObject({ status: 'completed', startTime: '15:00' });
  expect(on('2026-12-08')).toHaveLength(1);
  expect(on(WED)[0]?.startTime).toBe('09:00');
  expect(on('2026-12-14')).toHaveLength(0);
});

test('si hoy ya se marcó, el cambio rige desde mañana', () => {
  repo.saveActivity('a', input, MON);
  repo.setStatus('a', MON, 'completed');
  repo.saveActivity('a', { ...input, weekdays: [5] }, MON);
  expect(on(MON)[0]?.status).toBe('completed');
  expect(on('2026-12-08')).toHaveLength(0);
});

test('pausar el mismo día que se creó y reanudar', () => {
  repo.saveActivity('a', input, MON);
  repo.setActive('a', false, MON);
  expect(on(MON)).toHaveLength(0);
  repo.saveActivity('a', { ...input, startTime: '10:00' }, MON);
  expect(on(MON)).toHaveLength(0);
  repo.setActive('a', true, MON);
  expect(on(MON)[0]?.startTime).toBe('10:00');
});

test('eliminar preserva lo pasado', () => {
  repo.saveActivity('a', input, MON);
  repo.setStatus('a', MON, 'completed');
  repo.deleteActivity('a', WED);
  expect(on(MON)[0]?.status).toBe('completed');
  expect(on(WED)).toHaveLength(0);
});

test('marcar y desmarcar', () => {
  repo.saveActivity('a', input, MON);
  for (const s of ['completed', 'skipped', 'pending'] as const) {
    repo.setStatus('a', MON, s);
    expect(on(MON)[0]?.status).toBe(s);
  }
});

test('las preferencias persisten', () => {
  repo.saveSettings({ language: 'en', notifications: false });
  expect(repo.load().settings).toEqual({ language: 'en', theme: 'dark', notifications: false });
});

describe('respaldo', () => {
  test('exportar y restaurar recupera todo', () => {
    repo.saveProfile({ name: 'Ana', avatar: 'data:image/jpeg;base64,AA==' });
    repo.saveActivity('a', input, MON);
    repo.setStatus('a', MON, 'completed');
    repo.saveActivity('a', { ...input, weekdays: [5] }, WED);
    repo.saveSettings({ theme: 'light' });
    const before = repo.load();
    const backup = parse(serialize(before));
    repo.deleteActivity('a', MON);
    repo.saveProfile({ name: 'Otro', avatar: null });
    repo.restore(backup!.data);
    expect(repo.load()).toEqual(before);
  });

  test('rechaza archivos inválidos', () => {
    repo.saveActivity('a', input, MON);
    const good = JSON.parse(serialize(repo.load()));
    const bad = (change: (b: typeof good) => void) => {
      const copy = structuredClone(good);
      change(copy);
      return parse(JSON.stringify(copy));
    };
    expect(parse('{roto')).toBeNull();
    expect(bad((b) => (b.app = 'Otra'))).toBeNull();
    expect(bad((b) => (b.backupVersion = 2))).toBeNull();
    expect(bad((b) => delete b.data.completions)).toBeNull();
    expect(bad((b) => (b.data.activities = []))).toBeNull();
    expect(bad((b) => (b.data.activities[0].startDate = '2026-02-31'))).toBeNull();
    expect(bad(() => undefined)).not.toBeNull();
  });

  test('si falla a la mitad, conserva los datos anteriores', () => {
    repo.saveActivity('a', input, MON);
    const before = repo.load();
    const c = { activityId: 'a', date: MON, status: 'completed' as const, markedAt: '' };
    expect(() => repo.restore({ ...before, completions: [c, c] })).toThrow();
    expect(repo.load()).toEqual(before);
  });
});

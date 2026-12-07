import { addDays, type DateKey } from '@/domain/dates';
import { replan, sameSchedule } from '@/domain/planner';
import type {
  Activity,
  ActivityInput,
  Category,
  Completion,
  Profile,
  Schedule,
  Settings,
  Snapshot,
  Status,
  Version,
} from '@/domain/types';
import { database } from './database';

interface ActivityRow {
  id: string;
  title: string;
  description: string;
  category: string;
  color: string;
  weekdays: string;
  start_time: string;
  end_time: string;
  start_date: string;
  end_date: string | null;
  reminder: number | null;
  active: number;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

interface VersionRow {
  activity_id: string;
  from_date: string;
  to_date: string | null;
  weekdays: string;
  start_time: string;
  end_time: string;
}

export const DEFAULT_SETTINGS: Settings = { language: 'es', theme: 'dark', notifications: true };

const parseDays = (s: string) => s.split('').map(Number);

const toActivity = (r: ActivityRow): Activity => ({
  id: r.id,
  title: r.title,
  description: r.description,
  category: r.category as Category,
  color: r.color,
  weekdays: parseDays(r.weekdays),
  startTime: r.start_time,
  endTime: r.end_time,
  startDate: r.start_date,
  endDate: r.end_date,
  reminder: r.reminder,
  active: r.active === 1,
  deletedAt: r.deleted_at,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const toVersion = (r: VersionRow): Version => ({
  activityId: r.activity_id,
  from: r.from_date,
  to: r.to_date,
  weekdays: parseDays(r.weekdays),
  startTime: r.start_time,
  endTime: r.end_time,
});

export function load(): Snapshot {
  const db = database();
  const stored = Object.fromEntries(
    db
      .getAllSync<{ key: string; value: string }>('SELECT key, value FROM settings')
      .map((r) => [r.key, JSON.parse(r.value) as unknown]),
  );
  return {
    profile: db.getFirstSync<Profile>('SELECT name, avatar FROM profile') ?? null,
    settings: { ...DEFAULT_SETTINGS, ...stored },
    activities: db
      .getAllSync<ActivityRow>('SELECT * FROM activities ORDER BY start_time, title')
      .map(toActivity),
    versions: db
      .getAllSync<VersionRow>('SELECT * FROM activity_versions ORDER BY from_date')
      .map(toVersion),
    completions: db.getAllSync<Completion>(
      'SELECT activity_id AS activityId, date, status, marked_at AS markedAt FROM completions',
    ),
  };
}

export function saveProfile({ name, avatar }: Profile) {
  database().runSync('INSERT OR REPLACE INTO profile (id, name, avatar) VALUES (1, ?, ?)', [
    name,
    avatar,
  ]);
}

export function saveSettings(settings: Partial<Settings>) {
  for (const [key, value] of Object.entries(settings)) {
    database().runSync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [
      key,
      JSON.stringify(value),
    ]);
  }
}

function writeActivity(a: Activity) {
  // UPSERT y no REPLACE: reemplazar la fila rompería las claves foráneas del historial.
  database().runSync(
    `INSERT INTO activities VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
     ON CONFLICT(id) DO UPDATE SET
       title=excluded.title, description=excluded.description, category=excluded.category,
       color=excluded.color, weekdays=excluded.weekdays, start_time=excluded.start_time,
       end_time=excluded.end_time, start_date=excluded.start_date, end_date=excluded.end_date,
       reminder=excluded.reminder, active=excluded.active, deleted_at=excluded.deleted_at,
       updated_at=excluded.updated_at`,
    [
      a.id,
      a.title,
      a.description,
      a.category,
      a.color,
      a.weekdays.join(''),
      a.startTime,
      a.endTime,
      a.startDate,
      a.endDate,
      a.reminder,
      a.active ? 1 : 0,
      a.deletedAt,
      a.createdAt,
      a.updatedAt,
    ],
  );
}

function writeVersions(activityId: string, versions: Version[]) {
  const db = database();
  db.runSync('DELETE FROM activity_versions WHERE activity_id = ?', [activityId]);
  for (const v of versions) {
    db.runSync('INSERT INTO activity_versions VALUES (?,?,?,?,?,?)', [
      v.activityId,
      v.from,
      v.to,
      v.weekdays.join(''),
      v.startTime,
      v.endTime,
    ]);
  }
}

function applySchedule(activityId: string, schedule: Schedule | null, today: DateKey) {
  const db = database();
  // Si hoy ya se marcó, el cambio rige desde mañana para no alterar ese registro.
  const marked = db.getFirstSync('SELECT 1 FROM completions WHERE activity_id = ? AND date = ?', [
    activityId,
    today,
  ]);
  const versions = db
    .getAllSync<VersionRow>('SELECT * FROM activity_versions WHERE activity_id = ?', [activityId])
    .map(toVersion);
  writeVersions(
    activityId,
    replan(activityId, versions, schedule, marked ? addDays(today, 1) : today),
  );
}

const find = (id: string) => {
  const row = database().getFirstSync<ActivityRow>('SELECT * FROM activities WHERE id = ?', [id]);
  return row ? toActivity(row) : null;
};

const now = () => new Date().toISOString();

/** Crea la actividad o la actualiza si el id ya existe, de modo que reintentar no la duplica. */
export function saveActivity(id: string, input: ActivityInput, today: DateKey) {
  database().withTransactionSync(() => {
    const previous = find(id);
    const activity: Activity = {
      active: true,
      deletedAt: null,
      createdAt: now(),
      ...previous,
      ...input,
      id,
      title: input.title.trim(),
      description: input.description.trim(),
      updatedAt: now(),
    };
    writeActivity(activity);
    if (activity.active && !(previous && sameSchedule(previous, activity))) {
      applySchedule(id, activity, today);
    }
  });
}

export function setActive(id: string, active: boolean, today: DateKey) {
  database().withTransactionSync(() => {
    const activity = find(id);
    if (!activity || activity.active === active) return;
    writeActivity({ ...activity, active, updatedAt: now() });
    applySchedule(id, active ? activity : null, today);
  });
}

/** Borrado lógico: el historial sigue contando en las estadísticas. */
export function deleteActivity(id: string, today: DateKey) {
  database().withTransactionSync(() => {
    const activity = find(id);
    if (!activity) return;
    writeActivity({ ...activity, active: false, deletedAt: now(), updatedAt: now() });
    applySchedule(id, null, today);
  });
}

export function setStatus(activityId: string, date: DateKey, status: Status) {
  if (status === 'pending') {
    database().runSync('DELETE FROM completions WHERE activity_id = ? AND date = ?', [
      activityId,
      date,
    ]);
  } else {
    database().runSync('INSERT OR REPLACE INTO completions VALUES (?,?,?,?)', [
      activityId,
      date,
      status,
      now(),
    ]);
  }
}

/** Reemplaza todos los datos. Si algo falla, la transacción conserva los anteriores. */
export function restore(data: Snapshot) {
  const db = database();
  db.withTransactionSync(() => {
    db.execSync(
      'DELETE FROM completions; DELETE FROM activity_versions; DELETE FROM activities; DELETE FROM profile; DELETE FROM settings;',
    );
    if (data.profile) saveProfile(data.profile);
    saveSettings(data.settings);
    for (const a of data.activities) {
      writeActivity(a);
      writeVersions(
        a.id,
        data.versions.filter((v) => v.activityId === a.id),
      );
    }
    for (const c of data.completions) {
      db.runSync('INSERT INTO completions VALUES (?,?,?,?)', [
        c.activityId,
        c.date,
        c.status,
        c.markedAt,
      ]);
    }
  });
}

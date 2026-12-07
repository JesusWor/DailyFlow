import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';

/** Una migración por versión del esquema. Nunca se editan; solo se agregan. */
const MIGRATIONS = [
  `
  CREATE TABLE profile (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    name TEXT NOT NULL,
    avatar TEXT
  );
  CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  CREATE TABLE activities (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    color TEXT NOT NULL,
    weekdays TEXT NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL CHECK (end_time > start_time),
    start_date TEXT NOT NULL,
    end_date TEXT,
    reminder INTEGER,
    active INTEGER NOT NULL,
    deleted_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE activity_versions (
    activity_id TEXT NOT NULL REFERENCES activities(id),
    from_date TEXT NOT NULL,
    to_date TEXT,
    weekdays TEXT NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    PRIMARY KEY (activity_id, from_date)
  );
  CREATE TABLE completions (
    activity_id TEXT NOT NULL REFERENCES activities(id),
    date TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('completed', 'skipped')),
    marked_at TEXT NOT NULL,
    PRIMARY KEY (activity_id, date)
  );
  CREATE INDEX completions_date ON completions(date);
  `,
];

export function migrate(db: SQLiteDatabase) {
  const version =
    db.getFirstSync<{ user_version: number }>('PRAGMA user_version')?.user_version ?? 0;
  MIGRATIONS.slice(version).forEach((sql, i) =>
    db.withTransactionSync(() => {
      db.execSync(sql);
      db.execSync(`PRAGMA user_version = ${version + i + 1}`);
    }),
  );
}

let instance: SQLiteDatabase | null = null;

export function database(): SQLiteDatabase {
  if (!instance) {
    const db = openDatabaseSync('dailyflow.db');
    db.execSync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
    migrate(db);
    instance = db;
  }
  return instance;
}

import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

/** SQLite real de Node con la interfaz síncrona de expo-sqlite, para las pruebas. */
export function openDatabaseSync() {
  const db = new DatabaseSync(':memory:');
  return {
    execSync: (sql: string) => db.exec(sql),
    runSync: (sql: string, p: SQLInputValue[] = []) => db.prepare(sql).run(...p),
    getFirstSync: (sql: string, p: SQLInputValue[] = []) => db.prepare(sql).get(...p) ?? null,
    getAllSync: (sql: string, p: SQLInputValue[] = []) => db.prepare(sql).all(...p),
    withTransactionSync: (fn: () => void) => {
      db.exec('BEGIN');
      try {
        fn();
        db.exec('COMMIT');
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
    },
  };
}

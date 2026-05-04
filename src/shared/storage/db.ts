import * as SQLite from 'expo-sqlite';

let _db: SQLite.SQLiteDatabase | null = null;

function getDB(): SQLite.SQLiteDatabase {
  if (!_db) {
    _db = SQLite.openDatabaseSync('little_reader.db');
  }
  return _db;
}

export const db = new Proxy({} as SQLite.SQLiteDatabase, {
  get(_, prop) {
    return (getDB() as any)[prop];
  },
});

/**
 * Initializes the SQLite database schema.
 * Runs on application boot.
 */
export async function initDB(): Promise<void> {
  const schema = `
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    -- ACCOUNTS
    CREATE TABLE IF NOT EXISTS accounts (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      name TEXT NOT NULL,
      countryCode TEXT,
      email TEXT,
      phone TEXT,
      passwordHash TEXT,
      salt TEXT,
      createdAt INTEGER NOT NULL,
      updatedAt INTEGER NOT NULL
    );

    -- KIDS
    CREATE TABLE IF NOT EXISTS kids (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      countryCode TEXT NOT NULL,
      dateOfBirth TEXT,
      avatar TEXT,
      grade TEXT,
      totalXP INTEGER DEFAULT 0,
      badges TEXT DEFAULT '[]', -- JSON array
      createdAt INTEGER NOT NULL,
      updatedAt INTEGER NOT NULL
    );

    -- KID LINKS (Relates kids to accounts)
    CREATE TABLE IF NOT EXISTS kid_links (
      kidId TEXT NOT NULL,
      supervisorId TEXT NOT NULL,
      supervisorType TEXT NOT NULL,
      classId TEXT,
      addedAt INTEGER NOT NULL,
      PRIMARY KEY (kidId, supervisorId, classId),
      FOREIGN KEY (kidId) REFERENCES kids(id) ON DELETE CASCADE,
      FOREIGN KEY (supervisorId) REFERENCES accounts(id) ON DELETE CASCADE
    );

    -- CLASSES
    CREATE TABLE IF NOT EXISTS classes (
      id TEXT PRIMARY KEY,
      teacherId TEXT NOT NULL,
      schoolId TEXT,
      name TEXT NOT NULL,
      grade TEXT,
      academicYear TEXT,
      createdAt INTEGER NOT NULL,
      updatedAt INTEGER NOT NULL,
      FOREIGN KEY (teacherId) REFERENCES accounts(id) ON DELETE CASCADE
    );

    -- CLASS ENROLLMENTS
    CREATE TABLE IF NOT EXISTS class_kids (
      classId TEXT NOT NULL,
      kidId TEXT NOT NULL,
      PRIMARY KEY (classId, kidId),
      FOREIGN KEY (classId) REFERENCES classes(id) ON DELETE CASCADE,
      FOREIGN KEY (kidId) REFERENCES kids(id) ON DELETE CASCADE
    );

    -- CURRICULUM STATE (KidLevelState)
    CREATE TABLE IF NOT EXISTS kid_level_states (
      kidId TEXT NOT NULL,
      skill TEXT NOT NULL,
      currentLevel INTEGER NOT NULL,
      unitsCompleted TEXT NOT NULL, -- JSON array
      xpEarned INTEGER DEFAULT 0,
      lastActivityAt INTEGER NOT NULL,
      updatedAt INTEGER NOT NULL,
      PRIMARY KEY (kidId, skill),
      FOREIGN KEY (kidId) REFERENCES kids(id) ON DELETE CASCADE
    );

    -- OUTBOX QUEUE (For Offline Sync)
    CREATE TABLE IF NOT EXISTS outbox (
      id TEXT PRIMARY KEY,
      entityId TEXT NOT NULL,
      entityType TEXT NOT NULL,
      action TEXT NOT NULL, -- 'CREATE', 'UPDATE', 'DELETE'
      payload TEXT NOT NULL, -- JSON
      status TEXT DEFAULT 'pending', -- 'pending', 'failed'
      createdAt INTEGER NOT NULL
    );
  `;

  await db.execAsync(schema);
}

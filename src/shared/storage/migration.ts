import { getString, setString, getObject } from '@/shared/storage/asyncStorage';
import { db } from '@/shared/storage/db';
import { Account, Kid, KidLink, Class, KidLevelState } from '@/shared/types/models';

const MIGRATION_FLAG_KEY = 'sqlite_migration_v1_complete';

/**
 * Migrates existing data from AsyncStorage to the new SQLite database.
 * Designed to run exactly once per device.
 */
export async function runMigrations(): Promise<void> {
  const isMigrated = await getString(MIGRATION_FLAG_KEY);
  if (isMigrated === 'true') {
    return; // Already migrated
  }

  console.log('Starting SQLite Migration from AsyncStorage...');
  
  try {
    // 1. Migrate Accounts (from 'auth:account')
    const account = await getObject<Account | null>('auth:account', null);
    if (account) {
      await db.runAsync(
        `INSERT OR IGNORE INTO accounts (id, type, name, countryCode, email, phone, passwordHash, salt, createdAt, updatedAt) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          account.id, 
          account.type, 
          account.name, 
          account.countryCode, 
          account.email || null, 
          account.phone || null,
          account.passwordHash || null,
          null, // salt removed from model
          account.createdAt, 
          account.createdAt // updatedAt removed from model, use createdAt
        ]
      );

      // 2. Migrate Kids for this account
      // Kids were stored in `kids:${accountId}`
      const kids = await getObject<Kid[]>(`kids:${account.id}`, []);
      for (const kid of kids) {
        await db.runAsync(
          `INSERT OR IGNORE INTO kids (id, name, countryCode, dateOfBirth, avatar, grade, createdAt, updatedAt) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [kid.id, kid.name, kid.countryCode, kid.dateOfBirth || null, kid.avatar || null, kid.grade || null, kid.createdAt, kid.updatedAt]
        );

        // 3. Migrate Kid Links
        const links = await getObject<KidLink[]>(`kidLinks:${kid.id}`, []);
        for (const link of links) {
          await db.runAsync(
            `INSERT OR IGNORE INTO kid_links (kidId, supervisorId, supervisorType, classId, addedAt) 
             VALUES (?, ?, ?, ?, ?)`,
            [link.kidId, link.supervisorId, link.supervisorType, link.classId || null, link.addedAt]
          );
        }

        // 4. Migrate Curriculum States
        const readingState = await getObject<KidLevelState | null>(`curriculum:level:${kid.id}:reading`, null);
        if (readingState) {
          await db.runAsync(
            `INSERT OR IGNORE INTO kid_level_states (kidId, skill, currentLevel, unitsCompleted, lastActivityAt, updatedAt) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
              readingState.kidId, 
              readingState.skill, 
              readingState.currentLevel, 
              JSON.stringify(readingState.unitsCompleted), 
              readingState.lastActivityAt, 
              readingState.updatedAt
            ]
          );
        }
      }

      // 5. Migrate Classes and Class Enrollments
      const classes = await getObject<Class[]>(`classes:${account.id}`, []);
      for (const cls of classes) {
        await db.runAsync(
          `INSERT OR IGNORE INTO classes (id, teacherId, schoolId, name, grade, academicYear, createdAt, updatedAt) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [cls.id, cls.teacherId, cls.schoolId || null, cls.name, cls.grade || null, cls.academicYear || null, cls.createdAt, cls.updatedAt]
        );

        const classKidIds = await getObject<string[]>(`classKids:${cls.id}`, []);
        for (const kidId of classKidIds) {
          await db.runAsync(
            `INSERT OR IGNORE INTO class_kids (classId, kidId) VALUES (?, ?)`,
            [cls.id, kidId]
          );
        }
      }
    }

    // Mark as completed
    await setString(MIGRATION_FLAG_KEY, 'true');
    console.log('SQLite Migration Complete!');
  } catch (error) {
    console.error('Migration failed:', error);
    // Don't set the flag so we can retry on next boot
  }
}

import { db } from '@/shared/storage/db';
import { createId } from '@/shared/utils/id';
import { getString, setString } from '@/shared/storage/asyncStorage';
import { getStoredAccount } from '@/features/auth/services/authStorage';
import Constants from 'expo-constants';

type Action = 'CREATE' | 'UPDATE' | 'DELETE';

// In production, set the `serverUrl` key in app.json > expo.extra.
// For local dev it falls back to localhost:3000.
const SERVER_URL: string =
  (Constants.expoConfig?.extra?.serverUrl as string | undefined) ??
  'http://localhost:3000';
const SYNC_URL = `${SERVER_URL}/api/v1/sync`;
const LAST_SYNCED_KEY = 'sync:last_synced_at';

export interface SyncStatus {
  isSyncing: boolean;
  pendingCount: number;
  lastSyncedAt: number;
  lastError?: string;
}

let currentStatus: SyncStatus = {
  isSyncing: false,
  pendingCount: 0,
  lastSyncedAt: 0,
};

type StatusListener = (status: SyncStatus) => void;
const listeners = new Set<StatusListener>();

export function getSyncStatus(): SyncStatus {
  return currentStatus;
}

export function subscribeToSyncStatus(listener: StatusListener) {
  listeners.add(listener);
  listener(currentStatus);
  return () => listeners.delete(listener);
}

function updateStatus(patch: Partial<SyncStatus>) {
  currentStatus = { ...currentStatus, ...patch };
  listeners.forEach(l => l(currentStatus));
}

export async function queueMutation(entityType: string, entityId: string, action: Action, payload: any): Promise<void> {
  const id = createId('outbox');
  const payloadString = JSON.stringify(payload);
  
  try {
    await db.runAsync(
      `INSERT INTO outbox (id, entityId, entityType, action, payload, status, createdAt) 
       VALUES (?, ?, ?, ?, ?, 'pending', ?)`,
      [id, entityId, entityType, action, payloadString, Date.now()]
    );
    console.log(`[Outbox] Queued ${action} for ${entityType} ${entityId}`);
    
    const stats = await db.getFirstAsync<any>(`SELECT COUNT(*) as count FROM outbox WHERE status = 'pending'`);
    updateStatus({ pendingCount: stats.count });
  } catch (error) {
    console.error(`[Outbox] Failed to queue mutation:`, error);
  }
}

/**
 * Reads pending outbox items and POSTs them to the Next.js server.
 * Also pulls delta updates from the server.
 */
export async function syncOutboxWithServer(): Promise<void> {
  const account = await getStoredAccount();
  if (!account) return;

  const pendingItems = await db.getAllAsync<any>(`SELECT * FROM outbox WHERE status = 'pending' ORDER BY createdAt ASC`);
  const lastSyncedAtStr = await getString(LAST_SYNCED_KEY);
  const lastSyncedAt = lastSyncedAtStr ? parseInt(lastSyncedAtStr) : 0;

  if (pendingItems.length === 0 && Date.now() - lastSyncedAt < 300000) {
    updateStatus({ pendingCount: 0, lastSyncedAt });
    return; // Nothing to send and synced recently
  }

  updateStatus({ isSyncing: true, pendingCount: pendingItems.length });
  console.log(`[Sync] Attempting to sync ${pendingItems.length} items to ${SYNC_URL}...`);

  try {
    const response = await fetch(SYNC_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        accountId: account.id,
        outbox: pendingItems,
        lastSyncedAt: lastSyncedAt,
        deviceId: 'device-123' 
      })
    });

    if (response.ok) {
      const data = await response.json();
      console.log(`[Sync] Success! Server processed ${data.processedCount} items.`);
      
      // 1. Mark sent items as synced
      for (const item of pendingItems) {
        await db.runAsync(`UPDATE outbox SET status = 'synced' WHERE id = ?`, [item.id]);
      }
      
      // 2. Process Deltas (Inbound from Server)
      if (data.deltas) {
        await mergeDeltas(data.deltas);
      }
      
      // 3. Update lastSyncedAt
      await setString(LAST_SYNCED_KEY, data.serverTimestamp.toString());
      
      // 4. Clean up old synced items
      const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
      await db.runAsync(`DELETE FROM outbox WHERE status = 'synced' AND createdAt < ?`, [sevenDaysAgo]);

      updateStatus({ isSyncing: false, pendingCount: 0, lastSyncedAt: data.serverTimestamp, lastError: undefined });
    } else {
      console.warn(`[Sync] Server returned error: ${response.status}`);
      updateStatus({ isSyncing: false, lastError: `Server error ${response.status}` });
    }
  } catch (error) {
    console.error(`[Sync] Network error during sync:`, error);
    updateStatus({ isSyncing: false, lastError: 'Network error' });
  }
}

/**
 * Merges server-side deltas into the local SQLite database.
 */
async function mergeDeltas(deltas: any) {
  try {
    // 1. Merge Kids
    for (const kid of deltas.kids) {
      await db.runAsync(
        `INSERT OR REPLACE INTO kids (id, name, countryCode, dateOfBirth, avatar, grade, createdAt, updatedAt) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [kid.id, kid.name, kid.countryCode, kid.dateOfBirth || null, kid.avatar || null, kid.grade || null, kid.createdAt, kid.updatedAt]
      );
    }

    // 2. Merge Classes
    for (const cls of deltas.classes) {
      await db.runAsync(
        `INSERT OR REPLACE INTO classes (id, teacherId, schoolId, name, grade, academicYear, createdAt, updatedAt) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [cls.id, cls.teacherId, cls.schoolId || null, cls.name, cls.grade || null, cls.academicYear || null, cls.createdAt, cls.updatedAt]
      );
    }

    // 3. Merge Kid Links
    for (const link of deltas.kidLinks) {
      await db.runAsync(
        `INSERT OR IGNORE INTO kid_links (kidId, supervisorId, supervisorType, classId, addedAt) 
         VALUES (?, ?, ?, ?, ?)`,
        [link.kidId, link.supervisorId, link.supervisorType, link.classId || null, link.addedAt]
      );
    }

    // 4. Merge Enrollment
    for (const ck of deltas.classKids) {
       await db.runAsync(`INSERT OR IGNORE INTO class_kids (classId, kidId) VALUES (?, ?)`, [ck.classId, ck.kidId]);
    }

    // 5. Merge Lesson States
    for (const state of deltas.kidLevelStates) {
      await db.runAsync(
        `INSERT OR REPLACE INTO kid_level_states (kidId, skill, currentLevel, unitsCompleted, lastActivityAt, updatedAt) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [state.kidId, state.skill, state.currentLevel, JSON.stringify(state.unitsCompleted), state.lastActivityAt, state.updatedAt]
      );
    }
    
    console.log('[Sync] Delta merge completed successfully');
  } catch (err) {
    console.error('[Sync] Delta merge failed:', err);
  }
}


/**
 * Starts a simple polling loop for background sync.
 */
export function startSyncLoop() {
  console.log('[Sync] Background sync loop started');
  // Initial sync
  syncOutboxWithServer();
  
  // Every 5 minutes
  setInterval(() => {
    syncOutboxWithServer();
  }, 300000);
}


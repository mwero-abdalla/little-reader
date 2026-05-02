import { db } from '@/shared/storage/db';
import { createId } from '@/shared/utils/id';
import { getString, setString } from '@/shared/storage/asyncStorage';
import { getStoredAccount } from '@/features/auth/services/authStorage';

type Action = 'CREATE' | 'UPDATE' | 'DELETE';

const SYNC_URL = 'http://localhost:3000/api/v1/sync'; // Should be in .env in prod
const LAST_SYNCED_KEY = 'sync:last_synced_at';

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
    return; // Nothing to send and synced recently
  }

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
      // TODO: Implementation of delta merging into local SQLite
      
      // 3. Update lastSyncedAt
      await setString(LAST_SYNCED_KEY, data.serverTimestamp.toString());
      
      // 4. Clean up old synced items
      const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
      await db.runAsync(`DELETE FROM outbox WHERE status = 'synced' AND createdAt < ?`, [sevenDaysAgo]);
    } else {
      console.warn(`[Sync] Server returned error: ${response.status}`);
    }
  } catch (error) {
    console.error(`[Sync] Network error during sync:`, error);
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


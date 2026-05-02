import { db } from '@/shared/storage/db';
import { createId } from '@/shared/utils/id';

type Action = 'CREATE' | 'UPDATE' | 'DELETE';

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
 * MOCK: This function would be called on an interval or network reconnection.
 * It reads pending outbox items and POSTs them to the Next.js server.
 */
export async function syncOutboxWithServer(): Promise<void> {
  const pendingItems = await db.getAllAsync<any>(`SELECT * FROM outbox WHERE status = 'pending' ORDER BY createdAt ASC`);
  
  if (pendingItems.length === 0) {
    return;
  }

  console.log(`[Sync] Attempting to sync ${pendingItems.length} items to server...`);

  try {
    // Mock the backend call
    const response = await fetch('http://localhost:3000/api/v1/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        outbox: pendingItems,
        lastSyncedAt: 0, // Should be fetched from storage
        deviceId: 'device-123'
      })
    });

    if (response.ok) {
      const data = await response.json();
      console.log(`[Sync] Success! Server processed ${data.processedCount} items.`);
      
      // Mark as synced
      for (const item of pendingItems) {
        await db.runAsync(`UPDATE outbox SET status = 'synced' WHERE id = ?`, [item.id]);
      }
      
      // Clean up synced items older than 7 days to keep local DB small
      const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
      await db.runAsync(`DELETE FROM outbox WHERE status = 'synced' AND createdAt < ?`, [sevenDaysAgo]);
    } else {
      console.warn(`[Sync] Server returned error: ${response.status}`);
    }
  } catch (error) {
    console.error(`[Sync] Network error during sync:`, error);
    // Leave as pending
  }
}

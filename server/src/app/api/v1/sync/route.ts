import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Account from '@/models/Account';
import Kid from '@/models/Kid';
import Class from '@/models/Class';
import LessonState from '@/models/LessonState';
import KidLink from '@/models/KidLink';
import ClassKid from '@/models/ClassKid';

const modelMap: Record<string, any> = {
  account: Account,
  kid: Kid,
  class: Class,
  kid_level_state: LessonState,
  kid_link: KidLink,
  class_kid: ClassKid,
};

export async function POST(request: Request) {
  try {
    const db = await connectToDatabase();
    if (!db) {
       return NextResponse.json({ error: 'Database not connected' }, { status: 503 });
    }

    const body = await request.json();
    const { outbox, lastSyncedAt, deviceId } = body;

    if (!Array.isArray(outbox)) {
      return NextResponse.json({ error: 'Invalid payload: outbox must be an array' }, { status: 400 });
    }

    console.log(`[SYNC] Processing ${outbox.length} items from device ${deviceId || 'unknown'}`);

    // 1. Process Outbox (Inbound from Client)
    for (const item of outbox) {
      const Model = modelMap[item.entityType];
      if (!Model) {
        console.warn(`[SYNC] Unknown entity type: ${item.entityType}`);
        continue;
      }

      const payload = typeof item.payload === 'string' ? JSON.parse(item.payload) : item.payload;

      if (item.action === 'CREATE' || item.action === 'UPDATE') {
        // Use the entity's own 'id' or a compound key for links
        const filter = item.entityType.includes('_') 
          ? payload // For links, the payload contains the composite keys (kidId, classId, etc)
          : { id: item.entityId };

        await Model.findOneAndUpdate(filter, payload, { upsert: true, new: true });
      } else if (item.action === 'DELETE') {
        const filter = item.entityType.includes('_') ? payload : { id: item.entityId };
        await Model.deleteOne(filter);
      }
    }

    // 2. Fetch Deltas (Outbound to Client)
    // In a real production app, we would query by 'updatedAt > lastSyncedAt'
    // and potentially filter by the user's account ID.
    // For now, we return empty deltas until the basic sync is verified.
    const deltas = {
      accounts: [],
      kids: [],
      kidLinks: [],
      classes: [],
      classKids: [],
      kidLevelStates: []
    };

    return NextResponse.json({
      success: true,
      processedCount: outbox.length,
      serverTimestamp: Date.now(),
      deltas
    });

  } catch (error: any) {
    console.error('[SYNC] Error processing sync request:', error);
    return NextResponse.json({ error: 'Internal Server Error', details: error.message }, { status: 500 });
  }
}


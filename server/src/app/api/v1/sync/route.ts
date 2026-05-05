import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Account from '@/models/Account';
import Kid from '@/models/Kid';
import Class from '@/models/Class';
import LessonState from '@/models/LessonState';
import KidLink from '@/models/KidLink';
import ClassKid from '@/models/ClassKid';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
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
    const { outbox, lastSyncedAt, deviceId, accountId } = body;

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
    // We query for all records belonging to this account updated since the client's last sync
    const teacherFilter = { teacherId: accountId };
    const timeFilter = { updatedAt: { $gt: lastSyncedAt } };

    const deltas = {
      accounts: await Account.find({ id: accountId, ...timeFilter }),
      kids: await Kid.find({ 
        id: { $in: (await KidLink.find({ supervisorId: accountId })).map(l => l.kidId) },
        ...timeFilter 
      }),
      kidLinks: await KidLink.find({ supervisorId: accountId, addedAt: { $gt: lastSyncedAt } }),
      classes: await Class.find({ ...teacherFilter, ...timeFilter }),
      classKids: await ClassKid.find({ 
        classId: { $in: (await Class.find(teacherFilter)).map(c => c.id) } 
        // Note: classKids doesn't have updatedAt, so we fetch based on presence in synced classes
      }),
      kidLevelStates: await LessonState.find({ 
        kidId: { $in: (await KidLink.find({ supervisorId: accountId })).map(l => l.kidId) },
        ...timeFilter 
      })
    };

    return NextResponse.json({
      success: true,
      processedCount: outbox.length,
      serverTimestamp: Date.now(),
      deltas
    });

  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[SYNC] Error processing sync request:', error);
    return NextResponse.json({ error: 'Internal Server Error', details: message }, { status: 500 });
  }
}


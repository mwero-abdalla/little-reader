import { db } from '@/shared/storage/db';
import { Kid, KidLink, AccountType } from '@/shared/types/models';
import { generateUid } from '@/shared/utils/uid';
import { queueMutation } from '@/shared/services/SyncService';

// ─── Kid CRUD ─────────────────────────────────────────────────────────────────

export async function getKidsForAccount(accountId: string): Promise<Kid[]> {
  const query = `
    SELECT k.* FROM kids k
    JOIN kid_links kl ON k.id = kl.kidId
    WHERE kl.supervisorId = ?
  `;
  const rows = await db.getAllAsync<any>(query, [accountId]);
  return rows.map(row => ({
    ...row,
    totalXP: Number(row.totalXP || 0),
    badges: JSON.parse(row.badges || '[]'),
    createdAt: Number(row.createdAt),
    updatedAt: Number(row.updatedAt),
  })) as Kid[];
}

export async function createKid(
  accountId: string,
  accountType: AccountType,
  name: string,
  countryCode: string,
  options?: { dateOfBirth?: string; avatar?: string; grade?: string }
): Promise<Kid> {
  const kid: Kid = {
    id: generateUid('kid', countryCode),
    name: name.trim(),
    countryCode: countryCode.toUpperCase(),
    dateOfBirth: options?.dateOfBirth,
    avatar: options?.avatar,
    grade: options?.grade,
    totalXP: 0,
    badges: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  await db.runAsync(
    `INSERT INTO kids (id, name, countryCode, dateOfBirth, avatar, grade, totalXP, badges, createdAt, updatedAt) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [kid.id, kid.name, kid.countryCode, kid.dateOfBirth || null, kid.avatar || null, kid.grade || null, kid.totalXP, JSON.stringify(kid.badges), kid.createdAt, kid.updatedAt]
  );
  
  await queueMutation('kid', kid.id, 'CREATE', kid);

  // Automatically link the creator to this kid
  await linkKidToSupervisor(kid.id, accountId, accountType);

  return kid;
}

export async function updateKid(accountId: string, kidId: string, updates: Partial<Kid>): Promise<Kid | null> {
  // First verify the kid belongs to this account
  const kids = await getKidsForAccount(accountId);
  const existing = kids.find(k => k.id === kidId);
  if (!existing) return null;

  const updatedKid = { ...existing, ...updates, updatedAt: Date.now() };

  await db.runAsync(
    `UPDATE kids SET name = ?, dateOfBirth = ?, avatar = ?, grade = ?, totalXP = ?, badges = ?, updatedAt = ? WHERE id = ?`,
    [updatedKid.name, updatedKid.dateOfBirth || null, updatedKid.avatar || null, updatedKid.grade || null, updatedKid.totalXP, JSON.stringify(updatedKid.badges), updatedKid.updatedAt, kidId]
  );
  
  await queueMutation('kid', kidId, 'UPDATE', updatedKid);

  return updatedKid;
}

// ─── UID Search & Linking ────────────────────────────────────────────────────

export async function searchKidByUid(uid: string, currentAccountId: string): Promise<Kid | null> {
  const row = await db.getFirstAsync<any>(`SELECT * FROM kids WHERE id = ?`, [uid]);
  if (!row) return null;
  return {
    ...row,
    totalXP: Number(row.totalXP || 0),
    badges: JSON.parse(row.badges || '[]'),
    createdAt: Number(row.createdAt),
    updatedAt: Number(row.updatedAt),
  } as Kid;
}

export async function linkKidToSupervisor(
  kidId: string,
  supervisorId: string,
  supervisorType: AccountType,
  classId?: string
): Promise<KidLink> {
  const link: KidLink = {
    kidId,
    supervisorId,
    supervisorType,
    classId,
    addedAt: Date.now(),
  };

  await db.runAsync(
    `INSERT OR IGNORE INTO kid_links (kidId, supervisorId, supervisorType, classId, addedAt) 
     VALUES (?, ?, ?, ?, ?)`,
    [link.kidId, link.supervisorId, link.supervisorType, link.classId || null, link.addedAt]
  );

  await queueMutation('kid_link', `${link.kidId}_${link.supervisorId}_${link.classId || 'null'}`, 'CREATE', link);

  return link;
}

export async function unlinkKidFromSupervisor(
  kidId: string,
  supervisorId: string,
  classId?: string
): Promise<void> {
  if (classId) {
    await db.runAsync(
      `DELETE FROM kid_links WHERE kidId = ? AND supervisorId = ? AND classId = ?`,
      [kidId, supervisorId, classId]
    );
    await queueMutation('kid_link', `${kidId}_${supervisorId}_${classId}`, 'DELETE', { kidId, supervisorId, classId });
  } else {
    await db.runAsync(
      `DELETE FROM kid_links WHERE kidId = ? AND supervisorId = ? AND classId IS NULL`,
      [kidId, supervisorId]
    );
    await queueMutation('kid_link', `${kidId}_${supervisorId}_null`, 'DELETE', { kidId, supervisorId });
  }
}

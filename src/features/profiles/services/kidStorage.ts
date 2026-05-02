import { getObject, setObject } from '@/shared/storage/asyncStorage';
import { storageKeys } from '@/shared/storage/keys';
import { Kid, KidLink, AccountType } from '@/shared/types/models';
import { generateUid } from '@/shared/utils/uid';

// ─── Kid CRUD ─────────────────────────────────────────────────────────────────

/**
 * Returns all Kids supervised by a given account (teacher, parent, school, ngo).
 * Reads from the `kids:${accountId}` array.
 */
export async function getKidsForAccount(accountId: string): Promise<Kid[]> {
  return getObject<Kid[]>(storageKeys.kids(accountId), []);
}

export async function saveKidsForAccount(accountId: string, kids: Kid[]): Promise<void> {
  await setObject(storageKeys.kids(accountId), kids);
}

/**
 * Creates a new Kid record locally and assigns it to the current account.
 * Generates a canonical UID.
 */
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
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  // Add to this account's kids list
  const kids = await getKidsForAccount(accountId);
  kids.push(kid);
  await saveKidsForAccount(accountId, kids);

  // Automatically link the creator to this kid
  await linkKidToSupervisor(kid.id, accountId, accountType);

  return kid;
}

export async function updateKid(accountId: string, kidId: string, updates: Partial<Kid>): Promise<Kid | null> {
  const kids = await getKidsForAccount(accountId);
  const index = kids.findIndex((k) => k.id === kidId);
  if (index === -1) return null;

  const updatedKid = { ...kids[index], ...updates, updatedAt: Date.now() };
  kids[index] = updatedKid;
  await saveKidsForAccount(accountId, kids);

  return updatedKid;
}

// ─── UID Search & Linking (Offline) ──────────────────────────────────────────

/**
 * Searches for a Kid by their exact UID.
 * Note: Since this is offline, it only searches through kids already known to this device.
 * In Phase 3, this will call the backend API `/api/v1/kids/search`.
 */
export async function searchKidByUid(uid: string, currentAccountId: string): Promise<Kid | null> {
  // Offline hack: just check if the current account already has them.
  // Real offline multi-account on same device would need to scan all accounts,
  // but for Phase 2 we assume mostly single-account-per-device or they are adding a net-new kid.
  const kids = await getKidsForAccount(currentAccountId);
  return kids.find((k) => k.id === uid) || null;
}

/**
 * Creates a KidLink between a Kid and a supervisor.
 */
export async function linkKidToSupervisor(
  kidId: string,
  supervisorId: string,
  supervisorType: AccountType,
  classId?: string
): Promise<KidLink> {
  const links = await getObject<KidLink[]>(storageKeys.kidLinks(kidId), []);
  
  // Check if link already exists to avoid duplicates
  const existing = links.find((l) => l.supervisorId === supervisorId && l.classId === classId);
  if (existing) {
    return existing;
  }

  const link: KidLink = {
    kidId,
    supervisorId,
    supervisorType,
    classId,
    addedAt: Date.now(),
  };

  links.push(link);
  await setObject(storageKeys.kidLinks(kidId), links);

  return link;
}

/**
 * Removes a KidLink.
 */
export async function unlinkKidFromSupervisor(
  kidId: string,
  supervisorId: string,
  classId?: string
): Promise<void> {
  const links = await getObject<KidLink[]>(storageKeys.kidLinks(kidId), []);
  const filtered = links.filter((l) => !(l.supervisorId === supervisorId && l.classId === classId));
  await setObject(storageKeys.kidLinks(kidId), filtered);
}

import { getObject, removeKey, setObject, getString, setString } from '@/shared/storage/asyncStorage';
import { storageKeys } from '@/shared/storage/keys';
import { Account, AccountType, ParentAccount } from '@/shared/types/models';
import { queueMutation } from '@/shared/services/SyncService';
import { generateUid } from '@/shared/utils/uid';

// ─── Password hashing ─────────────────────────────────────────────────────────
// Simple deterministic hash sufficient for local-only offline storage.
// When the server is introduced, passwords will be sent over HTTPS and hashed
// server-side with bcrypt. This hash is never sent to the server.
function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return `hash_${Math.abs(hash).toString(36)}`;
}

// ─── Read / write ─────────────────────────────────────────────────────────────

export async function getStoredAccount(): Promise<Account | null> {
  // Try new key first, fall back to legacy parentAccount key
  const account = await getObject<Account | null>(storageKeys.account, null);
  if (account) {
    return account;
  }

  // Migration: if old ParentAccount exists, promote it to Account
  const legacy = await getObject<ParentAccount | null>(storageKeys.parentAccount, null);
  if (legacy) {
    const migrated: Account = {
      id: legacy.id,
      type: 'parent',
      name: legacy.name,
      email: legacy.email,
      passwordHash: legacy.passwordHash,
      countryCode: 'XX', // unknown — will be updated on next edit
      createdAt: legacy.createdAt,
    };
    // Persist under new key so we don't re-migrate on every boot
    await setObject(storageKeys.account, migrated);
    return migrated;
  }

  return null;
}

/**
 * @deprecated Use `getStoredAccount` instead.
 */
export async function getStoredParentAccount(): Promise<ParentAccount | null> {
  const account = await getStoredAccount();
  if (!account) return null;
  // Coerce to legacy shape for backward compat
  return {
    id: account.id,
    email: account.email ?? '',
    name: account.name,
    passwordHash: account.passwordHash,
    createdAt: account.createdAt,
  };
}

// ─── Create ───────────────────────────────────────────────────────────────────

export async function createAccount(
  type: AccountType,
  name: string,
  password: string,
  countryCode: string,
  email?: string,
  phone?: string,
): Promise<Account> {
  const existing = await getStoredAccount();
  if (existing) {
    throw new Error('An account already exists on this device.');
  }

  const account: Account = {
    id: generateUid(type, countryCode),
    type,
    name: name.trim(),
    email: email ? email.trim().toLowerCase() : undefined,
    phone: phone ? phone.trim() : undefined,
    passwordHash: simpleHash(password),
    countryCode: countryCode.toUpperCase(),
    createdAt: Date.now(),
  };

  await setObject(storageKeys.account, account);
  await setString(storageKeys.activeParentId, account.id);
  
  await queueMutation('account', account.id, 'CREATE', account);

  return account;
}

/**
 * @deprecated Use `createAccount` instead.
 */
export async function createParentAccount(
  email: string,
  password: string,
  name: string,
): Promise<ParentAccount> {
  const account = await createAccount('parent', name, password, 'XX', email);
  return {
    id: account.id,
    email: account.email ?? email,
    name: account.name,
    passwordHash: account.passwordHash,
    createdAt: account.createdAt,
  };
}

// ─── Update ───────────────────────────────────────────────────────────────────

export async function updateAccountDetails(
  name: string,
  countryCode?: string,
  email?: string,
  phone?: string,
): Promise<Account> {
  const account = await getStoredAccount();
  if (!account) throw new Error('No account found on this device.');

  const updated: Account = {
    ...account,
    name: name.trim(),
    countryCode: countryCode ? countryCode.toUpperCase() : account.countryCode,
    email: email !== undefined ? email.trim().toLowerCase() : account.email,
    phone: phone !== undefined ? phone.trim() : account.phone,
  };

  await setObject(storageKeys.account, updated);
  return updated;
}

/**
 * @deprecated Use `updateAccountDetails` instead.
 */
export async function updateParentAccountDetails(
  name: string,
  email: string,
): Promise<ParentAccount> {
  const account = await updateAccountDetails(name, undefined, email);
  return {
    id: account.id,
    email: account.email ?? email,
    name: account.name,
    passwordHash: account.passwordHash,
    createdAt: account.createdAt,
  };
}

// ─── Password ─────────────────────────────────────────────────────────────────

export async function verifyPassword(password: string): Promise<boolean> {
  const account = await getStoredAccount();
  if (!account) return false;
  return account.passwordHash === simpleHash(password);
}

/**
 * @deprecated Use `verifyPassword` instead.
 */
export async function verifyParentPassword(password: string): Promise<boolean> {
  return verifyPassword(password);
}

export async function changePassword(
  currentPassword: string,
  nextPassword: string,
): Promise<boolean> {
  const account = await getStoredAccount();
  if (!account) return false;
  if (account.passwordHash !== simpleHash(currentPassword)) return false;

  await setObject(storageKeys.account, {
    ...account,
    passwordHash: simpleHash(nextPassword),
  });
  return true;
}

/**
 * @deprecated Use `changePassword` instead.
 */
export async function changeParentPassword(
  currentPassword: string,
  nextPassword: string,
): Promise<boolean> {
  return changePassword(currentPassword, nextPassword);
}

// ─── Session ──────────────────────────────────────────────────────────────────

export async function getActiveParentId(): Promise<string | null> {
  return getString(storageKeys.activeParentId);
}

export async function setActiveParentId(accountId: string): Promise<void> {
  await setString(storageKeys.activeParentId, accountId);
}

export async function clearActiveParentId(): Promise<void> {
  await removeKey(storageKeys.activeParentId);
}

export async function logout(): Promise<void> {
  await clearActiveParentId();
}

export async function resetAccount(): Promise<void> {
  await removeKey(storageKeys.account);
  await removeKey(storageKeys.parentAccount); // clear legacy key too
  await clearActiveParentId();
}

/**
 * @deprecated Use `resetAccount` instead.
 */
export async function resetParentAccount(): Promise<void> {
  return resetAccount();
}

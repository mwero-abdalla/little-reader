import { getObject, removeKey, setObject, getString, setString } from '@/shared/storage/asyncStorage';
import { storageKeys } from '@/shared/storage/keys';
import { ParentAccount } from '@/shared/types/models';
import { createId } from '@/shared/utils/id';

// Simple hash function for demo (NOT production-grade)
function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return `hash_${Math.abs(hash).toString(36)}`;
}

export async function getStoredParentAccount(): Promise<ParentAccount | null> {
  return getObject<ParentAccount | null>(storageKeys.parentAccount, null);
}

export async function createParentAccount(
  email: string,
  password: string,
  name: string,
): Promise<ParentAccount> {
  const existing = await getStoredParentAccount();
  if (existing) {
    throw new Error('Parent account already exists on this device.');
  }

  const account: ParentAccount = {
    id: createId('parent'),
    email: email.trim().toLowerCase(),
    name: name.trim(),
    passwordHash: simpleHash(password),
    createdAt: Date.now(),
  };

  await setObject(storageKeys.parentAccount, account);
  await setString(storageKeys.activeParentId, account.id);

  return account;
}

export async function updateParentAccountDetails(
  name: string,
  email: string,
): Promise<ParentAccount> {
  const account = await getStoredParentAccount();
  if (!account) {
    throw new Error('No parent account found on this device.');
  }

  const updatedAccount: ParentAccount = {
    ...account,
    name: name.trim(),
    email: email.trim().toLowerCase(),
  };

  await setObject(storageKeys.parentAccount, updatedAccount);
  return updatedAccount;
}

export async function changeParentPassword(
  currentPassword: string,
  nextPassword: string,
): Promise<boolean> {
  const account = await getStoredParentAccount();
  if (!account) {
    return false;
  }

  const currentHash = simpleHash(currentPassword);
  if (account.passwordHash !== currentHash) {
    return false;
  }

  const updatedAccount: ParentAccount = {
    ...account,
    passwordHash: simpleHash(nextPassword),
  };

  await setObject(storageKeys.parentAccount, updatedAccount);
  return true;
}

export async function verifyParentPassword(password: string): Promise<boolean> {
  const account = await getStoredParentAccount();
  if (!account) {
    return false;
  }

  return account.passwordHash === simpleHash(password);
}

export async function getActiveParentId(): Promise<string | null> {
  return getString(storageKeys.activeParentId);
}

export async function setActiveParentId(parentId: string) {
  await setString(storageKeys.activeParentId, parentId);
}

export async function clearActiveParentId() {
  await removeKey(storageKeys.activeParentId);
}

export async function logout() {
  await clearActiveParentId();
}

export async function resetParentAccount() {
  await removeKey(storageKeys.parentAccount);
  await clearActiveParentId();
}

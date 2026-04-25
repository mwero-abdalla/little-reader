import { getObject, getString, removeKey, setObject, setString } from '@/shared/storage/asyncStorage';
import { storageKeys } from '@/shared/storage/keys';
import { Profile } from '@/shared/types/models';

export async function getProfiles(parentId: string): Promise<Profile[]> {
  const profiles = await getObject<Profile[]>(storageKeys.parentProfiles(parentId), []);
  return profiles.filter((profile) => Boolean(profile?.id && profile?.name && profile.parentId === parentId));
}

export async function saveProfiles(parentId: string, profiles: Profile[]) {
  const scoped = profiles.filter((profile) => profile.parentId === parentId);
  await setObject(storageKeys.parentProfiles(parentId), scoped);
}

export async function getActiveProfileId(parentId: string) {
  return getString(storageKeys.activeProfileId(parentId));
}

export async function saveActiveProfileId(parentId: string, profileId: string) {
  await setString(storageKeys.activeProfileId(parentId), profileId);
}

export async function clearActiveProfileId(parentId: string) {
  await removeKey(storageKeys.activeProfileId(parentId));
}


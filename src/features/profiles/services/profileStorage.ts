import { getObject, getString, removeKey, setObject, setString } from '@/shared/storage/asyncStorage';
import { storageKeys } from '@/shared/storage/keys';
import { Profile } from '@/shared/types/models';

export async function getProfiles(): Promise<Profile[]> {
  const profiles = await getObject<Profile[]>(storageKeys.profiles, []);
  return profiles.filter((profile) => Boolean(profile?.id && profile?.name));
}

export async function saveProfiles(profiles: Profile[]) {
  await setObject(storageKeys.profiles, profiles);
}

export async function getActiveProfileId() {
  return getString(storageKeys.activeProfileId);
}

export async function saveActiveProfileId(profileId: string) {
  await setString(storageKeys.activeProfileId, profileId);
}

export async function clearActiveProfileId() {
  await removeKey(storageKeys.activeProfileId);
}

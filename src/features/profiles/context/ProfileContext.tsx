import React, { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from 'react';

import { useAuthContext } from '@/features/auth/context/AuthContext';
import { getProfileTheme } from '@/features/profiles/constants/profileOptions';
import {
  clearActiveProfileId,
  getActiveProfileId,
  getProfiles,
  saveActiveProfileId,
  saveProfiles,
} from '@/features/profiles/services/profileStorage';
import { clearExercises } from '@/features/practice/services/exerciseStorage';
import { clearProgress, resetProgress } from '@/features/progress/services/progressStorage';
import { clearStories, getStories, seedStoriesForProfile } from '@/features/stories/services/storyStorage';
import { Profile } from '@/shared/types/models';

interface ProfileContextValue {
  isHydrating: boolean;
  profiles: Profile[];
  activeProfile: Profile | null;
  activeTheme: ReturnType<typeof getProfileTheme>;
  setActiveProfile: (id: string) => Promise<void>;
  addProfile: (profile: Profile) => Promise<void>;
  updateProfile: (profile: Profile) => Promise<void>;
  deleteProfile: (id: string) => Promise<void>;
  clearActiveProfile: () => Promise<void>;
}

const ProfileContext = createContext<ProfileContextValue | undefined>(undefined);

export function ProfileProvider({ children }: PropsWithChildren) {
  const { account, isHydrating: isAuthHydrating } = useAuthContext();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [activeProfile, setActiveProfileState] = useState<Profile | null>(null);
  const [isHydrating, setIsHydrating] = useState(true);

  useEffect(() => {
    async function hydrate() {
      if (isAuthHydrating || !account) {
        setProfiles([]);
        setActiveProfileState(null);
        setIsHydrating(false);
        return;
      }

      const [storedProfiles, activeProfileId] = await Promise.all([
        getProfiles(account.id),
        getActiveProfileId(account.id),
      ]);

      setProfiles(storedProfiles);

      const matchingProfile = storedProfiles.find((profile) => profile.id === activeProfileId) ?? null;
      if (matchingProfile) {
        setActiveProfileState(matchingProfile);
      } else if (activeProfileId) {
        await clearActiveProfileId(account.id);
      }

      setIsHydrating(false);
    }

    hydrate();
  }, [account, isAuthHydrating]);

  const value = useMemo<ProfileContextValue>(
    () => ({
      isHydrating,
      profiles,
      activeProfile,
      activeTheme: getProfileTheme(activeProfile?.id),
      setActiveProfile: async (id: string) => {
        if (!account) return;
        const nextProfile = profiles.find((profile) => profile.id === id) ?? null;
        setActiveProfileState(nextProfile);
        if (nextProfile) {
          await saveActiveProfileId(account.id, id);
        } else {
          await clearActiveProfileId(account.id);
        }
      },
      addProfile: async (profile: Profile) => {
        if (!account) return;
        const profileWithParent = { ...profile, parentId: account.id };
        const nextProfiles = [...profiles, profileWithParent].sort((a, b) => a.createdAt - b.createdAt);
        setProfiles(nextProfiles);
        setActiveProfileState(profileWithParent);
        await Promise.all([
          saveProfiles(account.id, nextProfiles),
          saveActiveProfileId(account.id, profile.id),
          seedStoriesForProfile(profile.id),
          resetProgress(profile.id),
        ]);
      },
      updateProfile: async (profile: Profile) => {
        if (!account) return;
        const nextProfiles = profiles.map((item) => (item.id === profile.id ? profile : item));
        setProfiles(nextProfiles);
        if (activeProfile?.id === profile.id) {
          setActiveProfileState(profile);
        }
        await saveProfiles(account.id, nextProfiles);
      },
      deleteProfile: async (id: string) => {
        if (!account) return;
        const nextProfiles = profiles.filter((profile) => profile.id !== id);
        setProfiles(nextProfiles);

        const storyIds = (await getStories(id)).map((story) => story.id);
        await Promise.all([
          clearStories(id),
          clearExercises(id, storyIds),
          clearProgress(id),
        ]);

        if (activeProfile?.id === id) {
          setActiveProfileState(null);
          await clearActiveProfileId(account.id);
        }

        await saveProfiles(account.id, nextProfiles);
      },
      clearActiveProfile: async () => {
        if (!account) return;
        setActiveProfileState(null);
        await clearActiveProfileId(account.id);
      },
    }),
    [activeProfile, isHydrating, profiles, account],
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfileContext() {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error('useProfileContext must be used inside ProfileProvider');
  }
  return context;
}

import React, { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from 'react';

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
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [activeProfile, setActiveProfileState] = useState<Profile | null>(null);
  const [isHydrating, setIsHydrating] = useState(true);

  useEffect(() => {
    async function hydrate() {
      const [storedProfiles, activeProfileId] = await Promise.all([
        getProfiles(),
        getActiveProfileId(),
      ]);

      setProfiles(storedProfiles);

      const matchingProfile = storedProfiles.find((profile) => profile.id === activeProfileId) ?? null;
      if (matchingProfile) {
        setActiveProfileState(matchingProfile);
      } else if (activeProfileId) {
        await clearActiveProfileId();
      }

      setIsHydrating(false);
    }

    hydrate();
  }, []);

  const value = useMemo<ProfileContextValue>(
    () => ({
      isHydrating,
      profiles,
      activeProfile,
      activeTheme: getProfileTheme(activeProfile?.id),
      setActiveProfile: async (id: string) => {
        const nextProfile = profiles.find((profile) => profile.id === id) ?? null;
        setActiveProfileState(nextProfile);
        if (nextProfile) {
          await saveActiveProfileId(id);
        } else {
          await clearActiveProfileId();
        }
      },
      addProfile: async (profile: Profile) => {
        const nextProfiles = [...profiles, profile].sort((a, b) => a.createdAt - b.createdAt);
        setProfiles(nextProfiles);
        setActiveProfileState(profile);
        await Promise.all([
          saveProfiles(nextProfiles),
          saveActiveProfileId(profile.id),
          seedStoriesForProfile(profile.id),
          resetProgress(profile.id),
        ]);
      },
      updateProfile: async (profile: Profile) => {
        const nextProfiles = profiles.map((item) => (item.id === profile.id ? profile : item));
        setProfiles(nextProfiles);
        if (activeProfile?.id === profile.id) {
          setActiveProfileState(profile);
        }
        await saveProfiles(nextProfiles);
      },
      deleteProfile: async (id: string) => {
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
          await clearActiveProfileId();
        }

        await saveProfiles(nextProfiles);
      },
      clearActiveProfile: async () => {
        setActiveProfileState(null);
        await clearActiveProfileId();
      },
    }),
    [activeProfile, isHydrating, profiles],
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

import { useEffect, useState } from 'react';

import { getProgressSnapshot, ProgressSnapshot } from '@/features/progress/services/progressStorage';
import { Profile } from '@/shared/types/models';

const emptySnapshot: ProgressSnapshot = {
  progress: {
    profileId: '',
    wordsRead: 0,
    storiesCompleted: 0,
    exercisesCompleted: 0,
  },
  readingStreak: 0,
  achievements: [],
};

export function useProgress(activeProfile: Profile | null) {
  const [snapshot, setSnapshot] = useState<ProgressSnapshot>(emptySnapshot);
  const [isLoading, setIsLoading] = useState(true);

  async function refresh() {
    if (!activeProfile) {
      setSnapshot(emptySnapshot);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const nextSnapshot = await getProgressSnapshot(activeProfile.id);
    setSnapshot(nextSnapshot);
    setIsLoading(false);
  }

  useEffect(() => {
    refresh();
  }, [activeProfile]);

  return {
    ...snapshot,
    isLoading,
    refresh,
  };
}

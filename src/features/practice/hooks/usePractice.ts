import { useEffect, useState } from 'react';

import {
  generateExercisesForStory,
  getExercises,
  getExercisesForStory,
} from '@/features/practice/services/exerciseStorage';
import { Profile, Exercise, Story } from '@/shared/types/models';

export function usePractice(activeProfile: Profile | null) {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!activeProfile) {
        setExercises([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      const nextExercises = await getExercises(activeProfile.id);
      setExercises(nextExercises);
      setIsLoading(false);
    }

    load();
  }, [activeProfile]);

  async function ensureExercises(story: Story) {
    if (!activeProfile) {
      return [];
    }

    const nextExercises = await generateExercisesForStory(activeProfile.id, story);
    const refreshed = await getExercises(activeProfile.id);
    setExercises(refreshed);
    return nextExercises;
  }

  async function loadStoryExercises(storyId: string) {
    if (!activeProfile) {
      return [];
    }

    return getExercisesForStory(activeProfile.id, storyId);
  }

  return {
    exercises,
    isLoading,
    ensureExercises,
    loadStoryExercises,
  };
}

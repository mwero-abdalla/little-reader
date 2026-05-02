import { useEffect, useState } from 'react';

import {
  generateExercisesForStory,
  getExercises,
  getExercisesForStory,
  getPracticeDifficulty,
  setPracticeDifficulty,
} from '@/features/practice/services/exerciseStorage';
import { Profile, Exercise, PracticeDifficulty, Story } from '@/shared/types/models';

export function usePractice(activeProfile: Profile | null) {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [difficulty, setDifficultyState] = useState<PracticeDifficulty>('easy');

  useEffect(() => {
    async function load() {
      if (!activeProfile) {
        setExercises([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      const [nextExercises, nextDifficulty] = await Promise.all([
        getExercises(activeProfile.id),
        getPracticeDifficulty(activeProfile.id),
      ]);
      setExercises(nextExercises);
      setDifficultyState(nextDifficulty);
      setIsLoading(false);
    }

    load();
  }, [activeProfile]);

  async function ensureExercises(story: Story) {
    if (!activeProfile) {
      return [];
    }

    const nextExercises = await generateExercisesForStory(activeProfile.id, story, difficulty);
    const refreshed = await getExercises(activeProfile.id);
    setExercises(refreshed);
    return nextExercises;
  }

  async function updateDifficulty(nextDifficulty: PracticeDifficulty) {
    if (!activeProfile) {
      return;
    }

    setDifficultyState(nextDifficulty);
    await setPracticeDifficulty(activeProfile.id, nextDifficulty);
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
    difficulty,
    ensureExercises,
    loadStoryExercises,
    updateDifficulty,
  };
}

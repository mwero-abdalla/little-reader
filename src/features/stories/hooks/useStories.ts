import { useEffect, useState } from 'react';

import {
  createStory as createStoryRecord,
  getStories,
  seedStoriesForProfile,
} from '@/features/stories/services/storyStorage';
import { Profile, Story } from '@/shared/types/models';

export function useStories(activeProfile: Profile | null) {
  const [stories, setStories] = useState<Story[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  async function refresh() {
    if (!activeProfile) {
      setStories([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    await seedStoriesForProfile(activeProfile.id);
    const nextStories = await getStories(activeProfile.id);
    setStories(nextStories);
    setIsLoading(false);
  }

  useEffect(() => {
    refresh();
  }, [activeProfile]);

  async function createStory(title: string, content: string) {
    if (!activeProfile) {
      return null;
    }

    const nextStory = await createStoryRecord(activeProfile.id, title, content);
    setStories((currentStories) => [nextStory, ...currentStories]);
    return nextStory;
  }

  return {
    stories,
    isLoading,
    createStory,
    refresh,
  };
}

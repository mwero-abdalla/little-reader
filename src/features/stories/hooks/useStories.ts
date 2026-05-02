import { useEffect, useState } from 'react';

import { getStories, createStory as createStoryRecord } from '@/features/stories/services/storyStorage';
import { Profile, Story } from '@/shared/types/models';

export function useStories(activeProfile: Profile | null) {
  const [stories, setStories] = useState<Story[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!activeProfile) {
        setStories([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      const nextStories = await getStories(activeProfile.id);
      setStories(nextStories);
      setIsLoading(false);
    }

    load();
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
  };
}

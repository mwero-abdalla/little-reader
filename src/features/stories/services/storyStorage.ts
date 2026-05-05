import { getObject, removeKey, setObject } from '@/shared/storage/asyncStorage';
import { storageKeys } from '@/shared/storage/keys';
import { Story } from '@/shared/types/models';
import { createId } from '@/shared/utils/id';

const starterStories = [
  {
    title: 'Mina and the Moonlight Map',
    content:
      'Mina found a glowing map under her pillow. The map showed a trail of stars leading to the school garden. She followed the silver path and discovered a tiny library hidden inside a sunflower house.',
  },
  {
    title: 'The Drum That Spoke in Rain',
    content:
      'When the rain began, Timo tapped his old drum. Tap tap tap. The drum answered with rhythms that sounded like thunder and laughter. Soon his friends danced in puddles and made a song for the storm.',
  },
];

function createStoryRecord(profileId: string, title: string, content: string): Story {
  return {
    id: createId('story'),
    profileId,
    title: title.trim(),
    content: content.trim().split(/\s+/),
    createdAt: Date.now(),
  };
}

export async function getStories(profileId: string): Promise<Story[]> {
  const stories = await getObject<Story[]>(storageKeys.stories(profileId), []);
  return stories
    .filter((story) => story?.profileId === profileId)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveStories(profileId: string, stories: Story[]) {
  const scopedStories = stories.filter((story) => story.profileId === profileId);
  await setObject(storageKeys.stories(profileId), scopedStories);
}

export async function createStory(profileId: string, title: string, content: string) {
  const nextStory = createStoryRecord(profileId, title, content);
  const stories = await getStories(profileId);
  await saveStories(profileId, [nextStory, ...stories]);
  return nextStory;
}

export async function createStoryForProfiles(
  profileIds: string[],
  title: string,
  content: string,
) {
  const uniqueProfileIds = [...new Set(profileIds)].filter(Boolean);
  const createdStories = uniqueProfileIds.map((profileId) =>
    createStoryRecord(profileId, title, content),
  );

  await Promise.all(
    createdStories.map(async (story) => {
      const existingStories = await getStories(story.profileId);
      await saveStories(story.profileId, [story, ...existingStories]);
    }),
  );

  return createdStories;
}

export async function seedStoriesForProfile(profileId: string) {
  const existingStories = await getStories(profileId);
  if (existingStories.length > 0) {
    return existingStories;
  }

  const seededStories: Story[] = starterStories.map((story) => ({
    id: createId('story'),
    profileId,
    title: story.title,
    content: story.content.trim().split(/\s+/),
    createdAt: Date.now() - Math.floor(Math.random() * 5000),
  }));

  await saveStories(profileId, seededStories);
  return seededStories;
}

export async function clearStories(profileId: string) {
  await removeKey(storageKeys.stories(profileId));
}

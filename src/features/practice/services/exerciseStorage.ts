import { getObject, removeKey, setObject } from '@/shared/storage/asyncStorage';
import { storageKeys } from '@/shared/storage/keys';
import { Exercise, Story } from '@/shared/types/models';
import { createId } from '@/shared/utils/id';

function createWords(story: Story) {
  return story.content
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter((word) => word.length > 3);
}

function generateExercisePack(profileId: string, story: Story): Exercise[] {
  const words = createWords(story);
  const mainWord = words[0] ?? 'story';
  const helperWord = words[1] ?? 'reader';
  const titleWord = story.title.split(' ')[0] ?? 'Adventure';

  return [
    {
      id: createId('exercise'),
      profileId,
      storyId: story.id,
      type: 'fill_blank',
      question: `Complete this word from the story: ${mainWord.slice(0, -1)}_`,
      answer: mainWord,
    },
    {
      id: createId('exercise'),
      profileId,
      storyId: story.id,
      type: 'match',
      question: `Match the story title with its clue: "${titleWord}"`,
      answer: story.title,
    },
    {
      id: createId('exercise'),
      profileId,
      storyId: story.id,
      type: 'pronunciation',
      question: `Say this word out loud three times: ${helperWord}`,
      answer: helperWord,
    },
  ];
}

export async function getExercises(profileId: string): Promise<Exercise[]> {
  const exercises = await getObject<Exercise[]>(storageKeys.exercises(profileId), []);
  return exercises.filter((exercise) => exercise?.profileId === profileId);
}

export async function saveExercises(profileId: string, exercises: Exercise[]) {
  const scoped = exercises.filter((exercise) => exercise.profileId === profileId);
  await setObject(storageKeys.exercises(profileId), scoped);
}

export async function getExercisesForStory(profileId: string, storyId: string): Promise<Exercise[]> {
  const storyCache = await getObject<Exercise[] | null>(
    storageKeys.exercisesForStory(profileId, storyId),
    null,
  );

  if (storyCache?.length) {
    return storyCache.filter(
      (exercise) => exercise.profileId === profileId && exercise.storyId === storyId,
    );
  }

  const allExercises = await getExercises(profileId);
  return allExercises.filter((exercise) => exercise.storyId === storyId);
}

export async function generateExercisesForStory(profileId: string, story: Story) {
  const cachedExercises = await getExercisesForStory(profileId, story.id);
  if (cachedExercises.length > 0) {
    return cachedExercises;
  }

  const nextExercises = generateExercisePack(profileId, story);
  const existingExercises = await getExercises(profileId);
  const mergedExercises = [...existingExercises, ...nextExercises];

  await Promise.all([
    saveExercises(profileId, mergedExercises),
    setObject(storageKeys.exercisesForStory(profileId, story.id), nextExercises),
  ]);

  return nextExercises;
}

export async function clearExercises(profileId: string, storyIds: string[]) {
  const keys = [
    storageKeys.exercises(profileId),
    ...storyIds.map((storyId) => storageKeys.exercisesForStory(profileId, storyId)),
  ];

  await Promise.all(keys.map((key) => removeKey(key)));
}

import { getObject, removeKey, setObject } from '@/shared/storage/asyncStorage';
import { storageKeys } from '@/shared/storage/keys';
import { Exercise, PracticeDifficulty, Story } from '@/shared/types/models';
import { createId } from '@/shared/utils/id';

function createWords(story: Story) {
  return story.content
    .join(' ')
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter((word) => word.length > 3);
}

function generateExercisePack(
  profileId: string,
  story: Story,
  difficulty: PracticeDifficulty,
): Exercise[] {
  const words = createWords(story);
  const mainWord = words[0] ?? 'story';
  const helperWord = words[1] ?? 'reader';
  const titleWord = story.title.split(' ')[0] ?? 'Adventure';
  const hardWord = words.find((word) => word.length >= 7) ?? words[2] ?? mainWord;

  const fillBlankQuestionByDifficulty: Record<PracticeDifficulty, string> = {
    easy: `Complete this word from the story: ${mainWord.slice(0, -1)}_`,
    medium: `Fill in the missing word from the sentence context: ${mainWord.slice(0, -2)}__`,
    hard: `Spell this story word exactly: ${hardWord[0]}... (${hardWord.length} letters)`,
  };

  const matchQuestionByDifficulty: Record<PracticeDifficulty, string> = {
    easy: `Match the story title with its clue: "${titleWord}"`,
    medium: `Which full title best matches this clue word: "${titleWord}"?`,
    hard: `Type the exact story title using this prompt word: "${titleWord}"`,
  };

  const pronunciationQuestionByDifficulty: Record<PracticeDifficulty, string> = {
    easy: `Say this word out loud three times: ${helperWord}`,
    medium: `Say this word clearly five times: ${helperWord}`,
    hard: `Pronounce this longer word clearly five times: ${hardWord}`,
  };

  const pronunciationAnswerByDifficulty: Record<PracticeDifficulty, string> = {
    easy: helperWord,
    medium: helperWord,
    hard: hardWord,
  };

  return [
    {
      id: createId('exercise'),
      profileId,
      storyId: story.id,
      type: 'fill_blank',
      question: fillBlankQuestionByDifficulty[difficulty],
      answer: mainWord,
    },
    {
      id: createId('exercise'),
      profileId,
      storyId: story.id,
      type: 'match',
      question: matchQuestionByDifficulty[difficulty],
      answer: story.title,
    },
    {
      id: createId('exercise'),
      profileId,
      storyId: story.id,
      type: 'pronunciation',
      question: pronunciationQuestionByDifficulty[difficulty],
      answer: pronunciationAnswerByDifficulty[difficulty],
    },
  ];
}

export async function getPracticeDifficulty(profileId: string): Promise<PracticeDifficulty> {
  return getObject<PracticeDifficulty>(storageKeys.practiceDifficulty(profileId), 'easy');
}

export async function setPracticeDifficulty(profileId: string, difficulty: PracticeDifficulty) {
  await setObject(storageKeys.practiceDifficulty(profileId), difficulty);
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

export async function generateExercisesForStory(
  profileId: string,
  story: Story,
  difficulty: PracticeDifficulty,
) {
  const cachedExercises = await getExercisesForStory(profileId, story.id);
  if (cachedExercises.length > 0) {
    return cachedExercises;
  }

  const nextExercises = generateExercisePack(profileId, story, difficulty);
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
    storageKeys.practiceDifficulty(profileId),
    ...storyIds.map((storyId) => storageKeys.exercisesForStory(profileId, storyId)),
  ];

  await Promise.all(keys.map((key) => removeKey(key)));
}

import { getObject, removeKey, setObject } from '@/shared/storage/asyncStorage';
import { storageKeys } from '@/shared/storage/keys';
import { Progress } from '@/shared/types/models';

interface StoredProgress extends Progress {
  completedStoryIds?: string[];
  completedExerciseIds?: string[];
  readingStreak?: number;
  lastCompletedDate?: string;
  storyEvents?: Array<{ storyId: string; date: string; wordCount: number }>;
  exerciseEvents?: Array<{ exerciseId: string; date: string }>;
}

export interface ProgressSnapshot {
  progress: Progress;
  readingStreak: number;
  achievements: string[];
}

export interface WeeklyProgressSnapshot {
  storiesCompleted: number;
  exercisesCompleted: number;
  wordsRead: number;
}

function emptyStoredProgress(profileId: string): StoredProgress {
  return {
    profileId,
    wordsRead: 0,
    storiesCompleted: 0,
    exercisesCompleted: 0,
    completedStoryIds: [],
    completedExerciseIds: [],
    readingStreak: 0,
    storyEvents: [],
    exerciseEvents: [],
  };
}

function sanitize(profileId: string, data: StoredProgress | null | undefined): StoredProgress {
  const base = emptyStoredProgress(profileId);
  if (!data || data.profileId !== profileId) {
    return base;
  }

  return {
    ...base,
    ...data,
    profileId,
    completedStoryIds: Array.isArray(data.completedStoryIds) ? data.completedStoryIds : [],
    completedExerciseIds: Array.isArray(data.completedExerciseIds) ? data.completedExerciseIds : [],
    readingStreak: typeof data.readingStreak === 'number' ? data.readingStreak : 0,
    storyEvents: Array.isArray(data.storyEvents) ? data.storyEvents : [],
    exerciseEvents: Array.isArray(data.exerciseEvents) ? data.exerciseEvents : [],
  };
}

function toProgress(stored: StoredProgress): Progress {
  return {
    profileId: stored.profileId,
    wordsRead: stored.wordsRead,
    storiesCompleted: stored.storiesCompleted,
    exercisesCompleted: stored.exercisesCompleted,
    lastReadStoryId: stored.lastReadStoryId,
  };
}

function buildAchievements(progress: Progress, streak: number): string[] {
  const achievements: string[] = [];
  if (progress.storiesCompleted >= 1) {
    achievements.push('First Story Star');
  }
  if (progress.exercisesCompleted >= 3) {
    achievements.push('Practice Champ');
  }
  if (progress.wordsRead >= 200) {
    achievements.push('Word Explorer');
  }
  if (streak >= 3) {
    achievements.push('Reading Streak Hero');
  }
  return achievements;
}

function getDateStamp(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function isWithinLastDays(date: string, days: number) {
  const today = getDateStamp();
  const diff = getDayDifference(date, today);
  return diff >= 0 && diff < days;
}

function getDayDifference(a: string, b: string) {
  const aTime = new Date(a).getTime();
  const bTime = new Date(b).getTime();
  return Math.round((bTime - aTime) / (1000 * 60 * 60 * 24));
}

async function readStoredProgress(profileId: string) {
  const stored = await getObject<StoredProgress | null>(storageKeys.progress(profileId), null);
  return sanitize(profileId, stored);
}

async function writeStoredProgress(progress: StoredProgress) {
  await setObject(storageKeys.progress(progress.profileId), progress);
}

export async function getProgressSnapshot(profileId: string): Promise<ProgressSnapshot> {
  const stored = await readStoredProgress(profileId);
  const progress = toProgress(stored);
  return {
    progress,
    readingStreak: stored.readingStreak ?? 0,
    achievements: buildAchievements(progress, stored.readingStreak ?? 0),
  };
}

export async function noteLastReadStory(profileId: string, storyId: string) {
  const stored = await readStoredProgress(profileId);
  stored.lastReadStoryId = storyId;
  await writeStoredProgress(stored);
}

export async function completeStory(profileId: string, storyId: string, wordCount: number) {
  const stored = await readStoredProgress(profileId);
  const today = getDateStamp();
  if (!stored.completedStoryIds?.includes(storyId)) {
    stored.completedStoryIds = [...(stored.completedStoryIds ?? []), storyId];
    stored.storiesCompleted += 1;
    stored.wordsRead += wordCount;
  }

  stored.storyEvents = [
    ...(stored.storyEvents ?? []),
    { storyId, date: today, wordCount },
  ];

  stored.lastReadStoryId = storyId;

  if (!stored.lastCompletedDate) {
    stored.readingStreak = 1;
  } else {
    const diff = getDayDifference(stored.lastCompletedDate, today);
    if (diff === 1) {
      stored.readingStreak = (stored.readingStreak ?? 0) + 1;
    } else if (diff > 1) {
      stored.readingStreak = 1;
    }
  }

  stored.lastCompletedDate = today;
  await writeStoredProgress(stored);
}

export async function completeExercise(profileId: string, exerciseId: string) {
  const stored = await readStoredProgress(profileId);
  const today = getDateStamp();

  stored.exerciseEvents = [
    ...(stored.exerciseEvents ?? []),
    { exerciseId, date: today },
  ];

  if (!stored.completedExerciseIds?.includes(exerciseId)) {
    stored.completedExerciseIds = [...(stored.completedExerciseIds ?? []), exerciseId];
    stored.exercisesCompleted += 1;
  }

  await writeStoredProgress(stored);
}

export async function getWeeklyProgress(profileId: string): Promise<WeeklyProgressSnapshot> {
  const stored = await readStoredProgress(profileId);

  const recentStories = (stored.storyEvents ?? []).filter((event) =>
    isWithinLastDays(event.date, 7),
  );
  const recentExercises = (stored.exerciseEvents ?? []).filter((event) =>
    isWithinLastDays(event.date, 7),
  );

  return {
    storiesCompleted: recentStories.length,
    exercisesCompleted: recentExercises.length,
    wordsRead: recentStories.reduce((total, event) => total + event.wordCount, 0),
  };
}

export async function resetProgress(profileId: string) {
  await writeStoredProgress(emptyStoredProgress(profileId));
}

export async function clearProgress(profileId: string) {
  await removeKey(storageKeys.progress(profileId));
}

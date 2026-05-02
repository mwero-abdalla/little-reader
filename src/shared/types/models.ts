export interface Profile {
  id: string;
  parentId: string;
  name: string;
  avatar?: string;
  createdAt: number;
}

export interface ParentAccount {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  createdAt: number;
}

export interface Story {
  id: string;
  profileId: string;
  title: string;
  content: string;
  createdAt: number;
}

export type ExerciseType = 'fill_blank' | 'match' | 'pronunciation';

export interface Exercise {
  id: string;
  profileId: string;
  storyId: string;
  type: ExerciseType;
  question: string;
  answer: string;
}

export type PracticeDifficulty = 'easy' | 'medium' | 'hard';

export interface Progress {
  profileId: string;
  wordsRead: number;
  storiesCompleted: number;
  exercisesCompleted: number;
  lastReadStoryId?: string;
}

export interface ProfileTheme {
  id: string;
  card: string;
  accent: string;
  background: string;
  text: string;
}

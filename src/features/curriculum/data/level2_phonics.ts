import { LessonUnit } from '@/shared/types/models';

const now = Date.now();

export const level2PhonicsUnits: LessonUnit[] = [
  {
    id: 'ph-l2-c',
    level: 2,
    skill: 'reading',
    title: 'Sound /c/',
    description: 'Learn the /c/ sound as in Cat.',
    contentType: 'phonics',
    order: 1,
    createdAt: now,
    updatedAt: now,
    payload: {
      letter: 'c',
      audioPrompt: 'Find the letter that makes the sound "c" as in cat.',
      successAudio: 'Correct! "c" is for cat.',
      distractors: ['s', 'p', 't'],
      emoji: '🐱'
    }
  },
  {
    id: 'ph-l2-k',
    level: 2,
    skill: 'reading',
    title: 'Sound /k/',
    description: 'Learn the /k/ sound as in Kite.',
    contentType: 'phonics',
    order: 2,
    createdAt: now,
    updatedAt: now,
    payload: {
      letter: 'k',
      audioPrompt: 'Find the letter that makes the sound "k" as in kite.',
      successAudio: 'Correct! "k" is for kite.',
      distractors: ['c', 'h', 'n'],
      emoji: '🪁'
    }
  },
  {
    id: 'ph-l2-e',
    level: 2,
    skill: 'reading',
    title: 'Sound /e/',
    description: 'Learn the /e/ sound as in Egg.',
    contentType: 'phonics',
    order: 3,
    createdAt: now,
    updatedAt: now,
    payload: {
      letter: 'e',
      audioPrompt: 'Find the letter that makes the sound "e" as in egg.',
      successAudio: 'Correct! "e" is for egg.',
      distractors: ['i', 'o', 'a'],
      emoji: '🥚'
    }
  },
  {
    id: 'ph-l2-h',
    level: 2,
    skill: 'reading',
    title: 'Sound /h/',
    description: 'Learn the /h/ sound as in Hat.',
    contentType: 'phonics',
    order: 4,
    createdAt: now,
    updatedAt: now,
    payload: {
      letter: 'h',
      audioPrompt: 'Find the letter that makes the sound "h" as in hat.',
      successAudio: 'Correct! "h" is for hat.',
      distractors: ['n', 'b', 'k'],
      emoji: '🎩'
    }
  },
  {
    id: 'ph-l2-r',
    level: 2,
    skill: 'reading',
    title: 'Sound /r/',
    description: 'Learn the /r/ sound as in Rabbit.',
    contentType: 'phonics',
    order: 5,
    createdAt: now,
    updatedAt: now,
    payload: {
      letter: 'r',
      audioPrompt: 'Find the letter that makes the sound "r" as in rabbit.',
      successAudio: 'Correct! "r" is for rabbit.',
      distractors: ['n', 'm', 'p'],
      emoji: '🐰'
    }
  },
  {
    id: 'ph-l2-m',
    level: 2,
    skill: 'reading',
    title: 'Sound /m/',
    description: 'Learn the /m/ sound as in Monkey.',
    contentType: 'phonics',
    order: 6,
    createdAt: now,
    updatedAt: now,
    payload: {
      letter: 'm',
      audioPrompt: 'Find the letter that makes the sound "m" as in monkey.',
      successAudio: 'Correct! "m" is for monkey.',
      distractors: ['n', 'w', 'u'],
      emoji: '🐒'
    }
  }
];

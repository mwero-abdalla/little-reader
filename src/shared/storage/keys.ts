export const storageKeys = {
  profiles: 'profiles',
  activeProfileId: 'activeProfileId',
  parentPin: 'parentPin',
  stories: (profileId: string) => `stories:${profileId}`,
  exercises: (profileId: string) => `exercises:${profileId}`,
  exercisesForStory: (profileId: string, storyId: string) =>
    `exercises:${profileId}:${storyId}`,
  practiceDifficulty: (profileId: string) => `practiceDifficulty:${profileId}`,
  progress: (profileId: string) => `progress:${profileId}`,
} as const;

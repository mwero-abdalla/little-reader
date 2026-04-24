export const storageKeys = {
  profiles: 'profiles',
  activeProfileId: 'activeProfileId',
  stories: (profileId: string) => `stories:${profileId}`,
  exercises: (profileId: string) => `exercises:${profileId}`,
  exercisesForStory: (profileId: string, storyId: string) =>
    `exercises:${profileId}:${storyId}`,
  progress: (profileId: string) => `progress:${profileId}`,
} as const;

export const storageKeys = {
  parentAccount: 'parentAccount',
  activeParentId: 'activeParentId',
  parentProfiles: (parentId: string) => `profiles:${parentId}`,
  activeProfileId: (parentId: string) => `activeProfileId:${parentId}`,
  stories: (profileId: string) => `stories:${profileId}`,
  exercises: (profileId: string) => `exercises:${profileId}`,
  exercisesForStory: (profileId: string, storyId: string) =>
    `exercises:${profileId}:${storyId}`,
  practiceDifficulty: (profileId: string) => `practiceDifficulty:${profileId}`,
  progress: (profileId: string) => `progress:${profileId}`,
  parentPin: 'parentPin',
} as const;

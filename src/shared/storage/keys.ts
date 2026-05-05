export const storageKeys = {
  // ── Auth ────────────────────────────────────────────────────────────────────
  /** Generic account record (replaces parentAccount) */
  account: 'account',
  /** @deprecated Use `account` instead */
  parentAccount: 'parentAccount',
  activeParentId: 'activeParentId',

  // ── Profiles / Kids ─────────────────────────────────────────────────────────
  parentProfiles: (parentId: string) => `profiles:${parentId}`,
  activeProfileId: (parentId: string) => `activeProfileId:${parentId}`,
  /** All kids supervised by a given account */
  kids: (accountId: string) => `kids:${accountId}`,

  // ── Classes ──────────────────────────────────────────────────────────────────
  /** All classes belonging to a teacher account */
  classes: (teacherId: string) => `classes:${teacherId}`,
  /** Kid IDs enrolled in a given class */
  classKids: (classId: string) => `classKids:${classId}`,

  // ── Kid links ────────────────────────────────────────────────────────────────
  /** All supervisor links for a given kid */
  kidLinks: (kidId: string) => `kidLinks:${kidId}`,

  // ── NGO links ────────────────────────────────────────────────────────────────
  ngoLinks: (ngoId: string) => `ngoLinks:${ngoId}`,

  // ── Stories ──────────────────────────────────────────────────────────────────
  stories: (profileId: string) => `stories:${profileId}`,

  // ── Exercises ────────────────────────────────────────────────────────────────
  exercises: (profileId: string) => `exercises:${profileId}`,
  exercisesForStory: (profileId: string, storyId: string) =>
    `exercises:${profileId}:${storyId}`,
  practiceDifficulty: (profileId: string) => `practiceDifficulty:${profileId}`,

  // ── Progress ─────────────────────────────────────────────────────────────────
  progress: (profileId: string) => `progress:${profileId}`,
  /** Kid-level state per literacy skill */
  kidLevelState: (kidId: string, skill: string) => `kidLevel:${kidId}:${skill}`,

  // ── Parent gate ──────────────────────────────────────────────────────────────
  parentPin: 'parentPin',

  // ── Sync ─────────────────────────────────────────────────────────────────────
  lastSyncedAt: (accountId: string) => `lastSyncedAt:${accountId}`,
  outbox: (accountId: string) => `outbox:${accountId}`,
} as const;

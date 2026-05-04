// ─── Account types ────────────────────────────────────────────────────────────

export type AccountType = 'parent' | 'teacher' | 'school' | 'ngo';

/**
 * Replaces the old `ParentAccount`. A single generic account record covers all
 * supervisor types (parent, teacher, school, NGO).
 */
export interface Account {
  /** Canonical UID — format: `<type>-<countryCode>-<6charHash>` e.g. "teacher-KE-c71d84" */
  id: string;
  type: AccountType;
  name: string;
  email?: string;
  phone?: string;
  passwordHash: string;
  countryCode: string;
  createdAt: number;
}

/**
 * @deprecated Use `Account` instead. Kept for backward-compat during migration.
 */
export interface ParentAccount {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  createdAt: number;
}

// ─── Kids (children / students) ───────────────────────────────────────────────

/**
 * A Kid is a learner identity — not an account. Kids are linked to one or more
 * supervisor accounts (parent, teacher, school, NGO) via `KidLink`.
 *
 * Replaces the old `Profile` model. `Profile` is kept as an alias below for
 * backward-compat while the migration is in progress.
 */
export interface Kid {
  /** Canonical UID — format: `kid-<countryCode>-<6charHash>` e.g. "kid-KE-a3f9b2" */
  id: string;
  name: string;
  dateOfBirth?: string; // ISO date string "YYYY-MM-DD", used for dedup
  avatar?: string;
  grade?: string;
  countryCode: string;
  totalXP: number;
  badges: string[];
  createdAt: number;
  updatedAt: number;
}

/**
 * @deprecated Use `Kid` instead. Kept as alias for backward-compat.
 */
export interface Profile {
  id: string;
  parentId: string;
  name: string;
  avatar?: string;
  totalXP: number;
  badges: string[];
  createdAt: number;
}

// ─── Relationships ─────────────────────────────────────────────────────────────

/**
 * Links a Kid to a supervisor Account. A Kid can have many KidLinks (e.g.
 * one for their parent and one for their class teacher).
 */
export interface KidLink {
  kidId: string;
  supervisorId: string; // Account.id
  supervisorType: AccountType;
  classId?: string;     // set when linked via a Class
  addedAt: number;
}

export interface Class {
  id: string;
  name: string;         // e.g. "Grade 3B"
  teacherId: string;    // Account.id (teacher)
  schoolId?: string;    // Account.id (school), if teacher belongs to one
  grade?: string;
  academicYear?: string;
  createdAt: number;
  updatedAt: number;
}

export interface SchoolTeacherLink {
  schoolId: string;     // Account.id
  teacherId: string;    // Account.id
  role?: string;        // e.g. "class teacher", "deputy head"
  addedAt: number;
}

/**
 * NGO may manage schools, teachers, or individual kids directly.
 */
export interface NgoLink {
  ngoId: string;        // Account.id
  targetId: string;     // Account.id (school/teacher) OR Kid.id
  targetType: 'school' | 'teacher' | 'kid';
  addedAt: number;
}

// ─── Stories ──────────────────────────────────────────────────────────────────

export type StoryReadingLevel = 'beginner' | 'intermediate' | 'advanced';

export interface Story {
  id: string;
  /** The kid this copy is assigned to */
  profileId: string;
  title: string;
  content: string[];
  readingLevel?: StoryReadingLevel;
  language?: string;    // ISO 639-1 e.g. "en", "sw"
  createdAt: number;
  updatedAt?: number;
}

export interface ExerciseCompletionResult {
  attempts: number;
  usedHint: boolean;
  elapsedMs: number;
  correct: boolean;
  recordingUri?: string;
}

// ─── Curriculum / Exercises ───────────────────────────────────────────────────

export type LiteracySkill = 'listening' | 'reading' | 'writing' | 'speaking';

export type CurriculumLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type ExerciseType =
  // ── Legacy (Level 4) ──────────────────────────────────────────────────────
  | 'fill_blank'
  | 'match'
  | 'pronunciation'
  // ── Level 1 — Phonics & Sounds ────────────────────────────────────────────
  | 'phoneme_tap'
  | 'sound_match'
  | 'letter_recognition'
  // ── Level 2 — Blending & Decoding ────────────────────────────────────────
  | 'blend_build'
  | 'segment_tap'
  | 'word_family'
  // ── Level 3 — Sight Words & Fluency ──────────────────────────────────────
  | 'sight_flash'
  | 'timed_read'
  | 'sentence_build'
  // ── Level 4 — Story Reading (enhanced) ───────────────────────────────────
  | 'comprehension'
  | 'vocabulary_context'
  // ── Level 5 — Writing ────────────────────────────────────────────────────
  | 'dictation_word'
  | 'dictation_sentence'
  | 'punctuation_fix'
  | 'open_write'
  // ── Level 6 — Speaking & Conversation ────────────────────────────────────
  | 'record_phoneme'
  | 'record_sentence'
  | 'record_retell'
  | 'self_report_speak';

export type PracticeDifficulty = 'easy' | 'medium' | 'hard';

export interface Exercise {
  id: string;
  profileId: string;
  storyId: string;
  type: ExerciseType;
  question: string;
  answer: string;
  level?: CurriculumLevel;
  skill?: LiteracySkill;
}

export interface LessonUnit {
  id: string;
  level: CurriculumLevel;
  skill: LiteracySkill;
  title: string;
  description?: string;
  contentType: 'phonics' | 'sight_word' | 'story' | 'writing' | 'speaking';
  /** Level-specific content — word list, audio URL, story id, etc. */
  payload: Record<string, unknown>;
  /** Position within the level for ordering */
  order: number;
  createdAt: number;
  updatedAt: number;
}

export interface KidLevelState {
  kidId: string;
  skill: LiteracySkill;
  currentLevel: CurriculumLevel;
  /** IDs of completed LessonUnits */
  unitsCompleted: string[];
  xpEarned: number;
  lastActivityAt: number;
  updatedAt: number;
}

// ─── Progress ─────────────────────────────────────────────────────────────────

export interface Progress {
  profileId: string;
  wordsRead: number;
  storiesCompleted: number;
  exercisesCompleted: number;
  lastReadStoryId?: string;
}

// ─── Audio (Level 6 speaking exercises) ──────────────────────────────────────

export interface AudioRecording {
  id: string;
  kidId: string;
  exerciseId: string;
  localPath: string;   // absolute path on-device
  durationMs: number;
  reviewStatus: 'pending' | 'approved' | 'needs_work';
  reviewedBy?: string; // Account.id
  reviewedAt?: number;
  syncedAt?: number;
  createdAt: number;
}

// ─── Theming ──────────────────────────────────────────────────────────────────

export interface ProfileTheme {
  id: string;
  card: string;
  accent: string;
  background: string;
  text: string;
}

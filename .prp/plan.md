# little-reader — Feature Suggestions & Improvements

## App Overview

`little-reader` is a React Native / Expo children's reading app with:
- **Multi-profile** child accounts under a single parent account
- **Library** — parent-assigned stories per child
- **Practice** — auto-generated fill-blank, match, and pronunciation exercises with adaptive difficulty
- **Progress** — stats, achievements, reading streaks, weekly snapshot, and a PIN-gated parent dashboard

---

## 1. Code Quality & Architecture

### 1.1 ProgressScreen god-component
**Problem:** `ProgressScreen.tsx` is 614 lines and manages three distinct concerns — child stats view, PIN gate/authentication, and parent dashboard (with story composer). This violates single-responsibility and makes testing and reuse hard.

**Fix:** Extract into sub-components:
- `src/features/progress/components/StatGrid.tsx`
- `src/features/progress/components/AchievementCard.tsx`
- `src/features/progress/components/ParentGate.tsx`
- `src/features/progress/components/ParentDashboard.tsx`
- `src/features/progress/components/StoryComposer.tsx`

Also move the inline `ScreenButton` to `shared/components/` (it's already duplicating `PrimaryButton`'s role).

---

### 1.2 Navigation architecture — state-driven routing anti-pattern
**Problem:** `AppNavigator.tsx` and `RootFlow` use local `useState` to manage the currently selected story instead of real navigation. This means the `ReadingScreen` can't be deep-linked, and the back-stack is fake (`onBack` callback instead of `navigation.goBack()`). The `ProgressScreen` is also "accessible" from the header even though it's a tab — creating two paths to the same screen.

**Fix:** Move `selectedStory` into proper stack navigation so the reading screen is a real route:
```
MainStack:
  MainTabs (Library, Practice, Progress)
  ReadingScreen  ← proper stack screen, receives storyId via params
```

---

### 1.3 Exercise generation is too shallow
**Problem:** `generateExercisePack` always creates exactly 3 exercises from the first few words of the story. All exercises for every story are structurally identical. Questions like `"Complete this word: stor_"` give away the answer in the question itself.

**Fix:** Generate more exercises (5–8) with diverse question templates that actually reference different sentences and vocabulary from the story content.

---

### 1.4 `Story.content` stores raw text only
**Problem:** No metadata about reading level, language, or source. `wordCount` is computed inline via `.split(/\s+/)` in three different places (LibraryScreen, ReadingScreen, progressStorage). No page/paragraph structure.

**Fix:**
- Centralise `wordCount` as a utility in `src/shared/utils/text.ts`
- Add optional `Story.readingLevel?: 'beginner' | 'intermediate' | 'advanced'` to the model
- Add `Story.language?: string` for future multilingual support

---

### 1.5 Parent PIN stored as plaintext
**Problem:** `parentGateStorage.ts` likely stores the PIN in AsyncStorage without hashing. This is a security concern even for a local-only app.

**Fix:** Hash the PIN with a simple deterministic function (e.g. SHA-256 via `expo-crypto`) before storage, and compare hashes on unlock. This doesn't need a salt since PINs are short, but it prevents casual inspection of AsyncStorage dumps.

---

### 1.6 No error boundaries
**Problem:** Any unhandled exception in a feature component crashes the entire app. A child hitting a corrupted exercise would see a white screen.

**Fix:** Add an `ErrorBoundary` wrapper component in `shared/components/` and wrap the tab screens individually.

---

### 1.7 Missing TypeScript strictness
**Problem:** `tsconfig.json` may not have `"strict": true`. `useNavigation<any>()` appears in `AppNavigator.tsx`.

**Fix:**
- Enable `"strict": true` in `tsconfig.json`
- Define typed navigation param lists and replace `useNavigation<any>()` with properly typed hooks

---

## 2. Feature Improvements

### 2.1 Reading progress within a story (page tracking)
**Problem:** A story is treated as a single blob of text. There's no concept of "where the child left off". If a child starts a long story and closes the app, they restart from the beginning.

**Feature:** Track reading position per story using a scroll offset or paragraph index, saved to AsyncStorage automatically as the child scrolls. Show a "Continue reading" indicator in the Library card.

**Data model addition:**
```ts
// In StoredProgress or a new storageKeys entry
readingPositions?: Record<storyId, number>;  // paragraph index or byte offset
```

---

### 2.2 Text-to-speech "read along" mode
**Problem:** Young or struggling readers have no audio support. The app is entirely silent.

**Feature:** Add a read-aloud button on `ReadingScreen` using Expo's `expo-speech` package. Options:
- Read the full story aloud
- Word-tap mode — tap any word to hear it pronounced

This also makes the `pronunciation` exercise type far more useful (show the TTS pronunciation instead of asking the child to self-report).

---

### 2.3 Story difficulty tagging & library filtering
**Problem:** The Library shows all stories in a flat list sorted only by creation date. Parents can't organise or children can't filter by difficulty or reading time.

**Feature:**
- Add `readingLevel` to `Story` model (beginner / intermediate / advanced)
- Show a coloured difficulty chip on each story card
- Add filter chips at top of Library screen
- Show estimated reading time (`wordCount / 120` minutes)

---

### 2.4 Streak visualisation / habit calendar
**Problem:** The reading streak is stored but only shown as `"N days"` in the stat grid. There's no visual that motivates the child to maintain the habit.

**Feature:** Add a 7-day mini-calendar (row of 7 circles) to the Progress screen showing which days had reading activity. Use `storyEvents` + `exerciseEvents` dates already stored in progress.

---

### 2.5 Multiple profiles management from Parent Dashboard
**Problem:** Parents can only create a new profile via the first-run `CreateProfileScreen`. There's no way to edit, rename, or delete a child profile from within the app once set up.

**Feature:** Add a "Manage profiles" section to the Parent Dashboard that lists all child profiles with:
- Edit name / avatar
- Delete profile (with confirmation)
- "Add another child" button

The `CreateProfileScreen` already supports editing via `editingProfile` prop — it just needs to be wired up.

---

### 2.6 Story completion state in Library
**Problem:** The Library shows all stories identically — there's no visual difference between stories the child has already read and new ones.

**Feature:** Cross-reference `progress.completedStoryIds` (already tracked in `progressStorage`) with `stories` and show a ✓ badge or "Read" label on completed story cards.

---

### 2.7 Offline-first: no network needed, but no feedback when exercises are generated
**Problem:** When the child opens Practice for the first time on a story, `ensureExercises` is called silently. If it takes time (even locally), the UI freezes. The `isLoading` state from `usePractice` is computed but never used to show a spinner.

**Fix:** Show a loading indicator in `PracticeScreen` while `ensureExercises` is running. Wire up the existing `isLoading` state.

---

### 2.8 Parent Dashboard: delete/remove a story
**Problem:** Once a story is assigned to a child, there is no way to delete it. A parent who made a typo must keep the broken story forever.

**Feature:** Add a story management section in the Parent Dashboard that lists assigned stories per child with a delete option. Use the existing `clearStories` / `saveStories` functions in `storyStorage.ts`.

---

### 2.9 Achievement system expansion
**Problem:** Only 4 hardcoded achievements exist in `buildAchievements`. They're plain strings with no icon or timestamp.

**Feature:**
- Store achievements with unlock timestamps: `Array<{ id: string; unlockedAt: number }>`
- Add more milestones: 5 stories, 7-day streak, 500 words, first hard-mode exercise, etc.
- Show emoji icons and "unlocked X days ago" on the achievement card

---

### 2.10 Tab bar icons
**Problem:** The bottom tab bar has no icons — only text labels. This is a significant usability gap for children who may not read well yet.

**Fix:** Add vector icons using `@expo/vector-icons` (already included transitively via Expo). Add appropriate icons to Library (📚), Practice (🎮), and Progress (📊) tabs in `AppNavigator.tsx`.

---

## 3. UX & Polish

### 3.1 Empty library state could guide better
**Current:** "Stories appear here after a parent assigns them to this child." — shown in a generic card.
**Improve:** Replace with a friendly illustrated empty state (e.g. an empty shelf) with a clear CTA: "Ask a parent to add your first story!" that taps through to explain how.

### 3.2 `Alert.alert` for completion is jarring
**Current:** Completing a story shows a native `Alert.alert` modal ("Story completed...").
**Improve:** Replace with an in-screen celebration overlay / confetti animation using `react-native-reanimated` (already installed). This is especially important for kids.

### 3.3 Reading font size accessibility
**Current:** Reading body text is fixed at `fontSize: 18`.
**Improve:** Add a font-size toggle (Small / Medium / Large) accessible from within the Reading screen, persisted per profile.

### 3.4 Practice screen "← Home" back button uses plain text
**Current:** The back button is a plain `Text` pressable with no hit-slop, making it hard to tap on small screens.
**Improve:** Use an icon button with adequate hit area and consistent placement in the screen header.

### 3.5 Progress screen exposes parent dashboard via a header button visible to children
**Current:** A "Parent dashboard" button is visible in the top-right header to every child profile. A curious child can tap it and see the PIN gate, but this reveals that a dashboard exists.
**Improve:** Remove the header shortcut. The parent should access the dashboard via a long-press on their own profile avatar or by navigating to Progress > scrolling to the locked section. Alternatively, gate it behind the PIN before showing the section at all.

---

## 4. Testing

### 4.1 No test infrastructure
**Problem:** There are no unit or integration tests. The exercise generation logic (`generateExercisePack`), streak calculation (`completeStory`), and adaptive difficulty logic are all untested pure-ish functions that would benefit from Jest tests.

**Suggested additions:**
```
src/features/practice/services/__tests__/exerciseStorage.test.ts
src/features/progress/services/__tests__/progressStorage.test.ts
```

Dependencies to add:
```json
"jest": "^29",
"@testing-library/react-native": "^12",
"jest-expo": "^54"
```

---

## Priority Summary

| Priority | Item |
|----------|------|
| 🔴 High | 1.1 Break up ProgressScreen |
| 🔴 High | 1.2 Fix navigation (real routes for ReadingScreen) |
| 🔴 High | 1.5 Hash parent PIN |
| 🔴 High | 2.10 Tab bar icons |
| 🟡 Medium | 2.1 Reading position tracking |
| 🟡 Medium | 2.2 Text-to-speech |
| 🟡 Medium | 2.5 Manage profiles from parent dashboard |
| 🟡 Medium | 2.6 Story completion badge in Library |
| 🟡 Medium | 2.8 Delete story from parent dashboard |
| 🟡 Medium | 3.2 Celebration animation on story complete |
| 🟢 Low | 1.3 Richer exercise generation |
| 🟢 Low | 2.3 Story filtering by difficulty |
| 🟢 Low | 2.4 Habit calendar |
| 🟢 Low | 2.9 Expanded achievements |
| 🟢 Low | 3.3 Font size toggle |
| 🟢 Low | 4.1 Add test infrastructure |

---

## 5. Multi-Account-Type System

### 5.1 Background & motivation

The current app has exactly one account type: **Parent** (stored in `ParentAccount`). Everything downstream — profiles, stories, exercises, progress — hangs off a single parent record in AsyncStorage. Expanding to teachers, schools, and NGOs requires a proper account-type hierarchy and cross-entity relationships that AsyncStorage alone cannot sanely manage. This section covers the **data model design**, **identity / deduplication strategy**, and the **permission model**.

---

### 5.2 Account types & their capabilities

| Account type | Can manage |
|---|---|
| **Parent** | Their own children (1–N kids) |
| **Teacher** | Their own classes; children within those classes |
| **School** | Teachers, classes, and all enrolled students |
| **NGO** | Schools and/or teachers and/or individual kids (direct or indirect) |
| **Kid** | Themselves only (read-only profile, no admin) |

Hierarchy (ownership flows downward):

```
NGO
 └── School
      └── Teacher
           └── Class
                └── Kid ← also directly linkable from Parent
```

A Kid can have **multiple supervisors** at different levels (e.g. a parent AND a teacher, or a teacher AND an NGO), which is why deduplication of the child identity is critical.

---

### 5.3 Unique identifier strategy (deduplication)

Every human entity (Kid, Parent, Teacher) must have **one canonical identity** so the same child is not stored twice when, say, a parent and a teacher both add "Amina Otieno".

#### Proposed `uid` scheme

```
<type>-<country_code>-<short_hash>
```

Examples:
- `kid-KE-a3f9b2`
- `teacher-TZ-c71d84`
- `school-NG-004f21`

#### Deduplication keys per type

| Type | Deduplication key | Notes |
|---|---|---|
| **Kid** | `(name, dateOfBirth, parentPhone OR schoolId)` | Fuzzy match on name + DOB; exact match on at least one parent/institution identifier |
| **Parent** | `phone` or `email` | Phone preferred in low-data regions |
| **Teacher** | `(nationalId OR staffId, schoolId)` | staffId scoped to school |
| **School** | `(registrationNumber, country)` | Govt registration number |
| **NGO** | `(registrationNumber, country)` | Govt registration number |

On signup, the backend (or a local dedup check) searches for an existing record with the same key before creating a new one. If found, the new account is **linked** to the existing identity rather than duplicated.

---

### 5.4 Data model additions

#### New / modified types (`src/shared/types/models.ts`)

```ts
export type AccountType = 'parent' | 'teacher' | 'school' | 'ngo' | 'kid';

// Replaces ParentAccount — single generic account type
export interface Account {
  id: string;           // uid: e.g. "teacher-KE-c71d84"
  type: AccountType;
  email?: string;
  phone?: string;
  name: string;
  passwordHash: string;
  countryCode: string;
  createdAt: number;
}

// Kids are not "accounts" — they are identities linked to one or more supervisors
export interface Kid {
  id: string;           // uid: e.g. "kid-KE-a3f9b2"
  name: string;
  dateOfBirth?: string; // ISO date string, used for dedup
  avatar?: string;
  grade?: string;
  countryCode: string;
  createdAt: number;
}

// Replaces the old Profile (which was parentId-scoped only)
export interface KidLink {
  kidId: string;
  supervisorId: string;       // Account.id of parent / teacher / school / ngo
  supervisorType: AccountType;
  classId?: string;           // set when linked via a teacher's class
  addedAt: number;
}

export interface Class {
  id: string;
  name: string;               // e.g. "Grade 3B"
  teacherId: string;
  schoolId?: string;
  grade?: string;
  academicYear?: string;
  createdAt: number;
}

export interface SchoolTeacherLink {
  schoolId: string;
  teacherId: string;
  role?: string;              // e.g. "class teacher", "deputy"
  addedAt: number;
}

// NGO may manage schools OR teachers OR kids directly
export interface NgoLink {
  ngoId: string;
  targetId: string;           // schoolId | teacherId | kidId
  targetType: 'school' | 'teacher' | 'kid';
  addedAt: number;
}
```

---

### 5.5 Auth & navigation changes

#### AuthContext (`src/features/auth/context/AuthContext.tsx`)

- Replace `ParentAccount` type with `Account`
- Add `accountType: AccountType` to the context value
- Signup flow must collect `accountType` before creating the account
- After login, resolve the correct dashboard navigator based on `accountType`

#### AppNavigator (`src/app/AppNavigator.tsx`)

Currently routes to a single `RootFlow`. Must branch by account type after login:

```
isLoggedIn === true
  ├── accountType === 'parent'  → ParentRootFlow  (current behaviour)
  ├── accountType === 'teacher' → TeacherRootFlow
  ├── accountType === 'school'  → SchoolAdminFlow
  └── accountType === 'ngo'    → NgoAdminFlow
```

Each flow gets its own tab navigator with screens appropriate to that role.

---

### 5.6 Per-role screen map

#### Parent (current + additions)
- Library (child's stories)
- Practice (child's exercises)
- Progress / parent dashboard
- **NEW:** Manage children — link/unlink kids by UID or create new

#### Teacher
- My Classes (list of classes)
- Class detail → student list → individual kid progress
- Assign stories to a class or to an individual kid
- Practice overview per class
- **NEW:** Search kid by UID to add to class

#### School Admin
- Teachers management (search/invite teacher by UID, remove)
- Classes overview (all classes across all teachers)
- Students overview (all enrolled kids, searchable by UID)
- Aggregate progress reports across classes

#### NGO
- Dashboard: schools managed, teachers, individual kids
- Add school / teacher / kid by UID
- Aggregate progress reports across all managed entities

---

### 5.7 Search by UID — UX flow

**Flow: Teacher adds a child to a class**
1. Teacher taps "Add student"
2. Two options: **Search by UID** or **Create new**
3. Search by UID → text input → resolves name + avatar preview → confirm link
4. Create new → collects name, DOB, grade → generates new `kid-XX-xxxxxx` UID → checks for near-duplicates → creates + links

**Near-duplicate detection (local/offline):**
- When creating a new kid, compare `(name, dateOfBirth)` against all kids the account already manages
- Show a warning card: *"A child named Amina Otieno (born 2019-03-12) already exists — is this the same person?"*
- Options: **Yes, link existing** / **No, create new**

---

### 5.8 Storage layer implications

The current AsyncStorage flat-key approach will not scale to multi-institution relationships. Recommended migration path:

| Phase | Storage | Notes |
|---|---|---|
| **Now (local-only)** | AsyncStorage with structured key namespaces | Add `kids:`, `classes:`, `links:`, `ngoLinks:` namespaces |
| **Phase 2** | SQLite via `expo-sqlite` | Proper relational queries for dedup and class membership |
| **Phase 3 (cloud)** | Backend API (REST or Supabase) | Canonical UID resolution, cross-device sync, NGO aggregate reports |

Additional storage keys needed (Phase 1 additions to `src/shared/storage/keys.ts`):

```ts
account: 'account',                                       // replaces parentAccount
kids: (accountId: string) => `kids:${accountId}`,         // kids supervised by this account
classes: (teacherId: string) => `classes:${teacherId}`,
classKids: (classId: string) => `classKids:${classId}`,
kidLinks: (kidId: string) => `kidLinks:${kidId}`,         // all supervisors for a given kid
ngoLinks: (ngoId: string) => `ngoLinks:${ngoId}`,
```

---

### 5.9 Priority for this feature

| Priority | Item |
|---|---|
| 🔴 High | Replace `ParentAccount` with generic `Account` + `accountType` field |
| 🔴 High | Signup flow with account-type selection screen |
| 🔴 High | `Kid` entity with UID generation + near-dedup check on creation |
| 🔴 High | `AppNavigator` branching by account type post-login |
| 🟡 Medium | Teacher: `Class` model + class management screens |
| 🟡 Medium | Teacher: Assign stories to a class or individual kid |
| 🟡 Medium | Search kid by UID (add to class or to parent) |
| 🟡 Medium | School admin screens (teachers + classes + students) |
| 🟢 Low | NGO screens (manage schools / teachers / individual kids) |
| 🟢 Low | Aggregate progress reports for School & NGO roles |
| 🟢 Low | Migrate from AsyncStorage to SQLite for relational queries |

---

## 6. Offline-First Architecture & Backend

### 6.1 Offline-first principles

The mobile app must work **completely without internet**. This is non-negotiable — target users may be in low-connectivity rural or school environments. The backend is a **sync target**, not a runtime dependency.

Rules:
- Every read comes from local storage first (AsyncStorage → SQLite)
- Every write goes to local storage first, then queued for sync
- The app never blocks on a network request — all server calls are background operations
- If sync fails, the local state is authoritative until the next successful sync
- The app must boot, log in, read stories, and complete exercises with zero network access

---

### 6.2 Sync strategy — offline queue + delta sync

```
Mobile (local SQLite)
    ↓ write locally immediately
    ↓ append to outbox queue
    ↓ background sync when online
Backend (MongoDB via Next.js API)
    ↓ merge + resolve conflicts
    ↓ return delta of server-side changes since last sync
Mobile
    ↓ apply delta to local SQLite
```

#### Outbox queue

Every mutation (create story, complete exercise, add kid, etc.) is written to a local `outbox` table before going to the server:

```ts
interface OutboxEntry {
  id: string;
  entityType: 'story' | 'kid' | 'exercise' | 'progress' | 'class' | 'kidLink' | ...;
  operation: 'create' | 'update' | 'delete';
  payload: Record<string, unknown>;
  createdAt: number;
  syncedAt?: number;
  error?: string;        // last sync error, for retry UI
  retries: number;
}
```

A background `SyncService` flushes the outbox when connectivity is available (using `@react-native-community/netinfo`).

#### Conflict resolution (last-write-wins per field)

- Each record carries a `updatedAt` timestamp
- Server wins on conflict for shared data (stories assigned by a teacher to a class)
- Client wins on conflict for personal data (reading position, exercise scores)
- Deletions are soft-deletes (`deletedAt` timestamp) to avoid resurrection bugs

#### Sync clock — `lastSyncedAt` per account

Each device stores a `lastSyncedAt` timestamp. On sync:
1. Push outbox entries
2. Pull `GET /api/v1/sync?since=<lastSyncedAt>` → server returns only records changed since then (delta)
3. Apply delta → update `lastSyncedAt`

---

### 6.3 Local storage migration plan

| Phase | Storage | Purpose |
|---|---|---|
| **Current** | AsyncStorage (flat keys) | All existing data — keep working |
| **Phase 2** | `expo-sqlite` + migrations | Relational queries, outbox queue, sync metadata |
| **Phase 3** | `expo-sqlite` + background sync to MongoDB | Full offline-first with cloud backup |

The migration from AsyncStorage → SQLite must be **backwards-compatible**: on first launch after upgrade, read all AsyncStorage data, write to SQLite, then clear the AsyncStorage keys.

---

### 6.4 Backend — Next.js app (API + Admin Dashboard)

#### Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js (latest stable) with App Router |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS |
| Database | MongoDB via Mongoose |
| API | Versioned REST routes under `/api/v1/` |
| Auth | JWT access tokens + refresh tokens (stored in httpOnly cookies for the admin dashboard; Bearer header for the mobile app) |

> **Note:** Next.js 15 is the current stable release as of 2026. "Next.js 16" should be used if/when it is released — pin the version in `package.json` once confirmed.

---

#### Project structure

```
little-reader-server/
├── app/
│   ├── (admin)/                  # Admin dashboard UI (server components)
│   │   ├── layout.tsx
│   │   ├── dashboard/page.tsx
│   │   ├── accounts/page.tsx
│   │   ├── kids/page.tsx
│   │   ├── schools/page.tsx
│   │   ├── stories/page.tsx
│   │   └── reports/page.tsx
│   └── api/
│       └── v1/                   # All mobile-facing API routes
│           ├── auth/
│           │   ├── signup/route.ts
│           │   ├── login/route.ts
│           │   └── refresh/route.ts
│           ├── sync/route.ts     # Main delta-sync endpoint
│           ├── accounts/
│           │   └── [id]/route.ts
│           ├── kids/
│           │   ├── route.ts      # list + create
│           │   ├── [id]/route.ts
│           │   └── search/route.ts   # UID / dedup search
│           ├── classes/
│           │   ├── route.ts
│           │   └── [id]/route.ts
│           ├── stories/
│           │   ├── route.ts
│           │   └── [id]/route.ts
│           └── progress/
│               └── [kidId]/route.ts
├── lib/
│   ├── db.ts                     # Mongoose connection singleton
│   ├── auth.ts                   # JWT helpers
│   └── sync.ts                   # Delta-sync logic
├── models/                       # Mongoose schemas
│   ├── Account.ts
│   ├── Kid.ts
│   ├── KidLink.ts
│   ├── Class.ts
│   ├── Story.ts
│   ├── Exercise.ts
│   ├── Progress.ts
│   └── NgoLink.ts
├── middleware.ts                 # Auth guard for admin routes
└── next.config.ts
```

---

#### API versioning convention

All mobile-facing endpoints live under `/api/v1/`. When breaking changes are needed, `/api/v2/` is added alongside — old versions are never removed without a deprecation notice and a minimum 3-month window. Version is also echoed in every response envelope:

```json
{
  "version": "v1",
  "ok": true,
  "data": { ... },
  "ts": 1746190000000
}
```

---

#### Core Mongoose models (highlights)

```ts
// models/Account.ts
const AccountSchema = new Schema({
  uid: { type: String, unique: true, required: true },  // e.g. "teacher-KE-c71d84"
  type: { type: String, enum: ['parent','teacher','school','ngo'], required: true },
  name: String,
  email: { type: String, sparse: true },
  phone: { type: String, sparse: true },
  passwordHash: String,
  countryCode: String,
  deletedAt: Date,
}, { timestamps: true });

// models/Kid.ts
const KidSchema = new Schema({
  uid: { type: String, unique: true, required: true }, // e.g. "kid-KE-a3f9b2"
  name: String,
  dateOfBirth: String,   // ISO date, used for dedup
  grade: String,
  countryCode: String,
  avatar: String,
  deletedAt: Date,
}, { timestamps: true });

// Compound index for dedup search
KidSchema.index({ name: 1, dateOfBirth: 1, countryCode: 1 });
```

---

#### Sync endpoint (`POST /api/v1/sync`)

Request body (sent by mobile on each sync):
```json
{
  "lastSyncedAt": 1746100000000,
  "outbox": [
    { "entityType": "progress", "operation": "update", "payload": { ... } },
    { "entityType": "kidLink",  "operation": "create", "payload": { ... } }
  ]
}
```

Response:
```json
{
  "ok": true,
  "syncedAt": 1746190000000,
  "delta": {
    "stories":   [ ...changed since lastSyncedAt ],
    "kids":      [ ... ],
    "classes":   [ ... ],
    "kidLinks":  [ ... ],
    "progress":  [ ... ]
  },
  "errors": []   // per-entry errors from outbox processing
}
```

---

### 6.5 Admin Dashboard (Next.js UI)

The admin dashboard is a **server-rendered** Next.js app using the App Router, Tailwind CSS, and React Server Components wherever possible.

#### Pages

| Route | Purpose |
|---|---|
| `/dashboard` | Overview: total kids, active accounts, sync activity, stories assigned today |
| `/accounts` | List all accounts (parent/teacher/school/ngo). Filter by type. Search by UID, name, email, phone |
| `/kids` | Global kid registry. Search by UID or name. View linked supervisors, assigned stories, progress |
| `/schools` | School accounts — drill down to teachers, classes, enrolled kids |
| `/stories` | All stories in the system. Filter by target profile/class. Create/edit/delete |
| `/reports` | Aggregate progress: words read, stories completed, exercise accuracy — filterable by school / NGO / class / date range |
| `/sync-log` | Recent sync events per device/account. Error rate, last seen timestamp |

#### Auth for admin

- Admins are `Account` records with `type: 'ngo'` or a separate `isAdmin: boolean` flag
- Login via `/admin/login` — sets an httpOnly JWT cookie
- `middleware.ts` guards all `(admin)` routes
- Mobile app uses `Authorization: Bearer <token>` header — no cookies

---

### 6.6 UID generation — shared logic

The UID format `<type>-<countryCode>-<6charHash>` must be generated **both on the mobile app** (for offline-created records) and **on the server** (for server-created records). Extract into a shared algorithm:

```ts
// Shared util (duplicated in both repos, or extracted to a shared package)
function generateUid(type: AccountType | 'kid', countryCode: string): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const hash = Array.from({ length: 6 }, () =>
    chars[Math.floor(Math.random() * chars.length)]
  ).join('');
  return `${type}-${countryCode.toLowerCase()}-${hash}`;
}
```

The server **always checks for collisions** before persisting. The mobile generates a provisional UID for the outbox; the server may canonicalise it on first sync (returning the canonical UID in the delta so the mobile can update its local record).

---

### 6.7 Priority for backend & sync

| Priority | Item |
|---|---|
| 🔴 High | MongoDB connection singleton + core Mongoose models |
| 🔴 High | `POST /api/v1/auth/signup` + `login` + JWT helpers |
| 🔴 High | `POST /api/v1/sync` — outbox ingestion + delta response |
| 🔴 High | Mobile: outbox queue in SQLite + background `SyncService` |
| 🔴 High | Mobile: `expo-sqlite` migration from AsyncStorage |
| 🟡 Medium | `GET /api/v1/kids/search` — UID lookup + dedup check |
| 🟡 Medium | Admin dashboard: `/dashboard`, `/accounts`, `/kids` pages |
| 🟡 Medium | Admin dashboard: auth guard + admin login page |
| 🟡 Medium | `/api/v1/stories` CRUD routes |
| 🟡 Medium | `/api/v1/progress/[kidId]` — server-side progress record |
| 🟢 Low | Admin `/reports` page with aggregate queries |
| 🟢 Low | Admin `/sync-log` page |
| 🟢 Low | API v2 upgrade path (when breaking changes are needed) |

---

## 7. English Literacy Curriculum System

### 7.1 Vision

The app teaches **complete English literacy** — not just story reading. The curriculum is a **progressive ladder** from zero literacy (pure sounds) to fluent reading, writing, and spoken English. A child's level determines what content they see; the adaptive engine promotes or holds them based on performance.

```
Level 1 — Phonics & Sounds         (pre-reader)
Level 2 — Blending & Decoding      (early reader)
Level 3 — Sight Words & Fluency    (developing reader)
Level 4 — Story Reading             (current app — independent reader)
Level 5 — Comprehension & Writing   (advanced reader)
Level 6 — Speaking & Conversation   (fluent communicator)
```

A child can be at different levels across the four skills — **Reading**, **Writing**, **Listening**, **Speaking** — tracked independently.

---

### 7.2 Curriculum levels in detail

#### Level 1 — Phonics & Sounds (pre-reader)

The foundation. Children learn that letters represent sounds before they learn words.

**Content units:**
- **Letter-sound cards** — each letter shown with its sound, an image, and a keyword word (e.g. `A → /æ/ → Apple`)
- **Phoneme isolation** — "What sound does 🐱 **cat** start with?"
- **Minimal pairs listening** — "Tap when you hear /b/" (bat / pat / bag / pig)
- **Letter tracing hints** — guidance on stroke order (no writing input required at this level)

**Exercise types added:**
- `phoneme_tap` — audio plays, child taps the correct letter card
- `sound_match` — match the sound to its letter or picture
- `letter_recognition` — shown a letter, asked to identify it

**TTS usage:** Every phoneme and keyword is spoken aloud automatically. Children at this level cannot read instructions — all prompts must be audio-first.

---

#### Level 2 — Blending & Decoding (early reader)

Children combine phonemes into words (CVC words first: cat, dog, bin, cup).

**Content units:**
- **CVC blending** — `/k/ + /æ/ + /t/ = cat` shown as animated sound blocks snapping together
- **Onset-rime patterns** — `-at` family: bat, cat, fat, hat, mat, rat, sat
- **Decodable word lists** — short curated lists per phonics pattern (short vowels → long vowels → digraphs → blends)
- **Phoneme segmentation** — hear a word, tap out the sounds (3 taps for "cat")

**Exercise types added:**
- `blend_build` — drag sound tiles to build a word
- `segment_tap` — tap the screen once per sound heard in a spoken word
- `word_family` — given `-ig`, identify all words in the family (big, dig, fig, gig, jig, pig, rig, wig)

---

#### Level 3 — Sight Words & Reading Fluency (developing reader)

High-frequency words that don't follow phonics rules (the, said, was, were, have). Children must recognise these by sight.

**Content units:**
- **Dolch / Fry word lists** (pre-primer → primer → Grade 1 → Grade 2 → Grade 3) — 220 words total
- **Timed flashcard drills** — see a sight word, say it within 2 seconds
- **Simple sentence reading** — short decodable sentences using known sight words + phonics patterns
- **Fluency passages** — timed reading of a short paragraph; tracks words-per-minute

**Exercise types added:**
- `sight_flash` — flashcard tap (word shown, child taps "I know it" or "I don't know it")
- `timed_read` — read a passage, tap done; system calculates WPM from timer
- `sentence_build` — arrange word tiles into a correct sentence

---

#### Level 4 — Story Reading (existing — enhanced)

Current feature. Enhanced with:
- Reading level tagged to each story (`L4-beginner` / `L4-intermediate` / `L4-advanced`)
- **Inline word tap** — tap any word to hear its pronunciation via TTS
- **Comprehension questions** after reading (new `comprehension` exercise type)
- **Re-read tracking** — separate completion state for first read vs. fluent re-reads

**Exercise types added:**
- `comprehension` — multiple-choice or short-answer question about the story just read
- `vocabulary_context` — a story word shown in a sentence; child picks the correct meaning

---

#### Level 5 — Writing (advanced reader)

Children move from passive reading to active production.

**Content units:**
- **Spelling dictation** — audio plays a word, child types it (keyboard or on-screen letter tiles)
- **Sentence dictation** — audio plays a sentence, child types the full sentence
- **Sentence construction** — given a set of words, child arranges them into a correct sentence
- **Guided paragraph writing** — given a prompt (image or sentence starter), child types a short response
  - Parent/teacher reviews and approves — no auto-grading at this stage
- **Punctuation exercises** — given a sentence with missing punctuation, child adds capital, full stop, comma, etc.

**Exercise types added:**
- `dictation_word` — hear word → type word (case-insensitive, accent-tolerant)
- `dictation_sentence` — hear sentence → type sentence
- `punctuation_fix` — tap where punctuation is needed in a sentence
- `open_write` — free-text response, queued for human review

---

#### Level 6 — Speaking & Conversation (fluent communicator)

The top of the ladder. Children practice spoken English.

**Content units:**
- **Phoneme pronunciation drills** — child records themselves saying a phoneme; waveform shown as feedback (no auto-grading — teacher/parent listens)
- **Word pronunciation** — say the word shown on screen; self-report or teacher-review
- **Sentence reading aloud** — record reading a sentence; saved to outbox for teacher review
- **Conversation prompts** — simple Q&A ("What is your favourite animal? Say a sentence.")
- **Tongue twisters** — for articulation practice
- **Story retell** — after reading a story, child records a retell in their own words

**Exercise types added:**
- `record_phoneme` — microphone recording, stored locally, synced for teacher review
- `record_sentence` — record reading a sentence aloud
- `record_retell` — free-form story retell recording
- `self_report_speak` — current pronunciation exercise type (kept for offline use without mic review)

**Tech needed:** `expo-av` for audio recording; recordings stored as `.m4a` files in the outbox, synced to the server when online. Teacher listens and marks pass/fail from the admin dashboard or a teacher-facing in-app screen.

---

### 7.3 Skill × Level matrix

| Skill | L1 Phonics | L2 Blending | L3 Sight Words | L4 Reading | L5 Writing | L6 Speaking |
|---|---|---|---|---|---|---|
| **Listening** | phoneme_tap, sound_match | segment_tap | — | — | dictation_word, dictation_sentence | record_phoneme |
| **Reading** | letter_recognition | blend_build, word_family | sight_flash, sentence_build | story read, comprehension | punctuation_fix | record_sentence |
| **Writing** | — | — | — | vocabulary_context | open_write, dictation_word | — |
| **Speaking** | — | — | timed_read | — | — | record_sentence, record_retell |

---

### 7.4 Data model additions

```ts
// src/shared/types/models.ts additions

export type LiteracySkill = 'listening' | 'reading' | 'writing' | 'speaking';

export type CurriculumLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type ExerciseType =
  // existing
  | 'fill_blank'
  | 'match'
  | 'pronunciation'
  // Level 1
  | 'phoneme_tap'
  | 'sound_match'
  | 'letter_recognition'
  // Level 2
  | 'blend_build'
  | 'segment_tap'
  | 'word_family'
  // Level 3
  | 'sight_flash'
  | 'timed_read'
  | 'sentence_build'
  // Level 4
  | 'comprehension'
  | 'vocabulary_context'
  // Level 5
  | 'dictation_word'
  | 'dictation_sentence'
  | 'punctuation_fix'
  | 'open_write'
  // Level 6
  | 'record_phoneme'
  | 'record_sentence'
  | 'record_retell'
  | 'self_report_speak';

export interface LessonUnit {
  id: string;
  level: CurriculumLevel;
  skill: LiteracySkill;
  title: string;
  description?: string;
  contentType: 'phonics' | 'sight_word' | 'story' | 'writing' | 'speaking';
  payload: Record<string, unknown>; // level-specific content (word list, audio url, story id, etc.)
  order: number;                    // position within the level
  createdAt: number;
  updatedAt: number;
}

export interface KidLevelState {
  kidId: string;
  skill: LiteracySkill;
  currentLevel: CurriculumLevel;
  unitsCompleted: string[];         // LessonUnit ids
  lastActivityAt: number;
  updatedAt: number;
}

export interface AudioRecording {
  id: string;
  kidId: string;
  exerciseId: string;
  localPath: string;                // file path on device
  durationMs: number;
  reviewStatus: 'pending' | 'approved' | 'needs_work';
  reviewedBy?: string;             // Account.id of teacher/parent who reviewed
  reviewedAt?: number;
  syncedAt?: number;
  createdAt: number;
}
```

---

### 7.5 Content authoring (admin dashboard)

Parents and teachers can author simple stories (already in the app). For structured curriculum content (phonics packs, sight word lists, blending exercises), the admin dashboard provides:

| Admin page | What it manages |
|---|---|
| `/curriculum` | Browse and create `LessonUnit` records per level + skill |
| `/curriculum/phonics` | Phoneme cards — letter, sound (IPA), keyword, image, TTS audio |
| `/curriculum/sight-words` | Word list manager — import Dolch/Fry lists, add custom words |
| `/curriculum/stories` | Story library with level tagging and comprehension question builder |
| `/curriculum/recordings` | Teacher review queue — listen to `record_*` exercise submissions, mark pass/fail |

---

### 7.6 TTS & audio strategy

| Use case | Source | Notes |
|---|---|---|
| Phoneme sounds | Pre-recorded `.mp3` assets bundled in the app | TTS quality is poor for isolated phonemes; native speaker recordings preferred |
| Keyword words (Level 1–2) | `expo-speech` (TTS) | Acceptable quality for full words |
| Story read-aloud (Level 4) | `expo-speech` (TTS) | Sentence-by-sentence; highlight current sentence |
| Dictation audio (Level 5) | Pre-recorded `.mp3` OR TTS | Pre-recorded preferred for accuracy; TTS fallback offline |
| Teacher/parent review (Level 6) | `expo-av` playback | Audio synced from device outbox |

All bundled audio assets must be available **offline** (included in the app bundle or downloaded on first sync). TTS via `expo-speech` always works offline.

---

### 7.7 Adaptive level progression

Extend the existing difficulty adaptive logic to operate at the **curriculum level** (not just easy/medium/hard within a level):

- After completing all units in a level for a given skill, a **level assessment** is triggered
- Pass threshold (e.g. 80% accuracy across final 5 exercises) → promote to next level
- If a child consistently struggles (accuracy < 50% for 3 sessions), the system suggests the teacher/parent drop them back one level
- Level changes are always confirmed by a parent or teacher — the child cannot self-promote

---

### 7.8 Priority for curriculum system

| Priority | Item |
|---|---|
| 🔴 High | `ExerciseType` enum expansion + `LessonUnit` model |
| 🔴 High | `KidLevelState` tracking per skill |
| 🔴 High | Level 1 phonics screens (audio-first, TTS for all prompts) |
| 🔴 High | Level 2 blending exercises (`blend_build`, `segment_tap`) |
| 🟡 Medium | Level 3 sight word flash cards (`sight_flash`) |
| 🟡 Medium | Level 4 enhancements: inline word-tap TTS, comprehension questions |
| 🟡 Medium | `expo-av` integration for Level 6 audio recording |
| 🟡 Medium | Admin `/curriculum` authoring pages |
| 🟡 Medium | Admin `/curriculum/recordings` teacher review queue |
| 🟡 Medium | Level assessment + promotion logic |
| 🟢 Low | Level 5 writing exercises (dictation, open_write) |
| 🟢 Low | Level 6 full speaking/conversation suite |
| 🟢 Low | Pre-recorded phoneme audio assets bundled into the app |
| 🟢 Low | WPM (words-per-minute) tracking for fluency (`timed_read`) |

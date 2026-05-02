# Phase 1 — Account-Type System Foundation

## Goal
Replace the single `ParentAccount` model with a generic multi-type `Account` system,
update auth, storage keys, and navigation — keeping all existing parent functionality working.

---

## Tasks

### Models & Types
- [x] Expand `src/shared/types/models.ts` — add `AccountType`, `Account`, `Kid`, `KidLink`, `Class`, `SchoolTeacherLink`, `NgoLink`, `LessonUnit`, `KidLevelState`, `AudioRecording`, expanded `ExerciseType`
- [x] Update `src/shared/storage/keys.ts` — add new key namespaces

### Auth Layer
- [x] Update `src/features/auth/services/authStorage.ts` — rename from `parentAuthStorage.ts`, work with `Account` type
- [x] Update `src/features/auth/context/AuthContext.tsx` — use `Account`, expose `accountType`

### Signup & Login Screens
- [x] Rewrite `src/features/auth/screens/SignupScreen.tsx` — account type picker (parent/teacher/school/ngo) + form
- [x] Update `src/features/auth/screens/LoginScreen.tsx` — use `account.name` generically

### Navigation
- [x] Update `src/app/AppNavigator.tsx` — branch post-login by `accountType`; stub Teacher/School/NGO flows

### UID utility
- [x] Create `src/shared/utils/uid.ts` — `generateUid(type, countryCode)` + near-dedup helper

### Profiles context backward compat
- [x] Update `src/features/profiles/context/ProfileContext.tsx` — use `Account` instead of `ParentAccount`

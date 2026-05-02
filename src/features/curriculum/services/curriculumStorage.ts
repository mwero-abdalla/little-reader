import { getObject, setObject } from '@/shared/storage/asyncStorage';
import { storageKeys } from '@/shared/storage/keys';
import { KidLevelState, LiteracySkill, CurriculumLevel } from '@/shared/types/models';

export async function getKidLevelState(kidId: string, skill: LiteracySkill): Promise<KidLevelState> {
  const state = await getObject<KidLevelState | null>(storageKeys.kidLevelState(kidId, skill), null);
  
  if (state) {
    return state;
  }

  // Default state for a new kid
  return {
    kidId,
    skill,
    currentLevel: 1,
    unitsCompleted: [],
    lastActivityAt: Date.now(),
    updatedAt: Date.now(),
  };
}

export async function saveKidLevelState(state: KidLevelState): Promise<void> {
  const updatedState = { ...state, updatedAt: Date.now() };
  await setObject(storageKeys.kidLevelState(state.kidId, state.skill), updatedState);
}

export async function markUnitCompleted(kidId: string, skill: LiteracySkill, unitId: string): Promise<KidLevelState> {
  const state = await getKidLevelState(kidId, skill);
  
  if (!state.unitsCompleted.includes(unitId)) {
    state.unitsCompleted.push(unitId);
  }
  
  state.lastActivityAt = Date.now();
  await saveKidLevelState(state);
  return state;
}

export async function advanceLevel(kidId: string, skill: LiteracySkill): Promise<KidLevelState> {
  const state = await getKidLevelState(kidId, skill);
  if (state.currentLevel < 6) {
    state.currentLevel = (state.currentLevel + 1) as CurriculumLevel;
    state.lastActivityAt = Date.now();
    await saveKidLevelState(state);
  }
  return state;
}

import { db } from '@/shared/storage/db';
import { KidLevelState, LiteracySkill, CurriculumLevel } from '@/shared/types/models';
import { queueMutation } from '@/shared/services/SyncService';

export async function getKidLevelState(kidId: string, skill: LiteracySkill): Promise<KidLevelState> {
  const row = await db.getFirstAsync<any>(
    `SELECT * FROM kid_level_states WHERE kidId = ? AND skill = ?`,
    [kidId, skill]
  );
  
  if (row) {
    return {
      kidId: row.kidId,
      skill: row.skill as LiteracySkill,
      currentLevel: row.currentLevel as CurriculumLevel,
      unitsCompleted: JSON.parse(row.unitsCompleted),
      lastActivityAt: Number(row.lastActivityAt),
      updatedAt: Number(row.updatedAt),
    };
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
  await db.runAsync(
    `INSERT INTO kid_level_states (kidId, skill, currentLevel, unitsCompleted, lastActivityAt, updatedAt) 
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(kidId, skill) DO UPDATE SET 
       currentLevel = excluded.currentLevel,
       unitsCompleted = excluded.unitsCompleted,
       lastActivityAt = excluded.lastActivityAt,
       updatedAt = excluded.updatedAt`,
    [
      updatedState.kidId,
      updatedState.skill,
      updatedState.currentLevel,
      JSON.stringify(updatedState.unitsCompleted),
      updatedState.lastActivityAt,
      updatedState.updatedAt
    ]
  );
  
  await queueMutation('kid_level_state', `${updatedState.kidId}_${updatedState.skill}`, 'UPDATE', updatedState);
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

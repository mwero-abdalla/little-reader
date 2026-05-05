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
      xpEarned: Number(row.xpEarned || 0),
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
    xpEarned: 0,
    lastActivityAt: Date.now(),
    updatedAt: Date.now(),
  };
}

export async function saveKidLevelState(state: KidLevelState): Promise<void> {
  const updatedState = { ...state, updatedAt: Date.now() };
  await db.runAsync(
    `INSERT INTO kid_level_states (kidId, skill, currentLevel, unitsCompleted, xpEarned, lastActivityAt, updatedAt) 
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(kidId, skill) DO UPDATE SET 
       currentLevel = excluded.currentLevel,
       unitsCompleted = excluded.unitsCompleted,
       xpEarned = excluded.xpEarned,
       lastActivityAt = excluded.lastActivityAt,
       updatedAt = excluded.updatedAt`,
    [
      updatedState.kidId,
      updatedState.skill,
      updatedState.currentLevel,
      JSON.stringify(updatedState.unitsCompleted),
      updatedState.xpEarned,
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
    state.xpEarned += 50; // 50 XP per unit
    
    // Update total XP on the kid record
    const kids = await db.getAllAsync<any>(`SELECT * FROM kids WHERE id = ?`, [kidId]);
    if (kids.length > 0) {
      const currentTotal = Number(kids[0].totalXP || 0);
      const currentBadges = JSON.parse(kids[0].badges || '[]') as string[];
      
      // Level Milestone Badge Check
      if (state.unitsCompleted.length >= 6 && !currentBadges.includes(`ph-l${state.currentLevel}-master`)) {
         currentBadges.push(`ph-l${state.currentLevel}-master`);
      }

      await db.runAsync(
        `UPDATE kids SET totalXP = ?, badges = ?, updatedAt = ? WHERE id = ?`, 
        [currentTotal + 50, JSON.stringify(currentBadges), Date.now(), kidId]
      );
      // Note: We'd normally call queueMutation here but for brevity we rely on the next Kid mutation
    }
  }
  
  state.lastActivityAt = Date.now();
  await saveKidLevelState(state);
  
  // Auto-promote check
  return await checkAndPromoteLevel(kidId, skill);
}

export async function checkAndPromoteLevel(kidId: string, skill: LiteracySkill): Promise<KidLevelState> {
  const state = await getKidLevelState(kidId, skill);
  // Logic: 6 units per level (L1=6, L2=12, L3=18, etc.)
  const requiredUnits = state.currentLevel * 6;
  
  if (state.unitsCompleted.length >= requiredUnits && state.currentLevel < 6) {
    state.currentLevel = (state.currentLevel + 1) as CurriculumLevel;
    state.lastActivityAt = Date.now();
    await saveKidLevelState(state);
  }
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

import { db } from '@/shared/storage/db';
import { Class } from '@/shared/types/models';
import { createId } from '@/shared/utils/id';
import { linkKidToSupervisor, unlinkKidFromSupervisor } from '@/features/profiles/services/kidStorage';
import { queueMutation } from '@/shared/services/SyncService';

// ─── Class CRUD ───────────────────────────────────────────────────────────────

export async function getClasses(teacherId: string): Promise<Class[]> {
  const rows = await db.getAllAsync<any>(`SELECT * FROM classes WHERE teacherId = ?`, [teacherId]);
  return rows.map(row => ({
    ...row,
    createdAt: Number(row.createdAt),
    updatedAt: Number(row.updatedAt),
  })) as Class[];
}

export async function createClass(
  teacherId: string,
  name: string,
  options?: { grade?: string; academicYear?: string; schoolId?: string }
): Promise<Class> {
  const newClass: Class = {
    id: createId('class'),
    name: name.trim(),
    teacherId,
    schoolId: options?.schoolId,
    grade: options?.grade,
    academicYear: options?.academicYear,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  await db.runAsync(
    `INSERT INTO classes (id, teacherId, schoolId, name, grade, academicYear, createdAt, updatedAt) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [newClass.id, newClass.teacherId, newClass.schoolId || null, newClass.name, newClass.grade || null, newClass.academicYear || null, newClass.createdAt, newClass.updatedAt]
  );
  
  await queueMutation('class', newClass.id, 'CREATE', newClass);

  return newClass;
}

export async function updateClass(
  teacherId: string,
  classId: string,
  updates: Partial<Class>
): Promise<Class | null> {
  const classes = await getClasses(teacherId);
  const existing = classes.find(c => c.id === classId);
  if (!existing) return null;

  const updatedClass = { ...existing, ...updates, updatedAt: Date.now() };

  await db.runAsync(
    `UPDATE classes SET name = ?, grade = ?, academicYear = ?, updatedAt = ? WHERE id = ?`,
    [updatedClass.name, updatedClass.grade || null, updatedClass.academicYear || null, updatedClass.updatedAt, classId]
  );

  await queueMutation('class', classId, 'UPDATE', updatedClass);

  return updatedClass;
}

export async function deleteClass(teacherId: string, classId: string): Promise<void> {
  // Cascading deletes are enabled in SQLite schema, so class_kids and kid_links (if ON DELETE CASCADE is properly set)
  // For kid_links, it only cascades if the class is deleted... wait, kid_links FK is not explicitly cascading on classId
  // It's safer to delete manually here just in case, or let SQLite handle it.
  
  // Clean up kid links for this class
  await db.runAsync(`DELETE FROM kid_links WHERE classId = ? AND supervisorId = ?`, [classId, teacherId]);
  
  // Delete the class (class_kids will cascade)
  await db.runAsync(`DELETE FROM classes WHERE id = ? AND teacherId = ?`, [classId, teacherId]);
  
  await queueMutation('class', classId, 'DELETE', { id: classId, teacherId });
}

// ─── Class Enrolments (classKids) ─────────────────────────────────────────────

export async function getClassKidIds(classId: string): Promise<string[]> {
  const rows = await db.getAllAsync<{ kidId: string }>(`SELECT kidId FROM class_kids WHERE classId = ?`, [classId]);
  return rows.map(r => r.kidId);
}

export async function enrolKidInClass(classId: string, kidId: string, teacherId: string): Promise<void> {
  await db.runAsync(`INSERT OR IGNORE INTO class_kids (classId, kidId) VALUES (?, ?)`, [classId, kidId]);
  await queueMutation('class_kid', `${classId}_${kidId}`, 'CREATE', { classId, kidId });
  await linkKidToSupervisor(kidId, teacherId, 'teacher', classId);
}

export async function removeKidFromClass(classId: string, kidId: string, teacherId: string): Promise<void> {
  await db.runAsync(`DELETE FROM class_kids WHERE classId = ? AND kidId = ?`, [classId, kidId]);
  await queueMutation('class_kid', `${classId}_${kidId}`, 'DELETE', { classId, kidId });
  await unlinkKidFromSupervisor(kidId, teacherId, classId);
}

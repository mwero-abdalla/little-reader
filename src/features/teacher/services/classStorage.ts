import { getObject, setObject } from '@/shared/storage/asyncStorage';
import { storageKeys } from '@/shared/storage/keys';
import { Class } from '@/shared/types/models';
import { createId } from '@/shared/utils/id';
import { linkKidToSupervisor, unlinkKidFromSupervisor } from '@/features/profiles/services/kidStorage';

// ─── Class CRUD ───────────────────────────────────────────────────────────────

export async function getClasses(teacherId: string): Promise<Class[]> {
  return getObject<Class[]>(storageKeys.classes(teacherId), []);
}

export async function saveClasses(teacherId: string, classes: Class[]): Promise<void> {
  await setObject(storageKeys.classes(teacherId), classes);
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

  const classes = await getClasses(teacherId);
  classes.push(newClass);
  await saveClasses(teacherId, classes);

  return newClass;
}

export async function updateClass(
  teacherId: string,
  classId: string,
  updates: Partial<Class>
): Promise<Class | null> {
  const classes = await getClasses(teacherId);
  const index = classes.findIndex((c) => c.id === classId);
  if (index === -1) return null;

  const updatedClass = { ...classes[index], ...updates, updatedAt: Date.now() };
  classes[index] = updatedClass;
  await saveClasses(teacherId, classes);

  return updatedClass;
}

export async function deleteClass(teacherId: string, classId: string): Promise<void> {
  const classes = await getClasses(teacherId);
  const filtered = classes.filter((c) => c.id !== classId);
  await saveClasses(teacherId, filtered);

  // Note: Enrolled kids should ideally be unlinked here, but for Phase 2 
  // offline we'll keep it simple.
}

// ─── Class Enrolments (classKids) ─────────────────────────────────────────────

export async function getClassKidIds(classId: string): Promise<string[]> {
  return getObject<string[]>(storageKeys.classKids(classId), []);
}

export async function enrolKidInClass(classId: string, kidId: string, teacherId: string): Promise<void> {
  const kidIds = await getClassKidIds(classId);
  if (!kidIds.includes(kidId)) {
    kidIds.push(kidId);
    await setObject(storageKeys.classKids(classId), kidIds);
  }

  // Ensure the kid is linked to the teacher via this class
  await linkKidToSupervisor(kidId, teacherId, 'teacher', classId);
}

export async function removeKidFromClass(classId: string, kidId: string, teacherId: string): Promise<void> {
  const kidIds = await getClassKidIds(classId);
  const filtered = kidIds.filter((id) => id !== kidId);
  await setObject(storageKeys.classKids(classId), filtered);

  // Unlink the teacher-class relationship for this kid
  await unlinkKidFromSupervisor(kidId, teacherId, classId);
}

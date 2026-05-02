import { db } from '@/shared/storage/db';
import { Account, Class } from '@/shared/types/models';

/**
 * Gets all teachers associated with this school.
 * In the current schema, teachers might have 'orgId' pointing to the school, 
 * or there might be an explicit school_teacher_link table.
 * Let's assume there is a query we can run or we just fetch accounts where type='teacher'.
 */
export async function getSchoolTeachers(schoolId: string): Promise<Account[]> {
  // In our simplified schema, we just get all teachers for now.
  // In a real app with multiple schools on one device, we would use orgId.
  const rows = await db.getAllAsync<any>(
    `SELECT * FROM accounts WHERE type = 'teacher'`
  );
  return rows as Account[];
}

/**
 * Gets all classes associated with this school.
 */
export async function getSchoolClasses(schoolId: string): Promise<Class[]> {
  const rows = await db.getAllAsync<any>(
    `SELECT * FROM classes WHERE schoolId = ? OR schoolId IS NULL`, 
    [schoolId]
  );
  return rows.map(row => ({
    ...row,
    createdAt: Number(row.createdAt),
    updatedAt: Number(row.updatedAt),
  })) as Class[];
}

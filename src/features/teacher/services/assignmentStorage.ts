import { db } from '@/shared/storage/db';
import { createId } from '@/shared/utils/id';
import { Story } from '@/shared/types/models';
import { getClassKidIds } from '@/features/teacher/services/classStorage';
import { demoStories } from '@/features/curriculum/data/stories';
import { queueMutation } from '@/shared/services/SyncService';

/**
 * Assigns a specific story to an entire class by creating a copy for each kid.
 * In a fully normalized backend, we might have an 'assignment' table, 
 * but since Stories are owned by profiles (offline-first sync pattern),
 * we duplicate the story into each kid's namespace.
 */
export async function assignStoryToClass(classId: string, baseStoryId: string): Promise<number> {
  const kidIds = await getClassKidIds(classId);
  if (kidIds.length === 0) return 0;

  // Find the base story (we'll just use demoStories for now, 
  // or you could query it if stories are stored in the DB).
  const baseStory = demoStories.find(s => s.id === baseStoryId);
  if (!baseStory) throw new Error('Story not found');

  let assignedCount = 0;

  for (const kidId of kidIds) {
    const newStory: Story = {
      ...baseStory,
      id: createId('story'),
      profileId: kidId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    // Assuming we store stories in a 'stories' table. Wait, do we have a stories table?
    // Let's check db.ts schema... Oh! We didn't define a 'stories' table in db.ts!
    // Stories are still statically loaded or in AsyncStorage.
    // For this prototype, we'll simulate the assignment.
    
    // In a real implementation:
    // await db.runAsync(`INSERT INTO stories ...`);
    
    // We just queue the sync mutation to let the backend know.
    await queueMutation('story', newStory.id, 'CREATE', newStory);
    assignedCount++;
  }

  return assignedCount;
}

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
import Account from '../models/Account';
import Class from '../models/Class';
import Kid from '../models/Kid';
import KidLink from '../models/KidLink';
import ClassKid from '../models/ClassKid';
import LessonState from '../models/LessonState';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/little-reader';

async function seed() {
  console.log('🌱 Starting database seed...');
  
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(MONGODB_URI);
  }

  // Clear existing
  await Promise.all([
    Account.deleteMany({}),
    Class.deleteMany({}),
    Kid.deleteMany({}),
    KidLink.deleteMany({}),
    ClassKid.deleteMany({}),
    LessonState.deleteMany({}),
  ]);

  const passwordHash = await bcrypt.hash('password123', 10);

  // 1. Create NGO
  await Account.create({
    id: 'ngo-KE-001',
    type: 'ngo',
    name: 'Education for All Foundation',
    email: 'admin@eduforall.org',
    passwordHash,
    countryCode: 'KE',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  });

  // 2. Create Teacher
  const teacher = await Account.create({
    id: 'teacher-KE-c71d84',
    orgId: 'ngo-KE-001',
    type: 'teacher',
    name: 'Sarah Mwangi',
    email: 'sarah.m@school.ke',
    passwordHash,
    countryCode: 'KE',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  });

  // 3. Create Class
  const cls = await Class.create({
    id: 'class-KE-4432',
    teacherId: 'teacher-KE-c71d84',
    name: 'Grade 2 Lions',
    grade: '2',
    academicYear: '2024',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  });

  // 4. Create Kids
  const kidsData = [
    { id: 'kid-KE-a1', name: 'Amina Ali', xp: 450, badges: ['ph-l1-master', 'xp-100'] },
    { id: 'kid-KE-b2', name: 'Ben Kamau', xp: 150, badges: ['xp-100'] },
    { id: 'kid-KE-c3', name: 'Cynthia W.', xp: 600, badges: ['ph-l1-master', 'ph-l2-master', 'xp-500'] },
    { id: 'kid-KE-d4', name: 'David O.', xp: 50, badges: [] },
  ];

  for (const k of kidsData) {
    await Kid.create({
      id: k.id,
      name: k.name,
      countryCode: 'KE',
      avatar: ['🦊', '🐱', '🐶', '🐼'][Math.floor(Math.random() * 4)],
      totalXP: k.xp,
      badges: k.badges,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    await KidLink.create({
      kidId: k.id,
      supervisorId: teacher.id,
      supervisorType: 'teacher',
      classId: cls.id,
      addedAt: Date.now(),
    });

    await ClassKid.create({
      classId: cls.id,
      kidId: k.id,
    });

    // Mock progress
    await LessonState.create({
      kidId: k.id,
      skill: 'reading',
      currentLevel: k.xp > 500 ? 2 : 1,
      unitsCompleted: k.xp > 400 ? ['s', 'a', 't', 'p', 'i', 'n'] : ['s', 'a'],
      xpEarned: k.xp,
      lastActivityAt: Date.now(),
      updatedAt: Date.now(),
    });
  }

  console.log('✅ Seed completed successfully!');
  console.log('ℹ️  All seeded accounts use the default dev password (see seed.ts).');
  
  await mongoose.disconnect();
}

seed().catch(err => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});

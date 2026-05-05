import React from 'react';
import { connectToDatabase } from '@/lib/db';
import Class from '@/models/Class';
import Kid from '@/models/Kid';
import ClassKid from '@/models/ClassKid';
import LessonState from '@/models/LessonState';
import ProgressChart from '@/components/ProgressChart';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

async function getClassData(classId: string) {
  await connectToDatabase();
  
  const cls = await Class.findOne({ id: classId });
  if (!cls) return null;

  // Get enrollments
  const enrollments = await ClassKid.find({ classId });
  const studentIds = enrollments.map(e => e.kidId);

  // Get student details
  const students = await Kid.find({ id: { $in: studentIds } });

  // Get progress states
  const progressStates = await LessonState.find({ kidId: { $in: studentIds }, skill: 'reading' });

  // Map progress to students
  const studentsWithProgress = students.map(student => {
    const progress = progressStates.find(ps => ps.kidId === student.id);
    const unitsCompletedCount = progress ? progress.unitsCompleted.length : 0;
    // Total units in SATPIN is 6
    const percentage = Math.round((unitsCompletedCount / 6) * 100);
    
    return {
      ...JSON.parse(JSON.stringify(student)),
      percentage,
      unitsCompletedCount,
      xp: student.totalXP || 0,
      badges: student.badges || []
    };
  });

  // Sort for leaderboard
  const leaderboard = [...studentsWithProgress].sort((a, b) => b.xp - a.xp).slice(0, 3);

  // Calculate mastery trend (Mocked for demo based on actual counts)
  const trend = [
    { date: 'Mon', count: Math.floor(students.length * 0.2) },
    { date: 'Tue', count: Math.floor(students.length * 0.3) },
    { date: 'Wed', count: Math.floor(students.length * 0.5) },
    { date: 'Thu', count: Math.floor(students.length * 0.4) },
    { date: 'Fri', count: Math.floor(students.length * 0.7) },
    { date: 'Sat', count: Math.floor(students.length * 0.8) },
    { date: 'Sun', count: Math.floor(students.length * 0.9) },
  ];

  return {
    class: JSON.parse(JSON.stringify(cls)),
    students: studentsWithProgress,
    leaderboard,
    trend
  };
}

export default async function ClassDetailPage({ params }: { params: { id: string } }) {
  const data = await getClassData(params.id);
  if (!data) notFound();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <nav className="flex items-center text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
            <a href="/dashboard" className="hover:text-indigo-600 transition-colors">Dashboard</a>
            <span className="mx-2">/</span>
            <span className="text-slate-600">Class Details</span>
          </nav>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">{data.class.name}</h2>
          <p className="text-slate-500 font-medium">
            {data.students.length} Students enrolled • Grade {data.class.grade || 'N/A'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl font-bold text-sm text-slate-600 hover:bg-slate-50 transition-colors">
            Edit Class
          </button>
          <button className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-colors">
            + Add Student
          </button>
        </div>
      </div>
      
      {/* Analytics Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <ProgressChart data={data.trend} />
        </div>
        <div className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-col justify-between shadow-sm">
          <div>
            <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Class Proficiency</h4>
            <div className="flex items-end gap-2">
              <span className="text-5xl font-black text-indigo-600 tracking-tighter">72%</span>
              <span className="text-sm font-bold text-slate-400 mb-2 uppercase">Mastery</span>
            </div>
          </div>
          <div className="space-y-4 mt-6">
             <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-500 uppercase">Phonics L1</span>
                <span className="text-xs font-black text-emerald-600 uppercase">94%</span>
             </div>
             <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 w-[94%]"></div>
             </div>
             <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-500 uppercase">Blending L2</span>
                <span className="text-xs font-black text-amber-500 uppercase">28%</span>
             </div>
             <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 w-[28%]"></div>
             </div>
          </div>
        </div>
      </div>

      {/* Student List */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h3 className="text-xl font-black text-slate-900">Student Progress</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Student</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Phonics (SATPIN)</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-center">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.students.map((student: { id: string; name: string; avatar?: string; badges: string[]; unitsCompletedCount: number; percentage: number; xp: number }) => (
                <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="w-10 h-10 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-lg shadow-sm">
                        {student.avatar || '👶'}
                      </div>
                      <div className="ml-4">
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-slate-900">{student.name}</p>
                          <div className="flex gap-1">
                             {student.badges.map((b: string) => (
                               <span key={b} title={b} className="text-xs">🏆</span>
                             ))}
                          </div>
                        </div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">
                          UID: {student.id} • {student.xp} XP
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="max-w-xs">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">
                          {student.unitsCompletedCount} / 6 Units
                        </span>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          {student.percentage}%
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200/50">
                        <div 
                          className="h-full bg-indigo-500 rounded-full transition-all duration-1000"
                          style={{ width: `${student.percentage}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    {student.percentage === 100 ? (
                      <span className="inline-flex items-center px-2 py-1 bg-green-50 text-green-600 text-[10px] font-black uppercase tracking-widest rounded-md border border-green-100">
                        Mastered
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-1 bg-amber-50 text-amber-600 text-[10px] font-black uppercase tracking-widest rounded-md border border-amber-100">
                        In Progress
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-slate-400 hover:text-indigo-600 transition-colors p-2">
                      📊
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.students.length === 0 && (
            <div className="p-12 text-center">
              <p className="text-slate-400 font-bold">No students enrolled in this class.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

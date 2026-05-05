import React from 'react';
export const dynamic = 'force-dynamic';
import { connectToDatabase } from '@/lib/db';
import Class from '@/models/Class';
import Kid from '@/models/Kid';
import LessonState from '@/models/LessonState';

async function getStats() {
  await connectToDatabase();
  
  const totalClasses = await Class.countDocuments();
  const totalStudents = await Kid.countDocuments();
  
  // Example query: Find students who have completed phonics units
  const progressData = await LessonState.find({ skill: 'reading' });
  const totalUnitsCompleted = progressData.reduce((acc, curr) => acc + curr.unitsCompleted.length, 0);
  
  const classes = await Class.find().sort({ createdAt: -1 });

  return {
    totalClasses,
    totalStudents,
    totalUnitsCompleted,
    classes: JSON.parse(JSON.stringify(classes))
  };
}

export default async function DashboardPage() {
  const stats = await getStats();

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Overview</h2>
        <p className="text-slate-500 font-medium">Monitoring literacy progress across your synchronized devices.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-2xl mb-4">🏫</div>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Total Classes</p>
          <h3 className="text-4xl font-black text-slate-900 mt-1">{stats.totalClasses}</h3>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-2xl mb-4">👶</div>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Total Students</p>
          <h3 className="text-4xl font-black text-slate-900 mt-1">{stats.totalStudents}</h3>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-2xl mb-4">🎯</div>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Units Mastered</p>
          <h3 className="text-4xl font-black text-slate-900 mt-1">{stats.totalUnitsCompleted}</h3>
        </div>
      </div>

      {/* Classes Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-black text-slate-900">Your Classes</h3>
          <button className="text-sm font-bold text-indigo-600 hover:text-indigo-700 transition-colors">View all classes →</button>
        </div>
        
        {stats.classes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stats.classes.map((cls: { id: string; name: string; grade?: string; academicYear?: string }) => (
              <div key={cls.id} className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden group hover:border-indigo-300 transition-all">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-xl">📖</div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500 bg-indigo-50 px-2 py-1 rounded-md border border-indigo-100">
                      {cls.grade || 'General'}
                    </span>
                  </div>
                  <h4 className="text-lg font-black text-slate-900 group-hover:text-indigo-600 transition-colors">{cls.name}</h4>
                  <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-tight">Academic Year: {cls.academicYear || 'Not set'}</p>
                </div>
                <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500">Synced Offline</span>
                  <a href={`/dashboard/classes/${cls.id}`} className="text-xs font-black text-indigo-600 uppercase tracking-widest">Open Details</a>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-slate-100 rounded-3xl p-12 text-center border-2 border-dashed border-slate-200">
            <p className="text-slate-400 font-bold">No classes synced yet.</p>
            <p className="text-xs text-slate-400 mt-1">Data will appear here automatically once the mobile app syncs.</p>
          </div>
        )}
      </div>
    </div>
  );
}

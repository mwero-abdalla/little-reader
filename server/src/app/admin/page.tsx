import React from 'react';
import { connectToDatabase } from '@/lib/db';
import Account from '@/models/Account';
import Class from '@/models/Class';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

import KidLink from '@/models/KidLink';
import LessonState from '@/models/LessonState';

async function getAdminStats(orgId: string) {
  await connectToDatabase();
  
  // Find all teachers belonging to this organization
  const teachers = await Account.find({ orgId, type: 'teacher' });
  const teacherIds = teachers.map(t => t.id);

  // Get all unique student IDs linked to these teachers
  const links = await KidLink.find({ supervisorId: { $in: teacherIds } });
  const studentIds = Array.from(new Set(links.map(l => l.kidId)));

  // Global Mastery: Count kids who finished Level 1 (6 units)
  const masteryStates = await LessonState.find({ 
    kidId: { $in: studentIds }, 
    skill: 'reading',
    currentLevel: 1,
    'unitsCompleted.5': { $exists: true } // Check if index 5 exists
  });

  const stats = {
    totalTeachers: teachers.length,
    totalClasses: await Class.countDocuments({ teacherId: { $in: teacherIds } }),
    totalStudents: studentIds.length,
    masteryRate: studentIds.length > 0 
      ? Math.round((masteryStates.length / studentIds.length) * 100) 
      : 0,
    teachers: JSON.parse(JSON.stringify(teachers))
  };

  return stats;
}

export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect('/login');
  
  const user = session.user as any;
  const stats = await getAdminStats(user.id);

  return (
    <div className="space-y-8 p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Institutional Oversight</h1>
          <p className="text-slate-500 font-medium uppercase tracking-widest text-xs mt-2">Organization: {user.name}</p>
        </div>
        <div className="bg-indigo-600 text-white px-4 py-2 rounded-xl font-bold text-sm">
          NGO Admin Access
        </div>
      </div>

      {/* Institutional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Students</p>
          <h3 className="text-3xl font-black text-slate-900 mt-1">{stats.totalStudents}</h3>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Teachers</p>
          <h3 className="text-3xl font-black text-slate-900 mt-1">{stats.totalTeachers}</h3>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Mastery Rate</p>
          <h3 className="text-3xl font-black text-indigo-600 mt-1">{stats.masteryRate}%</h3>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Growth Index</p>
          <h3 className="text-3xl font-black text-emerald-600 mt-1">+14%</h3>
        </div>
      </div>

      {/* Activity Feed Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Teacher List */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-xl font-black text-slate-900">Affiliated Educators</h3>
            <button className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Download Report</button>
          </div>
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Name</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Location</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stats.teachers.map((teacher: { id: string; name: string; email: string; countryCode: string }) => (
                <tr key={teacher.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-900">{teacher.name}</p>
                    <p className="text-xs text-slate-500">{teacher.email}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 font-medium">{teacher.countryCode}</td>
                  <td className="px-6 py-4">
                    <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 mr-2"></span>
                    <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Active</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Sync Feed */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-100">
            <h3 className="text-xl font-black text-slate-900">Recent Syncs</h3>
          </div>
          <div className="flex-1 p-6 space-y-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-sm flex-shrink-0">
                  🔄
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {stats.teachers[0]?.name || 'Teacher'} synced class data
                  </p>
                  <p className="text-xs text-slate-500">2 minutes ago • Device: Mobile-XR</p>
                </div>
              </div>
            ))}
          </div>
          <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
             <button className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-indigo-600 transition-colors">View All Logs</button>
          </div>
        </div>
      </div>
    </div>
  );
}


import React from 'react';
import { connectToDatabase } from '@/lib/db';
import Account from '@/models/Account';
import Class from '@/models/Class';
import Kid from '@/models/Kid';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

async function getAdminStats(orgId: string) {
  await connectToDatabase();
  
  // Find all accounts belonging to this organization
  const teachers = await Account.find({ orgId, type: 'teacher' });
  const teacherIds = teachers.map(t => t.id);

  // Stats
  const totalTeachers = teachers.length;
  const totalClasses = await Class.countDocuments({ teacherId: { $in: teacherIds } });
  const totalStudents = await Kid.countDocuments({ 
    id: { 
      $in: await getStudentIdsInOrg(teacherIds) 
    } 
  });

  return {
    totalTeachers,
    totalClasses,
    totalStudents,
    teachers: JSON.parse(JSON.stringify(teachers))
  };
}

async function getStudentIdsInOrg(teacherIds: string[]) {
  // Simplification for the demo: Fetching student IDs via classes
  // In a real app, we'd query the KidLink or ClassKid models
  const classes = await Class.find({ teacherId: { $in: teacherIds } });
  const classIds = classes.map(c => c.id);
  // This is a placeholder for a complex join/aggregation
  return []; 
}

export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect('/login');
  
  const stats = await getAdminStats(session.user.id);

  return (
    <div className="space-y-8 p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Institutional Oversight</h1>
          <p className="text-slate-500 font-medium uppercase tracking-widest text-xs mt-2">Organization: {session.user.name}</p>
        </div>
        <div className="bg-indigo-600 text-white px-4 py-2 rounded-xl font-bold text-sm">
          NGO Admin Access
        </div>
      </div>

      {/* Institutional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Active Schools</p>
          <h3 className="text-3xl font-black text-slate-900 mt-1">12</h3>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Teachers</p>
          <h3 className="text-3xl font-black text-slate-900 mt-1">{stats.totalTeachers}</h3>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Classes</p>
          <h3 className="text-3xl font-black text-slate-900 mt-1">{stats.totalClasses}</h3>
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
              {stats.teachers.map((teacher: any) => (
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


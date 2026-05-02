import React from 'react';
import { connectToDatabase } from '@/lib/db';
import Class from '@/models/Class';
import Kid from '@/models/Kid';
import ClassKid from '@/models/ClassKid';
import LessonState from '@/models/LessonState';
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
      unitsCompletedCount
    };
  });

  return {
    class: JSON.parse(JSON.stringify(cls)),
    students: studentsWithProgress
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
              {data.students.map((student: any) => (
                <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="w-10 h-10 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-lg shadow-sm">
                        {student.avatar || '👶'}
                      </div>
                      <div className="ml-4">
                        <p className="font-bold text-slate-900">{student.name}</p>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">UID: {student.id}</p>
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

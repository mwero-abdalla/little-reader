import React from 'react';
import LogoutButton from '@/components/LogoutButton';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col">
        <div className="p-6 border-b border-slate-100">
          <h1 className="text-xl font-black text-indigo-600 tracking-tight">LITTLE READER</h1>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Educator Hub</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          <a href="/dashboard" className="flex items-center px-4 py-3 text-sm font-bold text-indigo-600 bg-indigo-50 rounded-xl">
            <span className="mr-3 text-lg">🏠</span> Dashboard
          </a>
          <a href="#" className="flex items-center px-4 py-3 text-sm font-bold text-slate-500 hover:bg-slate-50 rounded-xl transition-colors">
            <span className="mr-3 text-lg">📚</span> Classes
          </a>
          <a href="#" className="flex items-center px-4 py-3 text-sm font-bold text-slate-500 hover:bg-slate-50 rounded-xl transition-colors">
            <span className="mr-3 text-lg">📊</span> Analytics
          </a>
          <a href="#" className="flex items-center px-4 py-3 text-sm font-bold text-slate-500 hover:bg-slate-50 rounded-xl transition-colors">
            <span className="mr-3 text-lg">⚙️</span> Settings
          </a>
          <div className="pt-4 mt-4 border-t border-slate-100">
             <LogoutButton />
          </div>
        </nav>
        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center p-2 rounded-xl bg-slate-50 border border-slate-100">
            <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold text-xs">TR</div>
            <div className="ml-3">
              <p className="text-xs font-bold text-slate-900">Teacher Account</p>
              <p className="text-[10px] text-slate-500">Synced Offline</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10">
          <div className="md:hidden font-bold text-indigo-600">LITTLE READER</div>
          <div className="flex-1 md:flex-none max-w-md hidden md:block">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
              <input 
                type="text" 
                placeholder="Search students or classes..." 
                className="w-full pl-10 pr-4 py-2 bg-slate-100 border-transparent rounded-full text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
              />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full border border-green-100">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              Live Sync Active
            </div>
            <button className="text-slate-400 hover:text-slate-600 transition-colors">🔔</button>
          </div>
        </header>
        <div className="p-8 max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
}

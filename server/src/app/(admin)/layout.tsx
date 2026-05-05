export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-gray-100">
      <aside className="w-64 bg-white shadow-md flex flex-col">
        <div className="p-4 border-b">
          <h1 className="text-xl font-bold text-gray-800">Little Reader Admin</h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <a href="/dashboard" className="block px-4 py-2 text-gray-700 hover:bg-gray-200 rounded-md">Dashboard</a>
          <a href="/accounts" className="block px-4 py-2 text-gray-700 hover:bg-gray-200 rounded-md">Accounts</a>
          <a href="/kids" className="block px-4 py-2 text-gray-700 hover:bg-gray-200 rounded-md">Kids</a>
          <a href="/schools" className="block px-4 py-2 text-gray-700 hover:bg-gray-200 rounded-md">Schools</a>
          <a href="/curriculum" className="block px-4 py-2 text-gray-700 hover:bg-gray-200 rounded-md">Curriculum</a>
          <a href="/curriculum/stories" className="block px-4 py-2 pl-8 text-sm text-gray-600 hover:bg-gray-200 rounded-md">↳ Stories</a>
          <a href="/reports" className="block px-4 py-2 text-gray-700 hover:bg-gray-200 rounded-md">Reports</a>
        </nav>
      </aside>
      <main className="flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Dashboard Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Total Kids</h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">1,204</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Active Accounts</h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">342</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Stories Assigned Today</h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">89</p>
        </div>
      </div>
    </div>
  );
}

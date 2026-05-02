export default function CurriculumPage() {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-gray-800">Curriculum Hub</h2>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
          + Add Lesson Unit
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition">
          <h3 className="text-xl font-bold text-gray-800">Level 1: Phonics</h3>
          <p className="text-gray-600 mt-2">6 Active Units</p>
          <a href="/curriculum/phonics" className="text-blue-600 font-semibold mt-4 block hover:underline">Manage Level 1 →</a>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition">
          <h3 className="text-xl font-bold text-gray-800">Level 2: Blending</h3>
          <p className="text-gray-600 mt-2">12 Active Units</p>
          <a href="/curriculum/blending" className="text-blue-600 font-semibold mt-4 block hover:underline">Manage Level 2 →</a>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition">
          <h3 className="text-xl font-bold text-gray-800">Level 3: Sight Words</h3>
          <p className="text-gray-600 mt-2">5 Active Units</p>
          <a href="/curriculum/sight-words" className="text-blue-600 font-semibold mt-4 block hover:underline">Manage Level 3 →</a>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition border-l-4 border-l-blue-500">
          <h3 className="text-xl font-bold text-gray-800">Level 4: Stories</h3>
          <p className="text-gray-600 mt-2">3 Interactive Stories</p>
          <a href="/curriculum/stories" className="text-blue-600 font-semibold mt-4 block hover:underline">Manage Stories Library →</a>
        </div>
      </div>
    </div>
  );
}

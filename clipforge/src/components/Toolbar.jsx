function Toolbar() {
  return (
    <div className="h-14 bg-[#2a2a2a] border-b border-gray-700 flex items-center justify-between px-4">
      <div className="flex items-center gap-2">
        <h1 className="text-lg font-semibold text-white">ClipForge MVP</h1>
      </div>
      
      <div className="flex items-center gap-2">
        <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded text-sm font-medium">
          Import Video
        </button>
        <button className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded text-sm font-medium opacity-50 cursor-not-allowed">
          Export
        </button>
      </div>
    </div>
  );
}

export default Toolbar;


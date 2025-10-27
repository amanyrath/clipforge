function MediaLibrary() {
  return (
    <div className="h-full flex flex-col">
      <div className="px-3 py-2 border-b border-gray-700">
        <h2 className="text-sm font-semibold text-gray-300">Media Library</h2>
      </div>
      
      <div className="flex-1 overflow-y-auto">
        <div className="p-3 text-sm text-gray-400 text-center">
          No videos imported yet
        </div>
      </div>
    </div>
  );
}

export default MediaLibrary;


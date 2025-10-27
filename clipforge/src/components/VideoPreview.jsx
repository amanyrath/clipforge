function VideoPreview() {
  return (
    <div className="flex flex-col items-center gap-4">
      {/* Video Player Container */}
      <div className="relative w-[800px] h-[450px] bg-black border-2 border-gray-700 rounded overflow-hidden">
        {/* Placeholder for video */}
        <div className="flex items-center justify-center h-full">
          <p className="text-gray-500 text-lg">Video Preview</p>
        </div>
      </div>
      
      {/* Playback Controls */}
      <div className="flex items-center gap-4">
        <button className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded text-sm font-medium">
          Play
        </button>
        <div className="text-sm text-gray-400">
          00:00 / 00:00
        </div>
      </div>
    </div>
  );
}

export default VideoPreview;


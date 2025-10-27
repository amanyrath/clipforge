function Timeline() {
  return (
    <div className="h-full flex flex-col">
      {/* Timeline Header */}
      <div className="px-4 py-2 flex items-center justify-between border-b border-gray-700">
        <h2 className="text-sm font-semibold text-gray-300">Timeline</h2>
        <div className="flex items-center gap-2">
          <button className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm">-</button>
          <span className="text-sm text-gray-400">Zoom: 1x</span>
          <button className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm">+</button>
        </div>
      </div>
      
      {/* Timeline Canvas Area */}
      <div className="flex-1 relative bg-[#1a1a1a] overflow-hidden">
        {/* Time Ruler */}
        <div className="h-[30px] border-b border-gray-700 bg-[#2a2a2a] flex items-center px-2">
          <div className="text-xs text-gray-400">0s</div>
          <div className="flex-1"></div>
          <div className="text-xs text-gray-400">10s</div>
          <div className="flex-1"></div>
          <div className="text-xs text-gray-400">20s</div>
        </div>
        
        {/* Track Area */}
        <div className="h-[170px] flex items-center">
          <div className="w-full h-20 bg-[#2a2a2a] border-2 border-dashed border-gray-600 rounded flex items-center justify-center">
            <p className="text-gray-500 text-sm">Drag clips here</p>
          </div>
          
          {/* Playhead */}
          <div className="absolute top-0 left-1/4 w-0.5 h-full bg-red-600"></div>
        </div>
      </div>
    </div>
  );
}

export default Timeline;


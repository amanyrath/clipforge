import Toolbar from "./components/Toolbar";
import MediaLibrary from "./components/MediaLibrary";
import VideoPreview from "./components/VideoPreview";
import Timeline from "./components/Timeline";
import useTimelineStore from "./store/useTimelineStore";

function App() {
  return (
    <div className="flex flex-col h-screen bg-[#1a1a1a] text-white">
      {/* Toolbar - Top */}
      <Toolbar />
      
      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Media Library - Left Sidebar */}
        <div className="w-[200px] bg-[#2a2a2a] border-r border-gray-700">
          <MediaLibrary />
        </div>
        
        {/* Center Area - Video Preview */}
        <div className="flex-1 flex items-center justify-center bg-[#1a1a1a]">
          <VideoPreview />
        </div>
      </div>
      
      {/* Timeline - Bottom */}
      <div className="h-[200px] bg-[#2a2a2a] border-t border-gray-700">
        <Timeline />
      </div>
    </div>
  );
}

export default App;

import { useEffect, useState } from "react";
import Toolbar from "./components/Toolbar";
import MediaLibrary from "./components/MediaLibrary";
import VideoPreview from "./components/VideoPreview";
import Timeline from "./components/Timeline";
import ErrorDialog from "./components/ErrorDialog";
import { checkFFmpeg } from "./utils/ffmpeg";
import { exit } from '@tauri-apps/api/process';

function App() {
  const [ffmpegAvailable, setFFmpegAvailable] = useState(false);
  const [showErrorDialog, setShowErrorDialog] = useState(false);

  useEffect(() => {
    async function checkFFmpegInstallation() {
      const isAvailable = await checkFFmpeg();
      setFFmpegAvailable(isAvailable);
      
      if (!isAvailable) {
        setShowErrorDialog(true);
      }
    }

    checkFFmpegInstallation();
  }, []);

  const handleCloseApp = () => {
    exit();
  };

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

      {/* Error Dialog */}
      {showErrorDialog && (
        <ErrorDialog
          title="FFmpeg Required"
          message="FFmpeg is required to run ClipForge. Please install FFmpeg to continue."
          onClose={handleCloseApp}
        />
      )}
    </div>
  );
}

export default App;

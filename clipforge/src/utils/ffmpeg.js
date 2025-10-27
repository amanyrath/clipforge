import { invoke } from '@tauri-apps/api/core';

/**
 * Check if FFmpeg is installed
 * @returns {Promise<boolean>}
 */
export async function checkFFmpeg() {
  try {
    const isInstalled = await invoke('check_ffmpeg');
    return isInstalled;
  } catch (error) {
    console.error('Error checking FFmpeg:', error);
    return false;
  }
}

/**
 * Get video metadata
 * @param {string} filePath
 * @returns {Promise<any>}
 */
export async function getVideoMetadata(filePath) {
  try {
    const metadata = await invoke('get_video_metadata', { filePath });
    return metadata;
  } catch (error) {
    console.error('Error getting video metadata:', error);
    throw error;
  }
}

/**
 * Extract thumbnail from video
 * @param {string} videoPath
 * @param {string} outputPath
 * @returns {Promise<string>}
 */
export async function extractThumbnail(videoPath, outputPath) {
  try {
    const result = await invoke('extract_thumbnail', {
      videoPath,
      outputPath
    });
    return result;
  } catch (error) {
    console.error('Error extracting thumbnail:', error);
    throw error;
  }
}

/**
 * Create a 1080p proxy video
 * @param {string} inputPath
 * @param {string} outputPath
 * @returns {Promise<string>}
 */
export async function createProxyVideo(inputPath, outputPath) {
  try {
    const result = await invoke('create_proxy_video', {
      inputPath,
      outputPath
    });
    return result;
  } catch (error) {
    console.error('Error creating proxy video:', error);
    throw error;
  }
}

/**
 * Export timeline to video
 * @param {any[]} clips
 * @param {string} outputPath
 * @returns {Promise<string>}
 */
export async function exportTimeline(clips, outputPath) {
  try {
    const result = await invoke('export_timeline', {
      clips,
      outputPath
    });
    return result;
  } catch (error) {
    console.error('Error exporting timeline:', error);
    throw error;
  }
}


/**
 * Types for ClipForge application
 */

/**
 * Represents a media clip in the media library
 * @typedef {Object} MediaLibraryClip
 * @property {string} id - Unique identifier
 * @property {string} sourceFile - Path to the source video file
 * @property {string} sourceDuration - Total duration in seconds
 * @property {string} thumbnailPath - Path to thumbnail image
 * @property {string} filename - Original filename
 * @property {string} proxyPath - Path to proxy file (if created)
 * @property {number} width - Video width in pixels
 * @property {number} height - Video height in pixels
 * @property {number} fps - Frame rate
 */

/**
 * Represents a clip on the timeline
 * @typedef {Object} TimelineClip
 * @property {string} id - Unique identifier
 * @property {string} sourceFile - Path to source video (or proxy)
 * @property {number} sourceDuration - Total duration of source file in seconds
 * @property {number} timelineStart - When clip starts on timeline in seconds
 * @property {number} trimStart - Seconds trimmed from beginning
 * @property {number} trimEnd - Seconds trimmed from end
 */

/**
 * Timeline state management interface
 * @typedef {Object} TimelineState
 * @property {MediaLibraryClip[]} mediaLibrary - All imported clips
 * @property {TimelineClip[]} timeline - Clips on the timeline
 * @property {number} playheadPosition - Current playhead position in seconds
 * @property {boolean} isPlaying - Whether video is currently playing
 * @property {number} zoomLevel - Timeline zoom level (1x, 2x, 5x, 10x)
 * @property {string|null} selectedClipId - ID of currently selected clip
 */

export {};


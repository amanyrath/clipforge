# ClipForge MVP - Task Breakdown
**Version:** 1.0  
**Deadline:** Tuesday, October 28th, 10:59 PM CT  
**Commit Strategy:** One commit per task with descriptive message

---

## Instructions for Cursor

Review the following before starting:
1. The existing project initialization and structure
2. The ClipForge MVP PRD (Product Requirements Document) loaded in context
3. The main project brief document loaded in context

**Development Principles:**
- Use industry-standard best practices for all implementations
- Leverage built-in Tauri, React, and browser APIs wherever available
- Prefer well-maintained libraries over custom implementations
- Write clean, readable code with proper TypeScript types
- Include error handling and user feedback for all operations
- Clean up debug logging before committing

---

## Phase 1: Foundation & Packaging (Tasks 1-5)

### Task 1: Configure Tauri Bundle Settings
**Goal:** Set up proper app metadata and bundle configuration for macOS packaging.

**Files to Modify:**
- `src-tauri/tauri.conf.json`
- `src-tauri/Cargo.toml` (if needed for metadata)

**Requirements:**
- Set `bundle.identifier` to `com.clipforge.app`
- Set `productName` to `ClipForge`
- Configure `bundle.targets` to `["app", "dmg"]`
- Set `macOS.minimumSystemVersion` to `"11.0"`
- Configure window settings:
  - Default size: 1400x900
  - Minimum size: 1400x900
  - Resizable: true
  - Title: "ClipForge MVP"

**Commit Message:** `chore: configure Tauri bundle settings for macOS packaging`

---

### Task 2: Generate and Add App Icon
**Goal:** Create a proper app icon so the packaged app looks professional.

**Files to Create/Modify:**
- `src-tauri/icons/icon.icns` (macOS)
- `src-tauri/icons/icon.png` (various sizes)
- Update `tauri.conf.json` icon references if needed

**Requirements:**
- Use Tauri's icon generator: `npm run tauri icon path/to/source.png`
- Source image should be 1024x1024px minimum
- Simple, recognizable design (video/film related imagery)
- Ensure all required sizes are generated

**Commit Message:** `feat: add app icon for ClipForge`

---

### Task 3: Build and Test Packaged App (Checkpoint)
**Goal:** Verify the app can be built and runs as a standalone `.app` bundle.

**Commands to Run:**
```bash
npm run tauri build
```

**Testing Checklist:**
- [ ] Build completes without errors
- [ ] `.app` bundle exists in `src-tauri/target/release/bundle/macos/`
- [ ] Copy `.app` to `/Applications`
- [ ] Launch from Finder (not Terminal)
- [ ] Window opens with correct size and title
- [ ] App icon displays correctly in dock and window

**Files to Modify:**
- `README.md` (add build instructions)

**Requirements:**
- Document the build process
- Note output location of `.app` bundle
- Include instructions for testing packaged app

**Commit Message:** `docs: add build instructions and verify packaging works`

**Notes:** This is a checkpoint. Do not proceed if packaging fails.

---

### Task 4: Set Up Project Dependencies
**Goal:** Install and configure all necessary npm packages and Tauri features.

**Files to Modify:**
- `package.json`
- `src-tauri/Cargo.toml`
- `src-tauri/tauri.conf.json` (allowlist configuration)

**Dependencies to Add:**

Frontend:
```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "zustand": "^4.4.0",
  "tailwindcss": "^3.3.0"
}
```

Tauri Allowlist (in `tauri.conf.json`):
- `fs`: readFile, writeFile, readDir, exists
- `dialog`: open, save
- `shell`: execute (for FFmpeg)
- `path`: appDataDir, resolve

**Commit Message:** `chore: configure dependencies and Tauri permissions`

---

### Task 5: Create Basic App Layout Structure
**Goal:** Build the foundational UI layout with all major panels.

**Files to Create:**
- `src/App.tsx` (main layout)
- `src/components/MediaLibrary.tsx`
- `src/components/VideoPreview.tsx`
- `src/components/Timeline.tsx`
- `src/components/Toolbar.tsx`

**Files to Modify:**
- `src/index.css` (Tailwind setup)

**Requirements:**
- Create 4-panel layout: Toolbar (top), MediaLibrary (left), VideoPreview (center), Timeline (bottom)
- Use Tailwind for styling
- Match dimensions from PRD:
  - Media Library: 200px wide
  - Video Preview: 800x450px centered
  - Timeline: full width, 200px height
- Use color palette from PRD (dark theme)
- All components render as empty placeholders with labels
- Layout is responsive and resizable

**Testing:**
- Run `npm run tauri dev`
- Verify all panels render in correct positions
- Verify dark theme colors are applied

**Commit Message:** `feat: create basic app layout with four main panels`

---

## Phase 2: State Management & FFmpeg Setup (Tasks 6-9)

### Task 6: Set Up Global State Management
**Goal:** Create centralized state store for timeline, clips, and playback.

**Files to Create:**
- `src/store/useTimelineStore.ts` (Zustand store)
- `src/types/index.ts` (TypeScript interfaces)

**Files to Modify:**
- `src/App.tsx` (connect to store)

**Requirements:**
- Define `TimelineClip` interface per PRD specification
- Define `MediaLibraryClip` interface for imported files
- Create Zustand store with:
  - `mediaLibrary: MediaLibraryClip[]`
  - `timeline: TimelineClip[]`
  - `playheadPosition: number`
  - `isPlaying: boolean`
  - `zoomLevel: number`
  - Actions: `addToMediaLibrary`, `addToTimeline`, `updateClip`, `removeClip`, `setPlayhead`, etc.

**Commit Message:** `feat: set up Zustand store and TypeScript types for state management`

---

### Task 7: Create FFmpeg Tauri Commands
**Goal:** Set up Rust backend commands for FFmpeg operations.

**Files to Create:**
- `src-tauri/src/ffmpeg.rs` (FFmpeg utilities)

**Files to Modify:**
- `src-tauri/src/main.rs` (register commands)
- `src-tauri/src/lib.rs` (if needed)

**Requirements:**
- Create command to check FFmpeg installation: `check_ffmpeg`
- Create command to get video metadata: `get_video_metadata` (duration, resolution, fps)
- Create command to extract thumbnail: `extract_thumbnail`
- Create command to create 1080p proxy: `create_proxy_video`
- Create command to export video: `export_timeline`
- All commands return `Result<T, String>` for error handling
- Use `std::process::Command` to execute FFmpeg

**Testing:**
- Add temporary test command that runs `ffmpeg -version`
- Verify command can be invoked from frontend
- Remove test code before commit

**Commit Message:** `feat: add Tauri commands for FFmpeg operations`

---

### Task 8: Implement FFmpeg Check on App Launch
**Goal:** Verify FFmpeg is installed when app starts, show error if missing.

**Files to Create:**
- `src/utils/ffmpeg.ts` (frontend FFmpeg utilities)
- `src/components/ErrorDialog.tsx` (reusable error modal)

**Files to Modify:**
- `src/App.tsx` (add FFmpeg check in useEffect)

**Requirements:**
- On app mount, invoke `check_ffmpeg` Tauri command
- If FFmpeg not found, show error dialog with installation instructions:
  - "FFmpeg is required to run ClipForge"
  - "Install with: brew install ffmpeg"
  - "Quit" button that exits the app
- Store FFmpeg availability in app state
- Disable import/export buttons if FFmpeg unavailable

**Testing:**
- Temporarily rename FFmpeg binary to simulate missing FFmpeg
- Verify error dialog appears
- Verify dialog shows correct installation instructions
- Restore FFmpeg and verify app works normally

**Commit Message:** `feat: check for FFmpeg installation on app launch`

---

### Task 9: Create Temp Directory Management
**Goal:** Set up temp directory for thumbnails, proxies, and export segments.

**Files to Create:**
- `src-tauri/src/temp.rs` (temp directory utilities)

**Files to Modify:**
- `src-tauri/src/main.rs` (register cleanup)

**Requirements:**
- Create temp directory in Tauri's `app_data_dir()` on first run
- Subdirectories: `/thumbnails`, `/proxies`, `/exports`
- Create command: `get_temp_path` (returns path to temp dir)
- Create command: `cleanup_temp` (removes all temp files)
- Call `cleanup_temp` on app exit (use Tauri's cleanup hooks)
- Ensure directories are created if they don't exist

**Commit Message:** `feat: implement temp directory management for media files`

---

## Phase 3: Video Import & Media Library (Tasks 10-13)

### Task 10: Implement File Picker for Video Import
**Goal:** Allow users to select video files from disk.

**Files to Create:**
- `src/hooks/useVideoImport.ts` (custom hook)

**Files to Modify:**
- `src/components/Toolbar.tsx` (add Import button)
- `src/store/useTimelineStore.ts` (add import actions)

**Requirements:**
- "Import Video" button in toolbar
- Use Tauri's `dialog::open` with file filter: `["mp4", "mov", "webm"]`
- Allow multiple file selection
- On file selection, call Tauri command to get video metadata
- Add files to media library state with metadata
- Show loading indicator during import
- Show error toast if file is invalid or unreadable

**Testing:**
- Import single MP4 file
- Import multiple files at once
- Try importing non-video file (should show error)
- Verify metadata (duration) is correct

**Commit Message:** `feat: implement video file picker and import to media library`

---

### Task 11: Generate Thumbnails for Imported Videos
**Goal:** Extract and display thumbnail images for all imported clips.

**Files to Modify:**
- `src/hooks/useVideoImport.ts` (add thumbnail generation)
- `src-tauri/src/ffmpeg.rs` (implement `extract_thumbnail` command)

**Requirements:**
- After importing video, invoke `extract_thumbnail` Tauri command
- Extract frame at 1 second: `ffmpeg -i input.mp4 -ss 00:00:01 -vframes 1 output.jpg`
- Save thumbnail to temp `/thumbnails` directory
- Store thumbnail path in media library clip metadata
- Handle videos shorter than 1 second (use 0.1s instead)
- Show placeholder image while thumbnail generates
- Generate thumbnails in parallel for multiple imports

**Testing:**
- Import 3 videos
- Verify thumbnails appear within 2 seconds
- Verify thumbnails are cached (re-importing doesn't regenerate)

**Commit Message:** `feat: generate and display thumbnails for imported videos`

---

### Task 12: Create 1080p Proxies for High-Res Videos
**Goal:** Automatically scale down >1080p videos to prevent memory issues.

**Files to Modify:**
- `src/hooks/useVideoImport.ts` (add proxy creation)
- `src-tauri/src/ffmpeg.rs` (implement `create_proxy_video` command)

**Requirements:**
- After getting metadata, check if resolution > 1920x1080
- If yes, show toast: "Video will be scaled to 1080p for editing"
- Create proxy: `ffmpeg -i input.mp4 -vf "scale=-1:1080" -c:v libx264 -preset ultrafast -crf 28 -c:a copy proxy.mp4`
- Save proxy to temp `/proxies` directory
- Store both original path and proxy path in clip metadata
- Use proxy path for timeline and preview
- Show progress during proxy creation (parse FFmpeg output)

**Testing:**
- Import 4K video (if available)
- Verify toast appears
- Verify proxy is created
- Verify timeline uses proxy, not original

**Commit Message:** `feat: create 1080p proxy files for high-resolution videos`

---

### Task 13: Build Media Library UI Component
**Goal:** Display imported clips with thumbnails in left sidebar.

**Files to Modify:**
- `src/components/MediaLibrary.tsx`

**Requirements:**
- Display all clips from `mediaLibrary` state
- Each clip card shows:
  - Thumbnail image (150x84px, 16:9 aspect)
  - Filename (truncate if too long)
  - Duration in MM:SS format
- Clips are vertically scrollable
- Make clips draggable (add `draggable={true}` attribute)
- On drag start, store clip data in `dataTransfer`
- Hover effect on clips (slight scale/brightness increase)

**Testing:**
- Import 5 videos
- Verify all appear in media library
- Verify thumbnails display correctly
- Verify duration formatting is correct
- Verify scroll works with 10+ clips

**Commit Message:** `feat: build media library UI with draggable clips`

---

## Phase 4: Canvas Timeline Implementation (Tasks 14-18)

### Task 14: Set Up Canvas Timeline Rendering
**Goal:** Create canvas element and basic rendering loop.

**Files to Create:**
- `src/components/Timeline/TimelineCanvas.tsx`
- `src/components/Timeline/TimelineRuler.tsx`
- `src/hooks/useTimelineCanvas.ts`

**Files to Modify:**
- `src/components/Timeline.tsx` (integrate canvas)

**Requirements:**
- Create canvas element: 100% width, 150px height
- Set up rendering context (2D)
- Implement render loop with `requestAnimationFrame`
- Only re-render on state changes, not continuously
- Draw time ruler at top (30px height)
- Draw empty track area (120px height)
- Implement zoom levels: 1x, 2x, 5x, 10x
- Add zoom controls: "+" and "-" buttons
- Implement horizontal scrolling when content exceeds viewport

**Testing:**
- Canvas renders without errors
- Zoom in/out changes time scale
- Time ruler updates with zoom level
- Scrolling works correctly

**Commit Message:** `feat: set up canvas timeline with zoom and time ruler`

---

### Task 15: Implement Drag and Drop to Timeline
**Goal:** Allow clips to be dropped from media library onto timeline.

**Files to Modify:**
- `src/components/Timeline/TimelineCanvas.tsx`
- `src/store/useTimelineStore.ts` (add `addClipToTimeline` action)

**Requirements:**
- Add drop zone listeners to canvas/container
- On drop event, get clip data from `dataTransfer`
- Calculate insert position based on mouse X + scroll offset + zoom
- Create `TimelineClip` object with:
  - Unique ID
  - Source file path (or proxy path)
  - Source duration from metadata
  - Timeline start position (append to end or at drop position)
  - trimStart: 0, trimEnd: 0 (no trimming initially)
- Add clip to timeline state
- If timeline is empty, start at 0
- If clips exist, append to end (or insert at drop position)
- Prevent clips from overlapping (push existing clips if needed)

**Testing:**
- Drag clip from library to timeline
- Verify clip appears as rectangle
- Drag multiple clips in sequence
- Verify clips don't overlap
- Verify clip order is correct

**Commit Message:** `feat: implement drag and drop from media library to timeline`

---

### Task 16: Render Timeline Clips on Canvas
**Goal:** Draw visual representation of clips on the timeline.

**Files to Modify:**
- `src/components/Timeline/TimelineCanvas.tsx`
- `src/utils/timelineRenderer.ts` (rendering utilities)

**Requirements:**
- For each clip in timeline state:
  - Calculate X position based on `timelineStart` and zoom
  - Calculate width based on effective duration and zoom
  - Draw rectangle: 80px height, 10px from top
  - Fill color: `#4b5563` (gray)
  - Border: 2px, `#6b7280`
  - Draw filename text (truncate if too long, white text)
- Draw playhead: red vertical line, 2px wide, full canvas height
- Playhead position calculated from `playheadPosition` state
- Update canvas when timeline state changes
- Implement clip snapping: clips snap to each other within 10px

**Testing:**
- Add 3 clips to timeline
- Verify all clips render correctly
- Verify clip widths match durations
- Verify playhead is visible
- Zoom in/out and verify clip scaling

**Commit Message:** `feat: render timeline clips on canvas with playhead`

---

### Task 17: Implement Click to Move Playhead
**Goal:** Allow clicking timeline to jump playhead position.

**Files to Modify:**
- `src/components/Timeline/TimelineCanvas.tsx`
- `src/store/useTimelineStore.ts` (add `setPlayhead` action)

**Requirements:**
- Add click event listener to canvas
- Calculate clicked time position from mouse X + scroll + zoom
- Update `playheadPosition` in state
- Redraw canvas to show new playhead position
- Clamp playhead to valid range (0 to total timeline duration)

**Testing:**
- Click various positions on timeline
- Verify playhead jumps to clicked position
- Verify playhead doesn't go negative or past end
- Click while zoomed in/out

**Commit Message:** `feat: implement click to move playhead on timeline`

---

### Task 18: Implement Playhead Scrubbing (Drag)
**Goal:** Allow dragging the playhead to scrub through timeline.

**Files to Modify:**
- `src/components/Timeline/TimelineCanvas.tsx`

**Requirements:**
- Detect mousedown on playhead (within 5px of playhead X position)
- Enter "scrubbing" mode
- Track mousemove events and update playhead position
- Use throttle/requestAnimationFrame to avoid excessive updates
- On mouseup, exit scrubbing mode
- Update playhead visual feedback during scrub (different color/style)
- Emit playhead position updates for video preview sync

**Testing:**
- Click and drag playhead left/right
- Verify smooth movement
- Verify doesn't lag or stutter
- Release and verify position is correct

**Commit Message:** `feat: implement playhead scrubbing via drag`

---

## Phase 5: Video Preview & Playback (Tasks 19-22)

### Task 19: Set Up Video Preview Player
**Goal:** Create video player component that displays current frame.

**Files to Create:**
- `src/components/VideoPlayer.tsx`
- `src/hooks/useVideoPlayback.ts`

**Files to Modify:**
- `src/components/VideoPreview.tsx` (integrate player)

**Requirements:**
- HTML5 `<video>` element, 800x450px
- Black letterbox bars if aspect ratio doesn't match
- Initially shows black screen (no video loaded)
- React ref for video element access
- Controls: Play/Pause button, time display
- Time display format: "00:00 / 05:23" (current / total)

**Testing:**
- Component renders without errors
- Video element is accessible via ref
- Controls render correctly

**Commit Message:** `feat: create video preview player component`

---

### Task 20: Implement Sequential Clip Playback
**Goal:** Play through timeline clips sequentially based on playhead position.

**Files to Modify:**
- `src/hooks/useVideoPlayback.ts`
- `src/store/useTimelineStore.ts` (add playback state)

**Requirements:**
- Determine active clip at current playhead position:
  ```typescript
  const activeClip = timeline.find(clip => 
    playheadPosition >= clip.timelineStart && 
    playheadPosition < clip.timelineStart + clip.effectiveDuration
  );
  ```
- Load active clip's source file into video element
- Calculate offset within clip:
  ```typescript
  const offsetInClip = playheadPosition - clip.timelineStart;
  const seekTime = clip.trimStart + offsetInClip;
  ```
- Seek video element to correct time: `videoEl.currentTime = seekTime`
- On video `timeupdate` event, update playhead position on timeline
- On video `ended` event, load next clip and continue playback
- Handle case where no clip at playhead (show black screen)

**Memory Management:**
- Unload previous video source before loading new one
- Call `videoEl.load()` to clear old source
- Only keep ONE video element in memory

**Testing:**
- Add 3 clips to timeline
- Move playhead to middle of first clip
- Verify correct clip loads and seeks to correct position
- Verify playhead moves as video plays
- Let video reach end of clip, verify it loads next clip

**Commit Message:** `feat: implement sequential clip playback in video preview`

---

### Task 21: Implement Play/Pause Controls
**Goal:** Add transport controls for video playback.

**Files to Modify:**
- `src/components/VideoPlayer.tsx`
- `src/hooks/useVideoPlayback.ts`
- `src/store/useTimelineStore.ts`

**Requirements:**
- Play button starts playback from current playhead position
- Pause button stops playback
- Spacebar keyboard shortcut toggles play/pause
- When playing:
  - Update `isPlaying` state to true
  - Call `videoEl.play()`
  - Continuously update playhead on timeline
- When paused:
  - Update `isPlaying` state to false
  - Call `videoEl.pause()`
  - Stop playhead updates
- Auto-pause when reaching end of timeline
- Play button icon changes to pause icon when playing

**Testing:**
- Press play, verify video plays and playhead moves
- Press pause, verify video stops and playhead stops
- Press spacebar, verify toggle works
- Let video play to end, verify auto-pause

**Commit Message:** `feat: implement play/pause controls with keyboard shortcut`

---

### Task 22: Sync Playhead with Video Playback
**Goal:** Keep timeline playhead in sync with video playback.

**Files to Modify:**
- `src/hooks/useVideoPlayback.ts`
- `src/components/Timeline/TimelineCanvas.tsx`

**Requirements:**
- On video `timeupdate` event:
  - Calculate current timeline position: `clip.timelineStart + (videoEl.currentTime - clip.trimStart)`
  - Update `playheadPosition` in store
  - Trigger canvas redraw
- Throttle updates to max 30fps to avoid excessive renders
- Handle clip transitions:
  - When video ends, load next clip
  - Maintain playback state across transitions
  - Show loading state during transition (~100ms gap acceptable)
- Auto-scroll timeline to keep playhead visible

**Testing:**
- Play through 3 clips
- Verify playhead moves smoothly on timeline
- Verify playhead stays in sync with video
- Verify timeline auto-scrolls to follow playhead
- Verify clip transitions work (small gap acceptable)

**Commit Message:** `feat: sync timeline playhead with video playback`

---

## Phase 6: Timeline Editing Features (Tasks 23-26)

### Task 23: Implement Non-Destructive Trim by Dragging Edges
**Goal:** Allow trimming clips by dragging left/right edges.

**Files to Create:**
- `src/components/Timeline/ClipTrimmer.tsx`
- `src/hooks/useClipTrim.ts`

**Files to Modify:**
- `src/components/Timeline/TimelineCanvas.tsx`
- `src/store/useTimelineStore.ts` (add `updateClipTrim` action)

**Requirements:**
- Detect hover over clip edges (within 5px of left/right edge)
- Change cursor to `ew-resize` on hover
- On mousedown on edge, enter "trimming" mode
- Track mousemove and calculate new trim values:
  - **Left edge:** Increase `trimStart`, update `timelineStart`
  - **Right edge:** Increase `trimEnd`
- Enforce minimum clip duration of 0.5 seconds
- Clamp trim values to valid ranges (0 to sourceDuration)
- Update clip width visually during trim
- On mouseup, commit trim changes to store
- Redraw canvas continuously during trim

**Trim Calculations:**
```typescript
// Left edge drag
const deltaTime = (mouseX - startMouseX) / pixelsPerSecond;
const newTrimStart = Math.max(0, clip.trimStart + deltaTime);
const maxTrimStart = clip.sourceDuration - clip.trimEnd - 0.5;
clip.trimStart = Math.min(newTrimStart, maxTrimStart);
clip.timelineStart += deltaTime;

// Right edge drag
const deltaTime = (mouseX - startMouseX) / pixelsPerSecond;
const newTrimEnd = Math.max(0, clip.trimEnd - deltaTime);
const maxTrimEnd = clip.sourceDuration - clip.trimStart - 0.5;
clip.trimEnd = Math.min(newTrimEnd, maxTrimEnd);
```

**Testing:**
- Add clip to timeline
- Hover over left edge, verify cursor changes
- Drag left edge to trim start
- Verify clip shortens from left
- Drag right edge to trim end
- Verify clip shortens from right
- Try trimming to <0.5s, verify minimum is enforced
- Play trimmed clip, verify trim is respected

**Commit Message:** `feat: implement non-destructive trimming by dragging clip edges`

---

### Task 24: Implement Clip Reordering by Dragging
**Goal:** Allow dragging clips to reorder them on timeline.

**Files to Modify:**
- `src/components/Timeline/TimelineCanvas.tsx`
- `src/store/useTimelineStore.ts` (add `reorderClips` action)

**Requirements:**
- Detect mousedown on clip body (not edges, not playhead)
- Enter "dragging clip" mode
- Show visual feedback: semi-transparent ghost of clip at mouse position
- Track mousemove and calculate new insert position
- Show insertion indicator (vertical line) where clip will be dropped
- On mouseup:
  - Remove clip from old position
  - Insert at new position
  - Recalculate `timelineStart` for all affected clips
  - Update timeline state
- Prevent clips from overlapping (push adjacent clips if needed)
- Snap to adjacent clip edges (10px tolerance)

**Testing:**
- Add 3 clips to timeline
- Drag middle clip to start
- Verify order changes correctly
- Drag last clip to middle
- Verify all clips maintain proper positions
- Verify no gaps or overlaps

**Commit Message:** `feat: implement clip reordering by dragging on timeline`

---

### Task 25: Implement Split Clip (Command-T)
**Goal:** Split clip at playhead position into two separate clips.

**Files to Modify:**
- `src/hooks/useKeyboardShortcuts.ts` (create this file)
- `src/store/useTimelineStore.ts` (add `splitClipAtPlayhead` action)
- `src/App.tsx` (register keyboard listeners)

**Requirements:**
- Listen for "T" key press
- Find clip at current playhead position
- If no clip, do nothing
- If playhead is at clip start/end (<0.1s from edge), do nothing
- Calculate split time relative to clip start:
  ```typescript
  const splitTime = playheadPosition - clip.timelineStart;
  ```
- Create two new clips:
  - **Clip 1 (left):** Same start, trim end at split point
  - **Clip 2 (right):** Start at playhead, trim start at split point
- Replace original clip with two new clips in timeline
- Maintain playhead position (don't move it)
- Show visual feedback (flash or brief highlight)

**Split Logic:**
```typescript
const clip1 = {
  ...clip,
  id: generateId(),
  trimEnd: clip.trimEnd + (clip.sourceDuration - clip.trimStart - clip.trimEnd - splitTime)
};

const clip2 = {
  ...clip,
  id: generateId(),
  timelineStart: playheadPosition,
  trimStart: clip.trimStart + splitTime
};
```

**Testing:**
- Add clip to timeline
- Move playhead to middle of clip
- Press "T" key
- Verify clip splits into two
- Verify no gap between clips
- Play through split, verify seamless transition
- Trim both resulting clips independently

**Commit Message:** `feat: implement clip splitting with T key (iMovie-style)`

---

### Task 26: Implement Clip Deletion
**Goal:** Allow removing clips from timeline.

**Files to Modify:**
- `src/hooks/useKeyboardShortcuts.ts`
- `src/store/useTimelineStore.ts` (add `deleteClip` action)
- `src/components/Timeline/TimelineCanvas.tsx`

**Requirements:**
- Track "selected clip" state (click clip to select)
- Highlight selected clip (different border color/width)
- Delete/Backspace key removes selected clip
- Recalculate positions of clips after deleted clip
- Close gap left by deleted clip (shift clips backward)
- Show brief toast: "Clip removed"
- Deselect after deletion

**Testing:**
- Add 3 clips to timeline
- Click middle clip to select
- Press Delete key
- Verify clip is removed
- Verify remaining clips shift to close gap
- Verify no errors

**Commit Message:** `feat: implement clip selection and deletion with keyboard shortcut`

---

## Phase 7: Export Functionality (Tasks 27-30)

### Task 27: Implement Export UI and Save Dialog
**Goal:** Create export button and file save dialog.

**Files to Create:**
- `src/components/ExportDialog.tsx`
- `src/hooks/useExport.ts`

**Files to Modify:**
- `src/components/Toolbar.tsx` (add Export button)

**Requirements:**
- "Export" button in top-right toolbar
- Disabled if timeline is empty
- On click, open Tauri save dialog:
  - Default filename: "ClipForge_Export_[timestamp].mp4"
  - File filter: ".mp4"
  - Default directory: user's Movies folder
- Show modal with export progress after file selected
- Progress bar (0-100%)
- Current status text (e.g., "Processing clip 2 of 3...")
- Cancel button (stops export, cleans up temp files)

**Testing:**
- Click export button
- Verify save dialog opens
- Choose filename and location
- Verify modal appears
- Cancel export, verify cleanup

**Commit Message:** `feat: create export UI with save dialog and progress modal`

---

### Task 28: Implement FFmpeg Export Pipeline (Trim & Concatenate)
**Goal:** Process timeline clips and export as single MP4.

**Files to Modify:**
- `src-tauri/src/ffmpeg.rs` (implement `export_timeline` command)
- `src/hooks/useExport.ts`

**Requirements:**
- Accept timeline clips and output path from frontend
- For each clip:
  1. Create trimmed segment in temp directory:
     ```bash
     ffmpeg -i source.mp4 \
       -ss {trimStart} \
       -to {sourceDuration - trimEnd} \
       -c:v libx264 -preset fast -crf 23 \
       -c:a aac -b:a 128k \
       -y segment_001.mp4
     ```
  2. Emit progress event to frontend
- Create concat filelist:
  ```
  file 'segment_001.mp4'
  file 'segment_002.mp4'
  file 'segment_003.mp4'
  ```
- Concatenate all segments:
  ```bash
  ffmpeg -f concat -safe 0 -i filelist.txt \
    -c copy \
    -y output.mp4
  ```
- Clean up temp segment files
- Emit completion event with output path
- Return error if any FFmpeg command fails

**Error Handling:**
- Disk space check before starting
- Validate all input files exist
- Check FFmpeg is available
- Capture and parse FFmpeg stderr for errors
- Clean up partial files on failure

**Testing:**
- Export timeline with 1 clip
- Verify output file exists and plays
- Export timeline with 3 clips
- Verify all clips are in correct order
- Verify trim points are respected
- Test with audio and verify audio is included

**Commit Message:** `feat: implement FFmpeg export pipeline for timeline concatenation`

---

### Task 29: Implement Export Progress Tracking
**Goal:** Show real-time progress during export.

**Files to Modify:**
- `src-tauri/src/ffmpeg.rs`
- `src/hooks/useExport.ts`
- `src/components/ExportDialog.tsx`

**Requirements:**
- Parse FFmpeg stderr output for progress:
  - Look for `time=00:00:05.23` patterns
  - Extract current processing time
- Calculate total duration of all clips
- Calculate percentage: `(processedTime / totalDuration) * 100`
- Emit Tauri events with progress updates:
  ```rust
  window.emit("export-progress", ProgressPayload {
    percent: 45.5,
    current_clip: 2,
    total_clips: 3,
    status: "Processing clip 2 of 3..."
  });
  ```
- Frontend listens to events and updates UI
- Update progress bar smoothly (use transitions)
- Show estimated time remaining (optional but nice)

**Testing:**
- Export 3 clips totaling 2 minutes
- Verify progress bar updates continuously
- Verify percentage reaches 100%
- Verify status text updates for each clip

**Commit Message:** `feat: add real-time progress tracking for video export`

---

### Task 30: Complete Export with Success/Error Handling
**Goal:** Handle export completion and show final result.

**Files to Modify:**
- `src/components/ExportDialog.tsx`
- `src/hooks/useExport.ts`

**Requirements:**
- On successful export:
  - Show success message: "Video exported successfully!"
  - "Open in Finder" button (reveals file in Finder using Tauri shell)
  - "Close" button returns to editing
  - Confetti or success animation (optional)
- On export failure:
  - Show error dialog with details
  - "Copy Error Log" button
  - "Try Again" button
  - "Close" button
- Log export details to console for debugging
- Clean up all temp files regardless of success/failure

**Testing:**
- Export successfully, verify success dialog
- Click "Open in Finder", verify file is revealed
- Simulate error (invalid path), verify error dialog
- Verify temp files are cleaned up in both cases

**Commit Message:** `feat: add export completion handling with success and error states`

---

## Phase 8: Keyboard Shortcuts & Polish (Tasks 31-33)

### Task 31: Implement Arrow Key Playhead Navigation
**Goal:** Allow frame-by-frame navigation with arrow keys.

**Files to Modify:**
- `src/hooks/useKeyboardShortcuts.ts`
- `src/store/useTimelineStore.ts`

**Requirements:**
- **Left Arrow:** Move playhead backward 1 second
- **Right Arrow:** Move playhead forward 1 second
- Clamp to valid range (0 to timeline end)
- Update video preview to show new frame
- Pause playback if currently playing
- Visual feedback (brief playhead highlight)

**Testing:**
- Press right arrow multiple times
- Verify playhead moves forward in 1-second increments
- Press left arrow, verify backward movement
- Test at timeline boundaries (start/end)

**Commit Message:** `feat: implement arrow key navigation for playhead`

---

### Task 32: Add Keyboard Shortcuts Help Overlay
**Goal:** Show users available keyboard shortcuts.

**Files to Create:**
- `src/components/KeyboardShortcutsHelp.tsx`

**Files to Modify:**
- `src/App.tsx` (add "?" key to toggle help)

**Requirements:**
- Press "?" key to open modal overlay
- Show list of all keyboard shortcuts:
  - Spacebar: Play/Pause
  - T: Split clip at playhead
  - Delete/Backspace: Remove selected clip
  - Left/Right Arrow: Move playhead ±1 second
  - +/-: Zoom timeline
  - ?: Show/hide this help
- Modal has semi-transparent backdrop
- Click outside or press Escape to close
- Clean, readable layout with icons

**Testing:**
- Press "?" to open help
- Verify all shortcuts are listed
- Press Escape to close
- Click backdrop to close

**Commit Message:** `feat: add keyboard shortcuts help overlay`

---

### Task 33: Add Timeline Zoom with +/- Keys
**Goal:** Allow zooming timeline with keyboard shortcuts.

**Files to Modify:**
- `src/hooks/useKeyboardShortcuts.ts`
- `src/store/useTimelineStore.ts`
- `src/components/Timeline.tsx`

**Requirements:**
- **+ key:** Zoom in (increase zoom level)
- **- key:** Zoom out (decrease zoom level)
- Zoom levels: 1x, 2x, 5x, 10x
- Can't zoom beyond max/min levels
- Update timeline rendering to reflect new zoom
- Show current zoom level indicator: "Zoom: 2x"
- Center zoom on playhead position (don't zoom from left edge)

**Testing:**
- Press + key multiple times
- Verify timeline zooms in
- Verify time ruler updates
- Press - key to zoom out
- Verify zoom caps at 1x and 10x

**Commit Message:** `feat: add keyboard shortcuts for timeline zoom`

---

## Phase 9: Final Testing & Cleanup (Tasks 34-37)

### Task 34: End-to-End Workflow Test (Checkpoint)
**Goal:** Verify complete user workflow works without errors.

**Testing Checklist:**
- [ ] Launch packaged app from `/Applications`
- [ ] Import 3 different video files (different lengths, resolutions)
- [ ] Verify all thumbnails generate
- [ ] Verify proxies created for >1080p videos
- [ ] Drag all 3 clips to timeline
- [ ] Reorder clips (move last to first)
- [ ] Trim first clip from left edge
- [ ] Trim last clip from right edge
- [ ] Move playhead to middle clip
- [ ] Split middle clip with T key (now have 4 clips)
- [ ] Play through entire timeline
- [ ] Verify playback is smooth and in correct order
- [ ] Export timeline
- [ ] Verify progress bar updates
- [ ] Open exported video in QuickTime
- [ ] Verify exported video contains all 4 clips in correct order
- [ ] Verify audio is present and synced
- [ ] Verify trim points are respected

**Files to Modify:**
- `README.md` (add testing notes)

**Notes:** Document any issues found. Do not proceed if critical bugs exist.

**Commit Message:** `test: complete end-to-end workflow verification`

---

### Task 35: Remove Debug Logging and Console Statements
**Goal:** Clean up all development logging for production.

**Files to Review and Modify:**
- All `.tsx`, `.ts` files
- All `.rs` files in `src-tauri/src/`

**Requirements:**
- Remove all `console.log`, `console.debug` statements
- Keep `console.error` and `console.warn` for actual errors
- Remove any debug UI elements (test buttons, debug panels)
- Remove commented-out code blocks
- Clean up unused imports
- Ensure no sensitive data is logged (file paths are okay)

**Testing:**
- Run full workflow
- Open browser DevTools console
- Verify no unnecessary logs appear
- Verify errors still show meaningful messages

**Commit Message:** `chore: remove debug logging and clean up code`

---

### Task 36: Add Error Boundaries and Graceful Error Handling
**Goal:** Prevent app crashes from unhandled errors.

**Files to Create:**
- `src/components/ErrorBoundary.tsx`

**Files to Modify:**
- `src/App.tsx` (wrap with ErrorBoundary)
- All major components (add try-catch where needed)

**Requirements:**
- React Error Boundary component that catches rendering errors
- Show friendly error message instead of blank screen
- "Reload App" button to recover
- Log errors to console for debugging
- Add try-catch blocks around:
  - FFmpeg operations
  - File I/O operations
  - Canvas rendering
  - State updates
- Show toast notifications for non-critical errors
- Never crash silently

**Testing:**
- Simulate error (import invalid file)
- Verify error boundary catches it
- Verify user can recover
- Test each error case has proper handling

**Commit Message:** `feat: add error boundaries and improve error handling`

---

### Task 37: Update README with Complete Documentation
**Goal:** Document how to build, run, and use the app.

**Files to Modify:**
- `README.md`

**Requirements:**
- **Project Overview:** Brief description of ClipForge
- **Prerequisites:** 
  - Node.js version
  - Rust version
  - FFmpeg installation instructions
- **Setup Instructions:**
  ```bash
  npm install
  npm run tauri dev  # Development
  npm run tauri build  # Production
  ```
- **Using the App:**
  - How to import videos
  - How to edit timeline
  - Keyboard shortcuts reference
  - How to export
- **Packaging:**
  - Where to find built `.app`
  - How to distribute
- **Troubleshooting:**
  - FFmpeg not found
  - Import errors
  - Export errors
- **Known Limitations:**
  - Small gaps during clip transitions
  - MVP features only
- **Architecture Overview:**
  - Tech stack
  - File structure
  - Key components

**Commit Message:** `docs: add comprehensive README with setup and usage instructions`

---

## Phase 10: Final Build & Submission (Tasks 38-40)

### Task 38: Create Production Build
**Goal:** Build final packaged app for submission.

**Commands to Run:**
```bash
# Clean previous builds
rm -rf src-tauri/target/release/bundle

# Create production build
npm run tauri build

# Verify output
ls -lh src-tauri/target/release/bundle/macos/
```

**Testing:**
- Copy `ClipForge.app` to clean location
- Test on your Mac with full workflow
- Verify no dev dependencies required
- Verify app icon is correct
- Verify window title and size
- Check app signature (if applicable)

**Files to Create:**
- `CHANGELOG.md` (document features in v0.1.0)

**Commit Message:** `build: create production build v0.1.0`

---

### Task 39: Record Demo Video
**Goal:** Create 3-5 minute demo showing all features.

**Demo Script:**
1. **Intro (0:00-0:20)**
   - Launch ClipForge from Applications
   - Show empty workspace

2. **Import (0:20-0:50)**
   - Click Import Video
   - Select 3 video files
   - Show thumbnails appear in media library
   - Show high-res video proxy toast

3. **Timeline Editing (0:50-2:30)**
   - Drag clips to timeline
   - Reorder clips
   - Trim clips from both edges
   - Split clip with T key
   - Delete a clip

4. **Preview Playback (2:30-3:30)**
   - Move playhead with click
   - Scrub timeline
   - Press spacebar to play
   - Show smooth playback through multiple clips
   - Use arrow keys to navigate

5. **Export (3:30-4:30)**
   - Click Export button
   - Choose filename
   - Show progress bar
   - Click "Open in Finder"
   - Open in QuickTime and play result

6. **Outro (4:30-5:00)**
   - Show keyboard shortcuts help (?)
   - Highlight key features
   - Show it's a 24-hour MVP

**Requirements:**
- Screen recording at 1080p
- Clear audio narration (or text overlays)
- Show all major features
- Highlight smooth performance
- Upload to YouTube or Google Drive
- Add link to README

**Commit Message:** `docs: add demo video link to README`

---

### Task 40: Final Pre-Submission Check
**Goal:** Ensure all submission requirements are met.

**Checklist:**
- [ ] GitHub repository is public
- [ ] README.md is complete and clear
- [ ] `ClipForge.app` is uploaded to GitHub Releases
- [ ] Demo video link is in README
- [ ] Build instructions are tested
- [ ] All commits have descriptive messages
- [ ] No sensitive data in repository
- [ ] `.gitignore` excludes build artifacts and temp files
- [ ] License file included (if required)
- [ ] All MVP requirements from PRD are met:
  - [ ] Desktop app launches
  - [ ] Video import works
  - [ ] Timeline view works
  - [ ] Video preview works
  - [ ] Trim functionality works
  - [ ] Split functionality works
  - [ ] Export to MP4 works
  - [ ] Built and packaged as native app

**GitHub Release:**
- Create release tag: `v0.1.0-mvp`
- Title: "ClipForge MVP - v0.1.0"
- Description: Brief feature list and installation instructions
- Attach `ClipForge.app` and `ClipForge.dmg`

**Final Commit Message:** `chore: prepare for MVP submission - v0.1.0`

---

## Emergency Fallback Strategies

If you encounter blocking issues, use these fallback approaches:

### If Canvas Timeline is Too Complex:
- **Fallback:** Use DOM-based timeline with CSS transforms
- Replace canvas rendering with div elements for clips
- Still functional, just less performant

### If Real-Time Preview is Broken:
- **Fallback:** Preview current clip only (not full timeline composition)
- Still shows video, just not seamless multi-clip playback
- Better than no preview at all

### If Export Pipeline Fails:
- **Fallback:** Provide FFmpeg command that user can run manually
- Show command in dialog with "Copy to Clipboard" button
- Document in README

### If Packaging Fails:
- **Fallback:** Submit with clear build instructions
- Ensure `npm run tauri build` works
- Provide video proof of it working on your machine

### If Memory Issues Occur:
- **Fallback:** Reduce proxy resolution to 720p
- Limit max clips to 5
- Add warning for low-memory systems

---

## Notes for Cursor

**Parallelization Opportunities:**
- Tasks 6-9 (State & FFmpeg setup) can be done in parallel
- Tasks 10-13 (Media Library) are sequential
- Tasks 14-18 (Timeline Canvas) are sequential
- Tasks 19-22 (Video Preview) can be done in parallel with Tasks 14-18 if needed
- Tasks 23-26 (Timeline Editing) are sequential
- Tasks 27-30 (Export) are sequential
- Tasks 31-33 (Shortcuts) can be done in parallel

**Critical Path:**
1. Packaging first (Tasks 1-3)
2. Foundation (Tasks 4-9)
3. Import pipeline (Tasks 10-13)
4. Timeline OR Preview (Tasks 14-18 OR 19-22)
5. Editing features (Tasks 23-26)
6. Export (Tasks 27-30)
7. Polish & Test (Tasks 31-37)
8. Ship (Tasks 38-40)

**Time Estimates (Rough):**
- Phase 1-2: ~4 hours
- Phase 3-4: ~6 hours
- Phase 5-6: ~6 hours
- Phase 7: ~4 hours
- Phase 8-10: ~4 hours
- **Total: ~24 hours**

**Priority Order if Time Runs Short:**
1. Packaging ✓
2. Import ✓
3. Timeline (basic) ✓
4. Preview (basic) ✓
5. Export ✓
6. Trim
7. Split
8. Everything else is nice-to-have

---

**End of Task Breakdown**
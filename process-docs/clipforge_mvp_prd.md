# ClipForge MVP - Product Requirements Document
**Version:** 1.0  
**Deadline:** Tuesday, October 28th, 10:59 PM CT (24 hours)  
**Platform:** macOS Desktop Application  
**Status:** Hard Gate - Must Pass to Continue

---

## Executive Summary

Build a minimal but functional desktop video editor in 24 hours that proves the core technical loop works: import videos → arrange on timeline → trim clips → export as single video. This is a technical validation milestone focused on demonstrating that video processing, timeline editing, and export work reliably in a packaged desktop app.

**Success Criteria:** A packaged macOS `.app` that can import 3 video files, arrange them on a timeline, trim them by dragging edges, split clips with "T" key, and export as a single concatenated MP4.

---

## Technical Stack

- **Desktop Framework:** Tauri 1.5+ (Rust backend, web frontend)
- **Frontend:** React 18+ with TypeScript
- **Styling:** Tailwind CSS
- **Video Processing:** FFmpeg (via Tauri command shell execution)
- **Timeline Rendering:** HTML5 Canvas API
- **Video Playback:** HTML5 `<video>` element
- **State Management:** React Context or Zustand
- **Build Target:** macOS `.app` bundle

---

## Core User Flow

```
1. Launch ClipForge.app (packaged, not dev mode)
2. Import 2-3 video files (MP4/MOV) via file picker
3. See clips in media library with thumbnails
4. Drag clips onto timeline in desired order
5. Trim clips by dragging left/right edges
6. Split clip at playhead with "T" key
7. Press play to preview full sequence
8. Click "Export" → save as MP4 to disk
9. Verify exported video plays correctly
```

---

## Priority 1: Application Packaging (Build First)

### Requirement
Deliver a working `.app` bundle that launches without requiring dev tools.

### Acceptance Criteria
- Double-click `ClipForge.app` → window opens in <5 seconds
- No terminal/console windows visible
- App works on any macOS 11+ machine without Node/Rust installed
- Window size: 1400x900px minimum, resizable
- Clean app icon (simple design acceptable)

### Technical Details
- Configure `tauri.conf.json` with bundle settings
- Set `bundle.identifier`: `com.clipforge.app`
- Include app icon in `src-tauri/icons/` (use Tauri icon generator)
- Build targets: `["app", "dmg"]`
- Test packaged app by copying to `/Applications` and launching from Finder

### Build Commands
```bash
npm run tauri dev      # Development
npm run tauri build    # Production build
```

Output: `src-tauri/target/release/bundle/macos/ClipForge.app`

---

## Priority 2: Video Import

### Requirement
User can add video files to the project via file picker.

### Acceptance Criteria
- "Import Video" button opens file picker
- Supports: `.mp4`, `.mov`, `.webm` extensions
- Multiple files can be selected at once
- Files >1080p automatically scaled to 1080p proxy (with warning toast)
- Imported files appear in media library panel

### Technical Details
- Use Tauri's `dialog::FileDialogBuilder` API
- Filter extensions: `.add_filter("Video", &["mp4", "mov", "webm"])`
- Store file metadata in React state
- Create 1080p proxy files in temp directory for >1080p sources:
  ```bash
  ffmpeg -i input.mp4 -vf "scale=-1:1080" -c:v libx264 -preset ultrafast -crf 28 -c:a copy proxy.mp4
  ```

### Error Handling
- File doesn't exist: Show error toast
- Unsupported format: Show error toast
- Permission denied: Show error toast

---

## Priority 3: Media Library Panel

### Requirement
Visual sidebar showing all imported clips.

### Acceptance Criteria
- Left sidebar, 200px wide
- Each clip displays:
  - Thumbnail image (first frame)
  - Filename
  - Duration (MM:SS format)
- Clips are draggable to timeline
- Scrollable if >6 clips

### Technical Details
- Extract thumbnail with FFmpeg: 
  ```bash
  ffmpeg -i input.mp4 -ss 00:00:01 -vframes 1 thumb.jpg
  ```
- Store thumbnails in Tauri's `app_data_dir`
- Get duration with ffprobe:
  ```bash
  ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 input.mp4
  ```
- Use native drag API or `react-beautiful-dnd`

---

## Priority 4: Canvas-Based Timeline

### Requirement
Visual timeline where clips can be arranged, trimmed, and split.

### Acceptance Criteria
- Horizontal timeline with time ruler (shows seconds/minutes)
- Single video track
- Clips render as rectangles with filename text overlay
- Red vertical playhead shows current time position
- Zoom controls: "+" and "-" buttons (1x, 2x, 5x zoom)
- Timeline scrolls horizontally when content exceeds viewport
- Click timeline to move playhead
- Drag playhead to scrub

### Canvas Specifications
- Timeline canvas: 100% width, 150px height
- Clip height: 80px
- Time ruler: 30px at top
- Playhead: 2px wide, red (#FF0000)
- Clips snap to each other with 10px tolerance

### Timeline State Model
```typescript
interface TimelineClip {
  id: string;
  sourceFile: string;           // Path to source video (or proxy)
  sourceDuration: number;        // Total duration of source file
  timelineStart: number;         // When clip starts on timeline (seconds)
  trimStart: number;             // Seconds trimmed from beginning
  trimEnd: number;               // Seconds trimmed from end
}

// Effective duration = sourceDuration - trimStart - trimEnd
```

### Performance Target
- 60fps rendering with 10 clips on timeline
- Canvas updates only on state change, not continuous render

---

## Priority 5: Drag and Drop Timeline Editing

### Requirement
Clips from media library can be added to timeline and reordered.

### Acceptance Criteria
- Drag clip from library → drop on timeline → clip appears
- Clips append to end by default
- Clips can be dragged to reorder positions
- Visual feedback during drag (ghost/shadow effect)
- Clips cannot overlap (push adjacent clips if needed)

### Technical Details
- Calculate insert position based on mouse X coordinate + zoom level
- Reorder logic: remove from old position, insert at new position
- Update `timelineStart` values for all affected clips

---

## Priority 6: Non-Destructive Trimming

### Requirement
Adjust visible portion of clips without modifying source files.

### Acceptance Criteria
- Hover over clip edge → cursor changes to resize (`ew-resize`)
- Drag left edge → adjusts clip start (increases `trimStart`)
- Drag right edge → adjusts clip end (increases `trimEnd`)
- Minimum clip duration: 0.5 seconds
- Trimming updates clip width visually on timeline
- Source files remain unmodified

### Trim Calculation
```typescript
// When dragging left edge
trimStart = Math.min(Math.max(0, newTrimStart), sourceDuration - trimEnd - 0.5);

// When dragging right edge  
trimEnd = Math.min(Math.max(0, newTrimEnd), sourceDuration - trimStart - 0.5);

// Effective duration
const duration = sourceDuration - trimStart - trimEnd;
```

---

## Priority 7: Split Clip (Command-T)

### Requirement
Cut a clip at the playhead position into two separate clip instances (iMovie-style).

### Acceptance Criteria
- Press "T" key when playhead is over a clip → clip splits
- Creates two new clip instances on timeline
- No gap between split clips
- Split respects existing trim values
- Both resulting clips can be trimmed independently

### Split Logic
```typescript
// Playhead at time X over clipA
const splitTime = playheadTime - clipA.timelineStart;

// Create clip1 (left portion)
const clip1 = {
  ...clipA,
  id: generateId(),
  trimEnd: clipA.trimEnd + (clipA.sourceDuration - clipA.trimStart - clipA.trimEnd - splitTime)
};

// Create clip2 (right portion)
const clip2 = {
  ...clipA,
  id: generateId(),
  timelineStart: playheadTime,
  trimStart: clipA.trimStart + splitTime
};

// Replace clipA with [clip1, clip2]
```

### Edge Cases
- Playhead not over any clip: Do nothing
- Playhead at clip start/end (<0.1s from edge): Do nothing

---

## Priority 8: Video Preview Player

### Requirement
Real-time preview showing timeline composition as if exported.

### Acceptance Criteria
- Video player displays current frame at playhead position
- Play button starts sequential playback from playhead
- Pause button stops playback
- Plays through all clips in timeline order
- Audio plays in sync with video
- Stops automatically at end of timeline
- Time display shows "current / total" (e.g., "00:15 / 02:30")

### Implementation Strategy (Memory-Safe)
Use sequential clip playback with single video element:

```typescript
// 1. Determine active clip at playhead time
const activeClip = clips.find(clip => 
  playheadTime >= clip.timelineStart && 
  playheadTime < clip.timelineStart + clip.effectiveDuration
);

// 2. Load active clip into video element
videoElement.src = activeClip.sourceFile;

// 3. Seek to correct position within clip
const offsetInClip = playheadTime - activeClip.timelineStart;
videoElement.currentTime = activeClip.trimStart + offsetInClip;

// 4. On 'timeupdate': update playhead position
// 5. On 'ended': load next clip and continue playback
```

### Memory Optimization
- Only ONE video element (reused for all clips)
- Do NOT preload multiple clips
- Clear previous source before loading next
- Call `video.pause()` and `video.load()` between clips

### Known Limitation (Acceptable)
- Small gap (~100ms) when transitioning between clips due to browser video element loading
- No crossfades or transitions (hard cuts only)

---

## Priority 9: Timeline Playback Controls

### Requirement
Basic transport controls for preview playback.

### UI Elements
- Play/Pause toggle button
- Playhead scrubbing (drag red line)
- Click timeline to jump playhead
- Time display: "00:00 / 05:23"

### Keyboard Shortcuts
- **Spacebar**: Play/Pause toggle
- **T**: Split clip at playhead
- **Left Arrow**: Move playhead back 1 second
- **Right Arrow**: Move playhead forward 1 second
- **Delete/Backspace**: Delete selected clip from timeline

---

## Priority 10: Export to MP4

### Requirement
Render timeline to a single concatenated video file.

### Acceptance Criteria
- "Export" button in top-right corner
- Opens save dialog for user to choose filename/location
- Exports all clips in timeline order
- Respects trim points (only visible portions)
- Output format: MP4 (H.264 video, AAC audio)
- Output resolution: Source resolution (maintains original)
- Progress bar shows 0-100% completion
- "Open in Finder" button appears when complete
- Successfully exported video plays in QuickTime Player

### Export Pipeline

**Step 1: Process Each Clip**
```bash
ffmpeg -i input.mp4 \
  -ss {trimStart} \
  -to {sourceDuration - trimEnd} \
  -c:v libx264 -preset fast -crf 23 \
  -c:a aac -b:a 128k \
  -y segment_001.mp4
```

**Step 2: Concatenate Segments**
```bash
# Create filelist.txt
file 'segment_001.mp4'
file 'segment_002.mp4'
file 'segment_003.mp4'

# Concatenate
ffmpeg -f concat -safe 0 -i filelist.txt \
  -c copy \
  -y output.mp4
```

### Tauri Command Structure
```rust
#[tauri::command]
async fn export_video(
    clips: Vec<ClipData>,
    output_path: String,
    window: tauri::Window
) -> Result<String, String> {
    // 1. Create temp directory for segments
    // 2. Process each clip with FFmpeg (trim)
    // 3. Create concat filelist
    // 4. Run FFmpeg concat
    // 5. Emit progress events to frontend
    // 6. Clean up temp files
    // 7. Return success/error message
}
```

### Progress Tracking
- Parse FFmpeg stderr for `time=00:00:05.23`
- Calculate: `(processedSeconds / totalDuration) * 100`
- Emit Tauri events to update frontend progress bar

### Error Handling
- FFmpeg not found: Show installation instructions
- Disk full: Show space required vs available
- Permission denied: Show error dialog
- FFmpeg crash: Display stderr output

---

## UI Layout Specification

```
┌─────────────────────────────────────────────────────────┐
│  ClipForge MVP                      [_] [□] [X]          │
├─────────────────────────────────────────────────────────┤
│  [Import Video]                            [Export]      │
├──────────┬──────────────────────────────────────────────┤
│          │                                                │
│  Media   │         Video Preview (16:9)                  │
│  Library │            800x450px                          │
│          │                                                │
│  ┌─────┐ │                                                │
│  │Clip1│ │      [Black letterbox if needed]              │
│  │ 1:23│ │                                                │
│  └─────┘ │                                                │
│  ┌─────┐ │   [◄◄] [►/❚❚] [►►]    00:00 / 05:23          │
│  │Clip2│ │                                                │
│  │ 2:45│ │                                                │
│  └─────┘ │                                                │
│          │                                                │
├──────────┴────────────────────────────────────────────── ┤
│  Timeline                           [+] [-] Zoom: 1x     │
│  ┌────────────────────────────────────────────────────── ┤
│  │ 0s    5s    10s   15s   20s   25s   30s              │
│  ├────────────────────────────────────────────────────── ┤
│  │ [===Clip1===]  [==Clip2==] [====Clip3====]           │
│  │       ▲ Playhead                                      │
│  └────────────────────────────────────────────────────── ┘
└─────────────────────────────────────────────────────────┘

similar to iMovie but simpler
```

### Dimensions
- Window: 1400x900px minimum, resizable
- Media Library: 200px wide, left sidebar
- Video Preview: 800x450px (16:9 aspect), centered
- Timeline: Full width, 200px height, bottom panel

### Color Palette
- Background: `#1a1a1a` (dark gray)
- Panels: `#2a2a2a`
- Text: `#ffffff`
- Accent: `#3b82f6` (blue)
- Playhead: `#ef4444` (red)
- Clip fill: `#4b5563` (gray)
- Clip border: `#6b7280`
- Hover states: 10% lighter than base color

---

## Memory & Performance Requirements

### Memory Safety (Critical - Low RAM Machine)
- Maximum 3 video elements in memory at once
- Clear unused video sources immediately after clip transitions
- Use 1080p proxies for all >1080p source files
- Store temp files in Tauri's `app_data_dir`, clean up on exit

### Performance Targets
- App launch: <5 seconds
- Timeline rendering: 60fps with 10 clips
- Video preview playback: 30fps minimum
- Export: No crashes, proper progress reporting
- No memory leaks during 15+ minute editing sessions

### Testing Scenarios
- Import 3 clips totaling 5 minutes
- Arrange, trim, and split clips multiple times
- Preview full timeline
- Export final video
- Verify export plays correctly in QuickTime

---

## Out of Scope for MVP

The following features are explicitly NOT required for the 24-hour MVP:

- Screen recording / webcam capture
- Audio-only tracks or separate audio editing
- Text overlays or titles
- Transitions between clips (fades, wipes, etc.)
- Color correction or filters
- Audio volume adjustment
- Multiple video tracks (only 1 track needed)
- Undo/redo functionality
- Auto-save or project files
- Right-click context menus
- Clip renaming in media library
- Clip deletion from media library (only from timeline)
- Export presets or quality options
- Upload to cloud storage
- Windows or Linux builds
- Code signing for distribution

---

## Success Criteria Checklist

The MVP passes if ALL of the following are true:

- [ ] `ClipForge.app` launches from `/Applications` without dev tools
- [ ] Can import 3 MP4 files via file picker
- [ ] All 3 files appear in media library with thumbnails
- [ ] Can drag all 3 clips onto timeline
- [ ] Can trim each clip by dragging edges
- [ ] Can split middle clip with "T" key
- [ ] Timeline now shows 4 clips (split created 2 from 1)
- [ ] Playback preview plays through all 4 clips sequentially
- [ ] Export button creates single MP4 file
- [ ] Exported video plays correctly in QuickTime Player
- [ ] Exported video contains all 4 clips in correct order
- [ ] No crashes during any of the above steps

---

## Delivery Requirements

Submit by Tuesday, October 28th at 10:59 PM CT:

1. **GitHub Repository** with:
   - Complete source code
   - `README.md` with setup instructions
   - Build instructions for creating `.app` bundle

2. **Packaged Application**:
   - `ClipForge.app` uploaded to GitHub Releases or Google Drive
   - Download link in README

3. **Demo Video** (3-5 minutes):
   - Show app launch
   - Import clips
   - Arrange and trim on timeline
   - Split a clip
   - Preview playback
   - Export process
   - Open exported video

---

## Risk Mitigation

### High-Risk Areas
1. **FFmpeg integration**: Test FFmpeg commands in isolation first
2. **Memory management**: Monitor memory usage during development
3. **Export pipeline**: Test export with single clip before multi-clip
4. **Packaging**: Build `.app` early and test on clean system
5. **Video preview**: Sequential playback is simpler than real-time stitching

### Fallback Strategies
- If canvas timeline is too complex: Use DOM-based timeline (less performant but faster to build)
- If real-time preview is broken: Show current clip only (not full timeline)
- If export fails: Provide FFmpeg command for manual export
- If packaging fails: Submit with clear build instructions

---

## Technical Notes

### FFmpeg Installation
Users must have FFmpeg installed. Check on app launch:
```rust
Command::new("ffmpeg")
    .arg("-version")
    .output()
    .map_err(|_| "FFmpeg not found. Please install FFmpeg.")?;
```

If missing, show dialog with installation instructions:
```
brew install ffmpeg
```

### File Path Handling
- Use Tauri's path resolver for cross-platform compatibility
- Store temp files in `app_data_dir()`
- Clean up temp files on app exit or after export

### Error Recovery
- Wrap all FFmpeg calls in try-catch
- Display user-friendly error messages
- Log detailed errors to console for debugging
- Never crash silently - always show what went wrong

---

**End of MVP Requirements Document**
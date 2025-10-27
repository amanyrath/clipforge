# ClipForge

A minimal desktop video editor built with Tauri and React.

## Prerequisites

- Node.js (v18 or higher)
- Rust (latest stable)
- FFmpeg (required for video processing)
  ```bash
  brew install ffmpeg
  ```

## Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run tauri dev
```

## Building the App

```bash
# Create production build
npm run tauri build
```

The built `.app` bundle will be located at:
```
src-tauri/target/release/bundle/macos/ClipForge.app
```

## Testing the Packaged App

After building:

1. Copy the `.app` bundle to your Applications folder:
   ```bash
   cp src-tauri/target/release/bundle/macos/ClipForge.app /Applications/
   ```

2. Launch the app from Finder (not Terminal)
3. Verify:
   - Window opens with correct size (1400x900)
   - Window title displays "ClipForge MVP"
   - App icon appears in dock and window
   - App runs without errors

## Build Output

- macOS `.app` bundle: `src-tauri/target/release/bundle/macos/ClipForge.app`
- DMG installer: `src-tauri/target/release/bundle/dmg/ClipForge.dmg` (if DMG target enabled)

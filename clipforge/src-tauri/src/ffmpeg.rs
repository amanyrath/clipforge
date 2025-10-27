use std::process::Command;
use std::path::Path;

/// Check if FFmpeg is installed and accessible
#[tauri::command]
pub fn check_ffmpeg() -> Result<bool, String> {
    match Command::new("ffmpeg").arg("-version").output() {
        Ok(output) => Ok(output.status.success()),
        Err(_) => Ok(false),
    }
}

/// Get video metadata (duration, resolution, fps)
#[tauri::command]
pub fn get_video_metadata(file_path: String) -> Result<serde_json::Value, String> {
    // Get duration using ffprobe
    let duration_output = Command::new("ffprobe")
        .args(&[
            "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            &file_path
        ])
        .output();

    let duration = match duration_output {
        Ok(output) => {
            String::from_utf8(output.stdout)
                .unwrap_or_default()
                .trim()
                .parse::<f64>()
                .unwrap_or(0.0)
        }
        Err(_) => 0.0,
    };

    // Get video properties
    let properties_output = Command::new("ffprobe")
        .args(&[
            "-v", "error",
            "-select_streams", "v:0",
            "-show_entries", "stream=width,height,r_frame_rate",
            "-of", "default=noprint_wrappers=1:nokey=1",
            &file_path
        ])
        .output();

    let (width, height, fps) = match properties_output {
        Ok(output) => {
            let result = String::from_utf8(output.stdout).unwrap_or_default();
            let lines: Vec<&str> = result.trim().split('\n').collect();
            let w = lines.get(0).and_then(|s| s.parse::<u32>().ok()).unwrap_or(0);
            let h = lines.get(1).and_then(|s| s.parse::<u32>().ok()).unwrap_or(0);
            
            // Parse FPS from fraction format (e.g., "30/1")
            let fps_str = lines.get(2).unwrap_or(&"30/1");
            let fps_value = fps_str
                .split('/')
                .filter_map(|s| s.parse::<f64>().ok())
                .fold(30.0, |acc, val| if acc == 30.0 && val > 0.0 { val } else { acc });

            (w, h, fps_value)
        }
        Err(_) => (0, 0, 30.0),
    };

    Ok(serde_json::json!({
        "duration": duration,
        "width": width,
        "height": height,
        "fps": fps,
        "path": file_path
    }))
}

/// Extract thumbnail from video (frame at 1 second)
#[tauri::command]
pub fn extract_thumbnail(video_path: String, output_path: String) -> Result<String, String> {
    let video_file = Path::new(&video_path);
    if !video_file.exists() {
        return Err(format!("Video file not found: {}", video_path));
    }

    let output = Command::new("ffmpeg")
        .args(&[
            "-i", &video_path,
            "-ss", "00:00:01",
            "-vframes", "1",
            "-q:v", "2",
            &output_path,
            "-y"
        ])
        .output();

    match output {
        Ok(output) if output.status.success() => Ok(output_path),
        Ok(output) => {
            let error = String::from_utf8_lossy(&output.stderr);
            Err(format!("FFmpeg error: {}", error))
        }
        Err(e) => Err(format!("Failed to execute ffmpeg: {}", e)),
    }
}

/// Create a 1080p proxy video from a higher resolution source
#[tauri::command]
pub fn create_proxy_video(input_path: String, output_path: String) -> Result<String, String> {
    let video_file = Path::new(&input_path);
    if !video_file.exists() {
        return Err(format!("Video file not found: {}", input_path));
    }

    let output = Command::new("ffmpeg")
        .args(&[
            "-i", &input_path,
            "-vf", "scale=-1:1080",
            "-c:v", "libx264",
            "-preset", "ultrafast",
            "-crf", "28",
            "-c:a", "copy",
            &output_path,
            "-y"
        ])
        .output();

    match output {
        Ok(output) if output.status.success() => Ok(output_path),
        Ok(output) => {
            let error = String::from_utf8_lossy(&output.stderr);
            Err(format!("FFmpeg error: {}", error))
        }
        Err(e) => Err(format!("Failed to execute ffmpeg: {}", e)),
    }
}

/// Export timeline to a single video file
#[tauri::command]
pub fn export_timeline(clips: Vec<serde_json::Value>, output_path: String) -> Result<String, String> {
    // TODO: Implement full export pipeline
    // For now, just return success if we have clips
    if clips.is_empty() {
        return Err("No clips to export".to_string());
    }

    Ok(format!("Export would write to: {}", output_path))
}


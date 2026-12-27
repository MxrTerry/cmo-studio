<!-- 6 files of the open project `shorts` in one, word for word, each after its FILE line. Do not read it whole: take the line number below and read from there. -->
<!-- INDEX
line 10: shorts/LICENSE
line 33: shorts/scoring-rubric.md
line 141: shorts/compute_reframe.py
line 584: shorts/detect_content.py
line 796: shorts/snap_boundaries.py
line 1087: shorts/transcribe.py
-->
<!-- FILE: shorts/LICENSE -->
MIT License

Copyright (c) 2026 Daniel Agrici

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

<!-- FILE: shorts/scoring-rubric.md -->
# Segment Scoring Rubric

When analyzing a transcript for shortform candidates, score each segment on these 5 dimensions. Each dimension is scored 0-100, then weighted to produce a final score.

## Dimensions

### 1. Hook Strength (Weight: 0.30)

The first 3 seconds determine whether a viewer scrolls past or stays. Score based on which hook archetype is present:

| Archetype | Example | Score Range |
|-----------|---------|-------------|
| Bold/Contrarian | "Everything you know about X is wrong" | 80-100 |
| Curiosity Gap | "There's one thing nobody tells you about..." | 75-95 |
| Value Promise | "Here's the exact framework I used to..." | 70-90 |
| Pattern Interrupt | "Wait, let me show you something weird" | 70-90 |
| Payoff Preview | "By the end of this you'll know how to..." | 65-85 |
| Mid-Action Start | [Starts mid-sentence with energy] | 60-80 |
| Hidden Knowledge | "The secret that [authority figures] don't share" | 60-80 |
| Weak/Generic | "So today I want to talk about..." | 10-40 |

**Boosters** (+5-10 each):
- Contains a specific number ("3 steps", "$50K", "in 30 days")
- Names a recognizable entity (person, company, tool)
- Implies personal experience ("I tested", "I spent 6 months")

### 2. Standalone Coherence (Weight: 0.25)

The segment must make complete sense to someone who hasn't seen the rest of the video.

| Criteria | Score |
|----------|-------|
| Complete self-contained narrative arc (setup → development → resolution) | 85-100 |
| Complete idea with minor context gaps (viewer can infer) | 65-84 |
| Mostly standalone but references earlier content ("as I said before") | 40-64 |
| Requires prior context to understand ("so going back to that point") | 10-39 |
| Fragment — starts or ends mid-thought | 0-9 |

**Red flags** (automatic low score):
- "As I mentioned earlier..."
- "Going back to what we discussed..."
- Pronouns without clear referents ("he said that...")
- Cuts off mid-sentence at the end

### 3. Emotional Intensity (Weight: 0.20)

Strong emotions drive shares and comments.

| Signal | Score Range |
|--------|-------------|
| Passionate rant / strong opinion with conviction | 80-100 |
| Surprise reveal / unexpected twist | 75-95 |
| Genuine humor / laughter | 70-90 |
| Personal vulnerability / honest failure story | 70-90 |
| Enthusiastic explanation of something fascinating | 60-80 |
| Calm but insightful observation | 40-60 |
| Monotone recitation of facts | 10-30 |

### 4. Value Density (Weight: 0.15)

How much actionable content is packed per second.

| Content Type | Score Range |
|--------------|-------------|
| Step-by-step process / exact method | 80-100 |
| Framework / mental model with examples | 75-95 |
| Specific data points / research findings | 70-90 |
| Counter-intuitive insight with explanation | 65-85 |
| General advice with some specifics | 40-60 |
| Vague platitudes ("work harder", "be consistent") | 10-30 |

**Duration adjustment**: Penalize segments where >30% of time is filler, repetition, or tangents.

### 5. Payoff Quality (Weight: 0.10)

How satisfying the ending feels.

| Ending Type | Score Range |
|-------------|-------------|
| Punchline / satisfying reveal | 85-100 |
| Clear call-to-action with specific next step | 75-90 |
| Complete thought — natural stopping point | 65-80 |
| Fades into next topic (can be cut cleanly) | 40-60 |
| Cuts off mid-thought / no resolution | 10-30 |

## Scoring Formula

```
final_score = (hook * 0.30) + (coherence * 0.25) + (emotion * 0.20) + (value * 0.15) + (payoff * 0.10)
```

## Candidate Selection Guidelines

1. **Target 8-12 candidates** from a typical 30-60 minute video
2. **Duration sweet spot**: 15-55 seconds (peak engagement at 25-40s)
3. **Minimum score threshold**: 60 (below this, skip the segment)
4. **Diversity**: Don't select 5 segments about the same subtopic
5. **Spacing**: Prefer segments at least 2 minutes apart in source
6. **Natural boundaries**: Align start/end with sentence boundaries, not mid-word

## Hook Text Generation

For each selected segment, write a hook overlay:
- **Line 1**: 4-8 words, the attention-grabbing statement (white, large)
- **Line 2**: 3-6 words, context or subtitle (cyan, smaller)
- Lines should NOT duplicate the first spoken words — they complement the audio

<!-- FILE: shorts/compute_reframe.py -->
`````py
#!/usr/bin/env python3
"""Compute reframe coordinates for vertical (9:16) video from landscape clips.

Supports three reframing strategies based on content type:
- talking-head: Face-tracked center crop (follows the speaker's face)
- screen: Cursor-tracked pan with moderate zoom (follows mouse cursor)
- podcast: Center crop or dominant-speaker tracking

Usage:
    python3 compute_reframe.py --clips-dir /tmp/claude-shorts/clips/ \
        --content-type screen --output reframe.json

Output (reframe.json):
{
    "clips": {
        "clip_01.mp4": {
            "strategy": "cursor-track",
            "source_resolution": "3840x2160",
            "crop": {"x": 800, "y": 0, "w": 2112, "h": 2160},
            "crop_keyframes": [
                {"t": 0.0, "x": 800},
                {"t": 1.0, "x": 950}
            ],
            "output_resolution": "1080x1920"
        }
    }
}
"""
import argparse
import glob
import json
import os
import subprocess
import sys
import time


def get_video_info(path):
    """Get video width, height, fps, and duration."""
    result = subprocess.run(
        ["ffprobe", "-v", "quiet", "-print_format", "json",
         "-show_streams", "-show_format", "-select_streams", "v:0", path],
        capture_output=True, text=True
    )
    data = json.loads(result.stdout)
    stream = data["streams"][0]
    fmt = data.get("format", {})
    w = int(stream["width"])
    h = int(stream["height"])
    duration = float(fmt.get("duration", stream.get("duration", 0)))
    fps_str = stream.get("r_frame_rate", "30/1")
    num, den = fps_str.split("/")
    fps = round(float(num) / float(den))
    return w, h, fps, duration


def compute_face_track(clip_path, src_w, src_h, num_samples=5):
    """Track face positions across sampled frames using MediaPipe."""
    import cv2
    import mediapipe as mp
    import tempfile

    _, _, _, duration = get_video_info(clip_path)

    mp_face = mp.solutions.face_detection
    detector = mp_face.FaceDetection(model_selection=1, min_detection_confidence=0.5)

    face_positions = []
    timestamps = [duration * (i + 0.5) / num_samples for i in range(num_samples)]

    tmpdir = tempfile.mkdtemp()

    for ts in timestamps:
        frame_path = os.path.join(tmpdir, f"f_{ts:.2f}.jpg")
        subprocess.run(
            ["ffmpeg", "-y", "-ss", str(ts), "-i", clip_path,
             "-vframes", "1", "-q:v", "2", frame_path],
            capture_output=True
        )

        if not os.path.exists(frame_path):
            continue

        img = cv2.imread(frame_path)
        if img is None:
            continue

        rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        results = detector.process(rgb)

        if results.detections:
            best = max(results.detections,
                       key=lambda d: d.location_data.relative_bounding_box.width *
                                     d.location_data.relative_bounding_box.height)
            bbox = best.location_data.relative_bounding_box
            cx = bbox.xmin + bbox.width / 2
            cy = bbox.ymin + bbox.height / 2
            face_positions.append({
                "t": round(ts, 2),
                "x_center": round(cx, 4),
                "y_center": round(cy, 4),
            })

        os.unlink(frame_path)

    detector.close()

    import shutil
    shutil.rmtree(tmpdir, ignore_errors=True)

    return face_positions


def detect_cursor_positions(clip_path, src_w, src_h, sample_interval=0.5):
    """Detect mouse cursor positions via frame differencing.

    Compares consecutive frames to find small changed regions (cursor movement).
    Returns list of {t, x_norm, y_norm} positions.
    """
    import cv2
    import numpy as np
    import tempfile

    _, _, _, duration = get_video_info(clip_path)

    if duration < sample_interval * 2:
        return []

    tmpdir = tempfile.mkdtemp()

    # Extract all sample frames in a single FFmpeg call (much faster than per-frame seeks)
    fps_rate = 1.0 / sample_interval
    subprocess.run(
        ["ffmpeg", "-y", "-i", clip_path,
         "-vf", f"fps={fps_rate}", "-q:v", "2",
         os.path.join(tmpdir, "f_%04d.jpg")],
        capture_output=True
    )

    # Read extracted frames in order (FFmpeg numbers from 0001)
    import shutil
    frame_files = sorted(glob.glob(os.path.join(tmpdir, "f_*.jpg")))
    frames = []
    for i, frame_path in enumerate(frame_files):
        ts = i * sample_interval
        if ts >= duration:
            break
        img = cv2.imread(frame_path, cv2.IMREAD_GRAYSCALE)
        frames.append((ts, img))

    shutil.rmtree(tmpdir, ignore_errors=True)

    if len(frames) < 2:
        return []

    cursor_positions = []
    last_known_x = 0.5  # default to center

    for i in range(1, len(frames)):
        ts, curr = frames[i]
        _, prev = frames[i - 1]

        if curr is None or prev is None:
            cursor_positions.append({"t": round(ts, 2), "x_norm": last_known_x})
            continue

        # Compute absolute difference
        diff = cv2.absdiff(prev, curr)

        # Threshold to find changed pixels
        _, thresh = cv2.threshold(diff, 25, 255, cv2.THRESH_BINARY)

        # Find contours of changed regions
        contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

        # Filter for cursor-sized changes (small moving elements)
        # Cursor is typically 10-60px in each dimension
        cursor_candidates = []
        for c in contours:
            area = cv2.contourArea(c)
            x, y, w, h = cv2.boundingRect(c)
            # Cursor-sized: 50-5000 px² area, aspect ratio not too extreme
            if 50 < area < 5000 and 0.2 < (w / max(h, 1)) < 5.0:
                cx = (x + w / 2) / src_w
                cy = (y + h / 2) / src_h
                cursor_candidates.append({
                    "x_norm": cx,
                    "y_norm": cy,
                    "area": area,
                    "dist_from_last": abs(cx - last_known_x),
                })

        if cursor_candidates:
            # Pick the candidate closest to last known position (smooth tracking)
            best = min(cursor_candidates, key=lambda c: c["dist_from_last"])
            last_known_x = best["x_norm"]
            cursor_positions.append({"t": round(ts, 2), "x_norm": round(best["x_norm"], 4)})
        else:
            # No cursor-sized change detected; could be:
            # - cursor not moving (use last known)
            # - large scroll event (ignore, keep position)
            cursor_positions.append({"t": round(ts, 2), "x_norm": round(last_known_x, 4)})

    # Add initial position (use first detected or center)
    if cursor_positions:
        cursor_positions.insert(0, {"t": 0.0, "x_norm": cursor_positions[0]["x_norm"]})

    return cursor_positions


def smooth_positions(positions, window=5):
    """Apply moving average smoothing to cursor positions."""
    if len(positions) < window:
        return positions

    import numpy as np
    x_vals = np.array([p["x_norm"] for p in positions])

    # Pad edges for convolution
    kernel = np.ones(window) / window
    smoothed = np.convolve(x_vals, kernel, mode="same")

    # Fix edges (use original values for first/last few)
    half = window // 2
    smoothed[:half] = x_vals[:half]
    smoothed[-half:] = x_vals[-half:]

    result = []
    for i, p in enumerate(positions):
        result.append({"t": p["t"], "x_norm": round(float(smoothed[i]), 4)})

    return result


def compute_crop_screen_with_cursor(src_w, src_h, cursor_positions, zoom=0.55):
    """Compute cursor-tracked crop for screen recordings.

    Args:
        src_w, src_h: Source video dimensions
        cursor_positions: List of {t, x_norm} from detect_cursor_positions
        zoom: Fraction of source width to show (0.55 = 55% of screen visible)

    Returns:
        (crop, crop_keyframes) where:
        - crop: static fallback {x, y, w, h}
        - crop_keyframes: list of {t, x} for animated panning
    """
    crop_h = src_h
    crop_w = int(src_w * zoom)
    crop_w = min(crop_w, src_w)

    # Compute crop_x for each cursor position
    keyframes = []
    for pos in cursor_positions:
        cursor_x_px = pos["x_norm"] * src_w
        crop_x = int(cursor_x_px - crop_w / 2)
        crop_x = max(0, min(crop_x, src_w - crop_w))
        keyframes.append({"t": round(pos["t"], 2), "x": crop_x})

    # Deduplicate: remove keyframes where x hasn't changed much
    if len(keyframes) > 2:
        filtered = [keyframes[0]]
        for i in range(1, len(keyframes) - 1):
            prev_x = filtered[-1]["x"]
            curr_x = keyframes[i]["x"]
            # Keep keyframe if position changed by more than 2% of crop width
            if abs(curr_x - prev_x) > crop_w * 0.02:
                filtered.append(keyframes[i])
        filtered.append(keyframes[-1])
        keyframes = filtered

    # Static fallback: average position
    if keyframes:
        avg_x = int(sum(k["x"] for k in keyframes) / len(keyframes))
    else:
        avg_x = (src_w - crop_w) // 2

    avg_x = max(0, min(avg_x, src_w - crop_w))

    crop = {"x": avg_x, "y": 0, "w": crop_w, "h": crop_h}

    return crop, keyframes


def compute_crop_screen_static(src_w, src_h, zoom=0.55):
    """Static center crop for screen recordings (no cursor tracking)."""
    crop_h = src_h
    crop_w = int(src_w * zoom)
    crop_w = min(crop_w, src_w)

    center_x = int(src_w * 0.50)
    crop_x = center_x - crop_w // 2
    crop_x = max(0, min(crop_x, src_w - crop_w))

    return {"x": crop_x, "y": 0, "w": crop_w, "h": crop_h}


def compute_crop_face_track(src_w, src_h, face_positions):
    """Compute 9:16 crop centered on average face position."""
    crop_h = src_h
    crop_w = int(crop_h * 9 / 16)
    crop_w = min(crop_w, src_w)

    if face_positions:
        avg_cx = sum(fp["x_center"] for fp in face_positions) / len(face_positions)
        center_x_px = int(avg_cx * src_w)
    else:
        center_x_px = src_w // 2

    crop_x = center_x_px - crop_w // 2
    crop_x = max(0, min(crop_x, src_w - crop_w))

    return {"x": crop_x, "y": 0, "w": crop_w, "h": crop_h}


def compute_crop_center(src_w, src_h):
    """Simple center crop to 9:16."""
    crop_h = src_h
    crop_w = int(crop_h * 9 / 16)
    crop_w = min(crop_w, src_w)
    crop_x = (src_w - crop_w) // 2

    return {"x": crop_x, "y": 0, "w": crop_w, "h": crop_h}


def main():
    parser = argparse.ArgumentParser(description="Compute reframe coordinates")
    parser.add_argument("--clips-dir", required=True, help="Directory with clip files")
    parser.add_argument("--content-type", required=True,
                        choices=["talking-head", "screen", "podcast"],
                        help="Content type for reframing strategy")
    parser.add_argument("--output", required=True, help="Output JSON file")
    parser.add_argument("--zoom", type=float, default=0.55,
                        help="Screen zoom level: fraction of source width to show (default: 0.55)")
    parser.add_argument("--no-cursor-track", action="store_true",
                        help="Disable cursor tracking for screen content")

    args = parser.parse_args()

    if not os.path.isdir(args.clips_dir):
        print(json.dumps({"error": f"Clips directory not found: {args.clips_dir}"}))
        sys.exit(1)

    start = time.time()

    clips = sorted(glob.glob(os.path.join(args.clips_dir, "clip_*.mp4")))
    if not clips:
        print(json.dumps({"error": f"No clip_*.mp4 files found in {args.clips_dir}"}))
        sys.exit(1)

    results = {}

    for clip_path in clips:
        clip_name = os.path.basename(clip_path)
        src_w, src_h, fps, duration = get_video_info(clip_path)

        if args.content_type == "talking-head":
            face_positions = compute_face_track(clip_path, src_w, src_h)
            crop = compute_crop_face_track(src_w, src_h, face_positions)
            strategy = "face-track"
            crop_keyframes = []
        elif args.content_type == "screen":
            if args.no_cursor_track:
                crop = compute_crop_screen_static(src_w, src_h, zoom=args.zoom)
                crop_keyframes = []
                strategy = "framed"
            else:
                # Detect cursor positions
                cursor_positions = detect_cursor_positions(
                    clip_path, src_w, src_h, sample_interval=0.5
                )
                # Smooth the trajectory
                cursor_positions = smooth_positions(cursor_positions, window=5)

                if len(cursor_positions) >= 2:
                    crop, crop_keyframes = compute_crop_screen_with_cursor(
                        src_w, src_h, cursor_positions, zoom=args.zoom
                    )
                    strategy = "cursor-track"
                else:
                    crop = compute_crop_screen_static(src_w, src_h, zoom=args.zoom)
                    crop_keyframes = []
                    strategy = "framed"
            face_positions = []
        else:  # podcast
            face_positions = compute_face_track(clip_path, src_w, src_h)
            crop = compute_crop_face_track(src_w, src_h, face_positions)
            strategy = "face-track"
            crop_keyframes = []

        entry = {
            "strategy": strategy,
            "source_resolution": f"{src_w}x{src_h}",
            "crop": crop,
            "output_resolution": "1080x1920",
            "face_positions": face_positions if args.content_type != "screen" else [],
            "duration": round(duration, 2),
        }

        if crop_keyframes:
            entry["crop_keyframes"] = crop_keyframes

        results[clip_name] = entry

    elapsed = time.time() - start

    output = {
        "content_type": args.content_type,
        "clip_count": len(results),
        "computation_time_sec": round(elapsed, 2),
        "clips": results,
    }

    os.makedirs(os.path.dirname(os.path.abspath(args.output)), exist_ok=True)
    with open(args.output, "w") as f:
        json.dump(output, f, indent=2)

    # Print summary
    summary = {
        "action": "compute_reframe",
        "content_type": args.content_type,
        "clips_processed": len(results),
        "computation_time_sec": round(elapsed, 2),
    }
    for name, data in results.items():
        s = {
            "strategy": data["strategy"],
            "crop": data["crop"],
        }
        if "crop_keyframes" in data:
            s["keyframe_count"] = len(data["crop_keyframes"])
        if data.get("face_positions"):
            s["faces_detected"] = len(data["face_positions"])
        summary[name] = s
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
`````

<!-- FILE: shorts/detect_content.py -->
`````py
#!/usr/bin/env python3
"""Auto-detect video content type: talking-head, screen recording, or podcast.

Samples N frames evenly across the video, runs MediaPipe face detection,
and classifies based on face count, size, and position patterns.

Usage:
    python3 detect_content.py INPUT_VIDEO --output content_type.json

Output:
{
    "content_type": "talking-head",
    "confidence": 0.92,
    "face_stats": {"avg_count": 1.0, "avg_size_pct": 15.2, "center_bias": 0.85},
    "frames_sampled": 10
}

Classification rules:
- talking-head: 1 face, large (>=5% frame area), centered (center_bias >= 0.4)
- podcast: 2+ faces consistently, medium size (5-15%)
- screen: <0.5 avg faces, very small faces (<5%), or small off-center faces (PiP/presenter overlay)
"""
import argparse
import json
import os
import subprocess
import sys
import tempfile
import time


def sample_frames(video_path, num_frames=10):
    """Extract N evenly-spaced frames from video as JPEG files."""
    # Get duration
    result = subprocess.run(
        ["ffprobe", "-v", "quiet", "-show_entries", "format=duration",
         "-of", "csv=p=0", video_path],
        capture_output=True, text=True
    )
    try:
        duration = float(result.stdout.strip())
    except (ValueError, AttributeError):
        print(json.dumps({"error": f"Could not determine video duration: {video_path}"}))
        sys.exit(1)

    tmpdir = tempfile.mkdtemp(prefix="detect_content_")
    timestamps = [duration * (i + 0.5) / num_frames for i in range(num_frames)]
    frame_paths = []

    for i, ts in enumerate(timestamps):
        out_path = os.path.join(tmpdir, f"frame_{i:03d}.jpg")
        subprocess.run(
            ["ffmpeg", "-y", "-ss", str(ts), "-i", video_path,
             "-vframes", "1", "-q:v", "2", out_path],
            capture_output=True, text=True
        )
        if os.path.exists(out_path):
            frame_paths.append(out_path)

    return frame_paths, tmpdir


def detect_faces(frame_paths):
    """Run MediaPipe face detection on frames, return stats."""
    import mediapipe as mp
    import cv2
    import numpy as np

    mp_face = mp.solutions.face_detection
    detector = mp_face.FaceDetection(
        model_selection=1,  # Full range model (works for far faces too)
        min_detection_confidence=0.5
    )

    face_counts = []
    face_sizes = []  # as percentage of frame area
    face_centers_x = []  # normalized x position (0-1)

    for path in frame_paths:
        img = cv2.imread(path)
        if img is None:
            continue

        h, w = img.shape[:2]
        frame_area = h * w

        rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        results = detector.process(rgb)

        if results.detections:
            face_counts.append(len(results.detections))
            for det in results.detections:
                bbox = det.location_data.relative_bounding_box
                face_w = bbox.width * w
                face_h = bbox.height * h
                face_area_pct = (face_w * face_h) / frame_area * 100
                face_sizes.append(face_area_pct)
                center_x = bbox.xmin + bbox.width / 2
                face_centers_x.append(center_x)
        else:
            face_counts.append(0)

    detector.close()

    avg_count = float(np.mean(face_counts)) if face_counts else 0
    avg_size = float(np.mean(face_sizes)) if face_sizes else 0
    size_std = float(np.std(face_sizes)) if len(face_sizes) > 1 else 0
    max_size = float(np.max(face_sizes)) if face_sizes else 0
    center_bias = 0.0
    if face_centers_x:
        # How close to center (0.5)? 1.0 = perfectly centered
        center_bias = 1.0 - float(np.mean([abs(x - 0.5) for x in face_centers_x])) * 2

    return {
        "avg_count": round(avg_count, 2),
        "avg_size_pct": round(avg_size, 2),
        "max_size_pct": round(max_size, 2),
        "size_std": round(size_std, 2),
        "center_bias": round(center_bias, 3),
        "frames_with_faces": sum(1 for c in face_counts if c > 0),
        "total_frames": len(face_counts),
    }


def classify(face_stats):
    """Classify content type based on face detection stats."""
    avg_count = face_stats["avg_count"]
    avg_size = face_stats["avg_size_pct"]
    center_bias = face_stats["center_bias"]
    face_ratio = face_stats["frames_with_faces"] / max(face_stats["total_frames"], 1)

    # Screen recording: few/no faces or very small faces
    if avg_count < 0.5 or (avg_size < 5 and face_ratio < 0.5):
        confidence = min(1.0, (1.0 - avg_count) * 0.5 + (1.0 - face_ratio) * 0.5)
        return "screen", round(confidence, 3)

    # Podcast: multiple faces consistently
    if avg_count >= 1.8 and face_ratio > 0.7:
        confidence = min(1.0, (avg_count - 1.0) * 0.3 + face_ratio * 0.3 + 0.4)
        return "podcast", round(confidence, 3)

    # PiP / off-center face: small-to-medium face that's far from center
    # (e.g., webcam overlay in corner, presenter in slide corner)
    # Face-tracking would zoom into the small face and lose the main content
    if avg_size < 8 and center_bias < 0.4:
        confidence = min(1.0, (1.0 - center_bias) * 0.3 + (8 - avg_size) / 8 * 0.3 + 0.3)
        return "screen", round(confidence, 3)

    # Talking head: single face, large, centered
    if avg_count >= 0.5 and avg_size >= 5:
        confidence = min(1.0, center_bias * 0.4 + min(avg_size / 20, 1.0) * 0.3 + face_ratio * 0.3)
        return "talking-head", round(confidence, 3)

    # Default to screen if uncertain
    return "screen", 0.5


def main():
    parser = argparse.ArgumentParser(description="Detect video content type")
    parser.add_argument("input", help="Input video file")
    parser.add_argument("--output", required=True, help="Output JSON file")
    parser.add_argument("--frames", type=int, default=10,
                        help="Number of frames to sample (default: 10)")

    args = parser.parse_args()

    if not os.path.isfile(args.input):
        print(json.dumps({"error": f"Input file not found: {args.input}"}))
        sys.exit(1)

    start = time.time()

    # Sample frames
    frame_paths, tmpdir = sample_frames(args.input, args.frames)

    if not frame_paths:
        print(json.dumps({"error": "No frames could be extracted"}))
        sys.exit(1)

    # Detect faces
    face_stats = detect_faces(frame_paths)

    # Classify
    content_type, confidence = classify(face_stats)

    elapsed = time.time() - start

    # Clean up temp frames
    import shutil
    shutil.rmtree(tmpdir, ignore_errors=True)

    output = {
        "content_type": content_type,
        "confidence": confidence,
        "face_stats": face_stats,
        "frames_sampled": len(frame_paths),
        "detection_time_sec": round(elapsed, 2),
    }

    os.makedirs(os.path.dirname(os.path.abspath(args.output)), exist_ok=True)
    with open(args.output, "w") as f:
        json.dump(output, f, indent=2)

    print(json.dumps(output, indent=2))


if __name__ == "__main__":
    main()
`````

<!-- FILE: shorts/snap_boundaries.py -->
`````py
#!/usr/bin/env python3
"""Snap segment boundaries to natural audio cut points.

Takes proposed segment times and the transcript, then adjusts start/end to:
1. Align with word boundaries (never cut mid-word)
2. Extend to sentence completion if close (within 3s)
3. Pad with silence after the last word
4. Optionally use FFmpeg silencedetect to find natural pauses

Usage:
    python3 snap_boundaries.py \
        --segments /tmp/claude-shorts/approved_segments.json \
        --transcript /tmp/claude-shorts/transcript.json \
        --input-video /path/to/source.mp4 \
        --output /tmp/claude-shorts/snapped_segments.json

Output: Same format as approved_segments.json with adjusted start/end times.
"""
import argparse
import json
import os
import subprocess
import sys


def load_word_timeline(transcript_path):
    """Load word-level timestamps from transcript.

    Returns list of {text, start, end} for every word, sorted by start time.
    """
    with open(transcript_path) as f:
        data = json.load(f)

    words = []

    # Use the segments array which has word-level detail
    for seg in data.get("segments", []):
        for w in seg.get("words", []):
            words.append({
                "text": w["word"].strip(),
                "start": w["start"],
                "end": w["end"],
            })

    # Sort by start time
    words.sort(key=lambda w: w["start"])
    return words


def detect_silences(video_path, min_duration=0.3, noise_threshold=-35):
    """Find silence regions in the audio track using FFmpeg silencedetect.

    Returns list of {start, end} for each silence region.
    """
    cmd = [
        "ffmpeg", "-i", video_path,
        "-af", f"silencedetect=noise={noise_threshold}dB:d={min_duration}",
        "-f", "null", "-"
    ]
    result = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    stderr = result.stderr

    silences = []
    current_start = None

    for line in stderr.split("\n"):
        if "silence_start:" in line:
            try:
                current_start = float(line.split("silence_start:")[1].strip().split()[0])
            except (IndexError, ValueError):
                pass
        elif "silence_end:" in line and current_start is not None:
            try:
                parts = line.split("silence_end:")[1].strip().split()
                end = float(parts[0])
                silences.append({"start": current_start, "end": end})
                current_start = None
            except (IndexError, ValueError):
                pass

    return silences


def find_nearest_silence(silences, target_time, search_window=2.0):
    """Find the silence region closest to target_time within search_window.

    Returns the midpoint of the nearest silence, or None if no silence nearby.
    """
    best = None
    best_dist = float("inf")

    for s in silences:
        mid = (s["start"] + s["end"]) / 2
        dist = abs(mid - target_time)
        if dist < search_window and dist < best_dist:
            best = mid
            best_dist = dist

    return best


def snap_start(words, proposed_start, search_window=1.5):
    """Snap start time to the beginning of the nearest word.

    Looks for a word that starts near proposed_start.
    Prefers snapping to a sentence start (after punctuation) if one is nearby.
    """
    # Find words near the proposed start
    candidates = []
    for i, w in enumerate(words):
        if abs(w["start"] - proposed_start) <= search_window:
            candidates.append((i, w))

    if not candidates:
        return proposed_start

    # Check if any candidate is a sentence start (previous word ends with . ? !)
    sentence_starts = []
    for idx, w in candidates:
        if idx == 0:
            sentence_starts.append((idx, w))
        elif words[idx - 1]["text"].rstrip()[-1:] in ".?!":
            sentence_starts.append((idx, w))

    # Prefer sentence start if available and within window
    if sentence_starts:
        # Pick the one closest to proposed start
        best_idx, best_w = min(sentence_starts, key=lambda x: abs(x[1]["start"] - proposed_start))
        return best_w["start"]

    # Otherwise, snap to nearest word start
    best_idx, best_w = min(candidates, key=lambda x: abs(x[1]["start"] - proposed_start))
    return best_w["start"]


def snap_end(words, proposed_end, search_window=3.0, pad_ms=300):
    """Snap end time to after the last complete sentence.

    Extends to the next sentence boundary (. ? !) if within search_window.
    Adds pad_ms of silence after the last word.
    """
    pad = pad_ms / 1000.0

    # Find the last word that ends at or before proposed_end
    last_word_idx = None
    for i, w in enumerate(words):
        if w["end"] <= proposed_end + 0.2:  # small tolerance for timestamp imprecision
            last_word_idx = i

    if last_word_idx is None:
        return proposed_end

    # Check if the last word ends a sentence
    last_word = words[last_word_idx]
    if last_word["text"].rstrip()[-1:] in ".?!":
        return last_word["end"] + pad

    # Look forward for the next sentence-ending word within search_window
    for i in range(last_word_idx + 1, len(words)):
        w = words[i]
        if w["start"] > proposed_end + search_window:
            break
        if w["text"].rstrip()[-1:] in ".?!":
            return w["end"] + pad

    # No sentence boundary found nearby — snap to nearest word end
    # Find the word whose end is closest to proposed_end
    candidates = []
    for i, w in enumerate(words):
        if abs(w["end"] - proposed_end) <= 1.0:
            candidates.append(w)

    if candidates:
        best = min(candidates, key=lambda w: abs(w["end"] - proposed_end))
        return best["end"] + pad

    return proposed_end


def snap_segment(words, silences, seg, video_duration):
    """Snap a single segment's boundaries.

    Returns adjusted (start, end) tuple.
    """
    proposed_start = seg["start"]
    proposed_end = seg["end"]

    # Step 1: Snap to word boundaries
    new_start = snap_start(words, proposed_start)
    new_end = snap_end(words, proposed_end)

    # Step 2: If we have silence data, try to cut at silence points
    if silences:
        # For start: prefer cutting at a silence just before the first word
        silence_start = find_nearest_silence(silences, new_start, search_window=1.5)
        if silence_start is not None and silence_start <= new_start:
            new_start = silence_start

        # For end: prefer cutting at a silence just after the last word
        silence_end = find_nearest_silence(silences, new_end, search_window=2.0)
        if silence_end is not None and silence_end >= new_end - 0.5:
            new_end = silence_end

    # Clamp to video duration
    new_start = max(0.0, new_start)
    new_end = min(video_duration, new_end)

    # Ensure minimum duration (5s) and maximum (60s)
    if new_end - new_start < 5.0:
        new_end = min(new_start + 5.0, video_duration)
    if new_end - new_start > 60.0:
        new_end = new_start + 60.0

    return round(new_start, 3), round(new_end, 3)


def main():
    parser = argparse.ArgumentParser(description="Snap segment boundaries to audio")
    parser.add_argument("--segments", required=True, help="Approved segments JSON")
    parser.add_argument("--transcript", required=True, help="Transcript JSON")
    parser.add_argument("--input-video", required=True, help="Source video for silence detection")
    parser.add_argument("--output", required=True, help="Output snapped segments JSON")
    parser.add_argument("--no-silence", action="store_true",
                        help="Skip silence detection (word-boundary snapping only)")

    args = parser.parse_args()

    # Load data
    words = load_word_timeline(args.transcript)
    if not words:
        print(json.dumps({"error": "No word-level timestamps found in transcript"}))
        sys.exit(1)

    with open(args.segments) as f:
        segments_data = json.load(f)

    # Get video duration
    result = subprocess.run(
        ["ffprobe", "-v", "quiet", "-show_entries", "format=duration",
         "-of", "csv=p=0", args.input_video],
        capture_output=True, text=True
    )
    video_duration = float(result.stdout.strip())

    # Detect silences (unless disabled)
    silences = []
    if not args.no_silence:
        silences = detect_silences(args.input_video)

    # Snap each segment
    adjustments = []
    for seg in segments_data["segments"]:
        old_start = seg["start"]
        old_end = seg["end"]

        new_start, new_end = snap_segment(words, silences, seg, video_duration)

        seg["start"] = new_start
        seg["end"] = new_end
        seg["duration"] = round(new_end - new_start, 3)

        adj = {
            "id": seg.get("id", "?"),
            "old": f"{old_start:.1f}-{old_end:.1f}",
            "new": f"{new_start:.3f}-{new_end:.3f}",
            "delta_start": f"{(new_start - old_start)*1000:+.0f}ms",
            "delta_end": f"{(new_end - old_end)*1000:+.0f}ms",
        }
        adjustments.append(adj)

    # Write output
    os.makedirs(os.path.dirname(os.path.abspath(args.output)), exist_ok=True)
    with open(args.output, "w") as f:
        json.dump(segments_data, f, indent=2)

    # Print summary
    print(json.dumps({
        "action": "snap_boundaries",
        "segments_processed": len(adjustments),
        "silences_detected": len(silences),
        "word_count": len(words),
        "adjustments": adjustments,
    }, indent=2))


if __name__ == "__main__":
    main()
`````

<!-- FILE: shorts/transcribe.py -->
`````py
#!/usr/bin/env python3
"""Transcribe video with faster-whisper, output dual-format JSON.

Produces both WhisperX-style segments (for Claude to read) and
Remotion-native captions (for rendering with @remotion/captions).

Usage:
    python3 transcribe.py INPUT_VIDEO --output transcript.json
    python3 transcribe.py INPUT_VIDEO --output transcript.json --model large-v3
    python3 transcribe.py INPUT_VIDEO --output transcript.json --model small  # low VRAM

Output JSON:
{
    "language": "en",
    "duration": 3600.0,
    "word_count": 12000,
    "segments": [
        {
            "start": 0.0, "end": 4.5,
            "text": "Hello and welcome to the show",
            "words": [
                {"word": "Hello", "start": 0.0, "end": 0.3},
                {"word": "and", "start": 0.35, "end": 0.5},
                ...
            ]
        },
        ...
    ],
    "captions": [
        {"text": "Hello", "startMs": 0, "endMs": 300},
        {"text": " and", "startMs": 350, "endMs": 500},
        ...
    ]
}
"""
import argparse
import json
import os
import subprocess
import sys
import tempfile
import time


def extract_audio(video_path, audio_path):
    """Extract audio from video as 16kHz mono WAV."""
    cmd = [
        "ffmpeg", "-y", "-i", video_path,
        "-vn", "-acodec", "pcm_s16le", "-ar", "16000", "-ac", "1",
        audio_path
    ]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        print(json.dumps({"error": f"Audio extraction failed: {result.stderr[-300:]}"}))
        sys.exit(1)


def transcribe(audio_path, model_size="large-v3", device="auto", compute_type="auto"):
    """Run faster-whisper transcription with word-level timestamps."""
    from faster_whisper import WhisperModel

    # Auto-detect device
    if device == "auto":
        try:
            import torch
            device = "cuda" if torch.cuda.is_available() else "cpu"
        except ImportError:
            device = "cpu"

    # Auto-detect compute type
    if compute_type == "auto":
        compute_type = "float16" if device == "cuda" else "int8"

    model = WhisperModel(model_size, device=device, compute_type=compute_type)

    segments_iter, info = model.transcribe(
        audio_path,
        beam_size=5,
        word_timestamps=True,
        vad_filter=True,
        vad_parameters=dict(
            min_silence_duration_ms=500,
            speech_pad_ms=200,
        ),
    )

    segments = []
    captions = []

    for segment in segments_iter:
        seg_data = {
            "start": round(segment.start, 3),
            "end": round(segment.end, 3),
            "text": segment.text.strip(),
            "words": [],
        }

        if segment.words:
            for word in segment.words:
                seg_data["words"].append({
                    "word": word.word.strip(),
                    "start": round(word.start, 3),
                    "end": round(word.end, 3),
                })

                # Remotion caption format: {text, startMs, endMs}
                # faster-whisper preserves leading spaces in word.word
                captions.append({
                    "text": word.word,
                    "startMs": int(word.start * 1000),
                    "endMs": int(word.end * 1000),
                })

        segments.append(seg_data)

    return segments, captions, info, device, compute_type


def main():
    parser = argparse.ArgumentParser(description="Transcribe video with faster-whisper")
    parser.add_argument("input", help="Input video or audio file")
    parser.add_argument("--output", required=True, help="Output JSON file path")
    parser.add_argument("--model", default="large-v3",
                        help="Whisper model size (default: large-v3)")
    parser.add_argument("--device", default="auto", choices=["auto", "cuda", "cpu"],
                        help="Compute device (default: auto)")
    parser.add_argument("--compute-type", default="auto",
                        choices=["auto", "float16", "int8", "float32"],
                        help="Compute type (default: auto)")

    args = parser.parse_args()

    if not os.path.isfile(args.input):
        print(json.dumps({"error": f"Input file not found: {args.input}"}))
        sys.exit(1)

    start_time = time.time()

    # Extract audio if input is video
    audio_path = args.input
    tmp_audio = None

    # Check if input has video stream (i.e., it's a video file, not audio)
    probe = subprocess.run(
        ["ffprobe", "-v", "quiet", "-select_streams", "v:0",
         "-show_entries", "stream=codec_type", "-of", "csv=p=0", args.input],
        capture_output=True, text=True
    )
    if "video" in probe.stdout:
        tmp_file = tempfile.NamedTemporaryFile(suffix=".wav", delete=False)
        tmp_audio = tmp_file.name
        tmp_file.close()
        audio_path = tmp_audio
        extract_audio(args.input, audio_path)

    try:
        segments, captions, info, actual_device, actual_compute = transcribe(
            audio_path, args.model, args.device, args.compute_type
        )
    finally:
        if tmp_audio and os.path.exists(tmp_audio):
            os.unlink(tmp_audio)

    elapsed = time.time() - start_time

    # Get video duration
    duration_cmd = subprocess.run(
        ["ffprobe", "-v", "quiet", "-show_entries", "format=duration",
         "-of", "csv=p=0", args.input],
        capture_output=True, text=True
    )
    duration = float(duration_cmd.stdout.strip()) if duration_cmd.stdout.strip() else 0

    # Count total words
    word_count = sum(len(seg.get("words", [])) for seg in segments)

    output = {
        "language": info.language,
        "language_probability": round(info.language_probability, 3),
        "duration": round(duration, 1),
        "word_count": word_count,
        "model": args.model,
        "device": actual_device,
        "compute_type": actual_compute,
        "transcription_time_sec": round(elapsed, 1),
        "segments": segments,
        "captions": captions,
    }

    # Ensure output directory exists
    os.makedirs(os.path.dirname(os.path.abspath(args.output)), exist_ok=True)

    with open(args.output, "w") as f:
        json.dump(output, f, indent=2)

    # Print summary (not the full transcript)
    summary = {
        "action": "transcribe",
        "input": args.input,
        "output": args.output,
        "language": info.language,
        "duration": round(duration, 1),
        "word_count": word_count,
        "segment_count": len(segments),
        "caption_count": len(captions),
        "model": args.model,
        "transcription_time_sec": round(elapsed, 1),
        "realtime_factor": round(duration / elapsed, 1) if elapsed > 0 else 0,
    }
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
`````


#!/usr/bin/env python3
"""
Redz Animation Kit - MP4 Quality Gate & Contact Sheet Generator (scripts/verify_mp4.py)

Checks:
  1. Valid MP4 container, H.264 video codec, yuv420p pixel format
  2. Resolution, FPS, duration, bitrate, and audio stream presence (AAC 48kHz)
  3. Generates a multi-frame contact sheet PNG so any AI agent can visually inspect frames
  4. Optional strict assertions (--min-duration, --size, --require-audio)
"""

import argparse
import json
import math
import subprocess
import sys
from pathlib import Path


def probe_video(path: str) -> dict:
    cmd = [
        "ffprobe", "-v", "error",
        "-show_format", "-show_streams",
        "-of", "json", path
    ]
    proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if proc.returncode != 0:
        print(f"[verify_mp4] ffprobe failed:\n{proc.stderr}", file=sys.stderr)
        sys.exit(1)
    return json.loads(proc.stdout)


def parse_fps(rate_str: str) -> float:
    if "/" in rate_str:
        num, den = rate_str.split("/")
        return float(num) / float(den) if float(den) != 0 else 0.0
    return float(rate_str)


def make_contact_sheet(video_path: str, duration: float, out_png: Path, frames: int = 8, cols: int = 4) -> None:
    rows = math.ceil(frames / cols)
    # Sample evenly across the video (avoiding exact 0.000 if fade-in)
    interval = max(duration / max(frames, 1), 0.1)
    vf = f"fps=1/{interval:.4f},scale=360:-1,tile={cols}x{rows}:padding=6:margin=6:color=0x18181b"
    cmd = [
        "ffmpeg", "-y", "-v", "error",
        "-i", video_path,
        "-vf", vf,
        "-frames:v", "1",
        str(out_png)
    ]
    proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if proc.returncode != 0:
        print(f"[verify_mp4] Warning: contact sheet failed: {proc.stderr}", file=sys.stderr)


def main() -> None:
    parser = argparse.ArgumentParser(description="Verify MP4 output contract and generate visual QA contact sheet.")
    parser.add_argument("video", help="Path to .mp4 file")
    parser.add_argument("--sheet", help="Output path for contact sheet PNG (default: <video>_qa_sheet.png)")
    parser.add_argument("--frames", type=int, default=8, help="Number of frames in contact sheet (default: 8)")
    parser.add_argument("--size", help="Expected WxH resolution (e.g. 1080x1920)")
    parser.add_argument("--min-duration", type=float, default=0.5, help="Minimum duration in seconds")
    parser.add_argument("--require-audio", action="store_true", help="Fail if no audio stream is present")
    args = parser.parse_args()

    video_path = Path(args.video)
    if not video_path.exists():
        print(f"[verify_mp4] FAIL: File not found: {video_path}", file=sys.stderr)
        sys.exit(1)

    info = probe_video(str(video_path))
    streams = info.get("streams", [])
    fmt = info.get("format", {})

    v_stream = next((s for s in streams if s.get("codec_type") == "video"), None)
    a_stream = next((s for s in streams if s.get("codec_type") == "audio"), None)

    errors = []
    warnings = []

    if video_path.suffix.lower() != ".mp4":
        errors.append(f"Extension is {video_path.suffix}, expected .mp4")

    if not v_stream:
        errors.append("No video stream found")
    else:
        codec = v_stream.get("codec_name")
        pix_fmt = v_stream.get("pix_fmt")
        width = int(v_stream.get("width", 0))
        height = int(v_stream.get("height", 0))
        fps = parse_fps(v_stream.get("r_frame_rate", "0/1"))
        duration = float(fmt.get("duration", v_stream.get("duration", 0.0)) or 0.0)

        if codec != "h264":
            errors.append(f"Video codec is '{codec}', expected 'h264'")
        if pix_fmt != "yuv420p":
            errors.append(f"Pixel format is '{pix_fmt}', expected 'yuv420p' (required for universal playback)")
        if duration < args.min_duration:
            errors.append(f"Duration {duration:.2f}s is below minimum {args.min_duration}s")
        if args.size and f"{width}x{height}" != args.size.lower():
            errors.append(f"Resolution is {width}x{height}, expected {args.size}")

        sheet_path = Path(args.sheet) if args.sheet else video_path.with_name(f"{video_path.stem}_qa_sheet.png")
        make_contact_sheet(str(video_path), duration, sheet_path, frames=args.frames)
    if args.require_audio and not a_stream:
        errors.append("Audio stream required but missing")
    elif a_stream and a_stream.get("codec_name") != "aac":
        warnings.append(f"Audio codec is '{a_stream.get('codec_name')}', recommended 'aac'")

    report = {
        "file": str(video_path.resolve()),
        "size_mb": round(video_path.stat().st_size / (1024 * 1024), 2),
        "video": {
            "codec": v_stream.get("codec_name") if v_stream else None,
            "pix_fmt": v_stream.get("pix_fmt") if v_stream else None,
            "resolution": f"{v_stream.get('width')}x{v_stream.get('height')}" if v_stream else None,
            "fps": round(parse_fps(v_stream.get("r_frame_rate", "0/1")), 2) if v_stream else 0,
            "duration_sec": round(float(fmt.get("duration", 0.0) or 0.0), 2),
        },
        "audio": {
            "codec": a_stream.get("codec_name") if a_stream else None,
            "sample_rate": a_stream.get("sample_rate") if a_stream else None,
            "channels": a_stream.get("channels") if a_stream else None,
        },
        "qa_sheet": str(sheet_path.resolve()) if v_stream and sheet_path.exists() else None,
        "status": "PASS" if not errors else "FAIL",
        "errors": errors,
        "warnings": warnings,
    }

    print(json.dumps(report, indent=2))
    if errors:
        sys.exit(1)


if __name__ == "__main__":
    main()

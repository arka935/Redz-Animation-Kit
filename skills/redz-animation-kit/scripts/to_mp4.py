#!/usr/bin/env python3
"""
Redz Animation Kit - Universal MP4 Normalizer (scripts/to_mp4.py)

Converts ANY animation skill output into one strict, social-ready MP4 standard:
  - Container: MP4 with +faststart
  - Video:     H.264 (libx264), yuv420p, CRF 18 (or custom), even dimensions
  - Audio:     AAC 192k, 48 kHz, stereo, EBU R128 loudness normalized (-14 LUFS)

Supported inputs:
  - Video files (.mp4, .mov, .webm, .mkv, .avi, .gif)
  - Image frame sequences (directory of PNG/JPG frames or printf pattern like frames/frame_%05d.png)
  - Optional external audio track (--audio mix.wav) to mux or replace audio
"""

import argparse
import glob
import os
import shutil
import subprocess
import sys
from pathlib import Path

ASPECT_PRESETS = {
    "9:16": (1080, 1920),
    "16:9": (1920, 1080),
    "1:1": (1080, 1080),
    "4:5": (1080, 1350),
    "2k-vertical": (1440, 2560),
    "4k": (3840, 2160),
}


def run_cmd(cmd: list[str]) -> None:
    print(f"[to_mp4] Running: {' '.join(cmd)}")
    proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if proc.returncode != 0:
        print("[to_mp4] FFmpeg error:\n" + proc.stderr, file=sys.stderr)
        sys.exit(proc.returncode)


def has_audio_stream(media_path: str) -> bool:
    cmd = [
        "ffprobe", "-v", "error", "-select_streams", "a",
        "-show_entries", "stream=codec_type", "-of", "csv=p=0", media_path
    ]
    proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    return bool(proc.stdout.strip())


def detect_sequence_pattern(input_path: Path) -> tuple[list[str], bool]:
    """Return ffmpeg input flags and whether input is a frame sequence."""
    if input_path.is_dir():
        for ext in ("png", "jpg", "jpeg", "webp"):
            matches = sorted(glob.glob(str(input_path / f"*.{ext}")))
            if matches:
                return ["-pattern_type", "glob", "-i", str(input_path / f"*.{ext}")], True
        print(f"[to_mp4] Error: No PNG/JPG/WebP frames found in directory: {input_path}", file=sys.stderr)
        sys.exit(1)

    if "%" in str(input_path) or "*" in str(input_path):
        if "*" in str(input_path):
            return ["-pattern_type", "glob", "-i", str(input_path)], True
        return ["-i", str(input_path)], True

    return ["-i", str(input_path)], False


def build_video_filter(preset: str | None, size: str | None, fps: int, fit: str, bg: str) -> str:
    filters = []
    target_w, target_h = None, None
    if preset:
        target_w, target_h = ASPECT_PRESETS[preset]
    elif size:
        w_str, h_str = size.lower().split("x")
        target_w, target_h = int(w_str), int(h_str)

    if target_w and target_h:
        if fit == "cover":
            filters.append(
                f"scale={target_w}:{target_h}:force_original_aspect_ratio=increase,"
                f"crop={target_w}:{target_h}"
            )
        else:
            filters.append(
                f"scale={target_w}:{target_h}:force_original_aspect_ratio=decrease,"
                f"pad={target_w}:{target_h}:(ow-iw)/2:(oh-ih)/2:color={bg}"
            )
    else:
        # Guarantee even dimensions required by yuv420p H.264
        filters.append("scale=trunc(iw/2)*2:trunc(ih/2)*2")

    filters.append(f"fps={fps}")
    filters.append("format=yuv420p")
    return ",".join(filters)


def main() -> None:
    parser = argparse.ArgumentParser(description="Normalize any animation output into standard H.264 MP4.")
    parser.add_argument("input", help="Input video, GIF, frame directory, or frame pattern (e.g. frames/frame_%05d.png)")
    parser.add_argument("-o", "--output", required=True, help="Output .mp4 path")
    parser.add_argument("--audio", help="Optional external audio file (.wav, .mp3, .aac, .m4a) to mux")
    parser.add_argument("--fps", type=int, default=30, help="Target frame rate (default: 30)")
    parser.add_argument("--input-fps", type=int, default=None, help="Input frame rate for image sequences (default: same as --fps)")
    parser.add_argument("--preset", choices=list(ASPECT_PRESETS.keys()), help="Standard aspect ratio preset")
    parser.add_argument("--size", help="Custom WxH resolution (e.g. 1080x1920)")
    parser.add_argument("--fit", choices=["contain", "cover"], default="contain", help="Scaling mode when resizing")
    parser.add_argument("--bg", default="black", help="Letterbox pad color for --fit contain (default: black)")
    parser.add_argument("--crf", type=int, default=18, help="x264 CRF quality (lower = sharper, default: 18)")
    parser.add_argument("--lufs", type=float, default=-14.0, help="Target audio loudness in LUFS (default: -14.0)")
    parser.add_argument("--no-loudnorm", action="store_true", help="Skip EBU R128 loudness normalization")
    parser.add_argument("--silent-track", action="store_true", help="Add silent stereo AAC track if no audio is present")
    args = parser.parse_args()

    if not shutil.which("ffmpeg") or not shutil.which("ffprobe"):
        print("[to_mp4] Error: ffmpeg and ffprobe must be installed and on PATH.", file=sys.stderr)
        sys.exit(1)

    out_path = Path(args.output)
    if out_path.suffix.lower() != ".mp4":
        out_path = out_path.with_suffix(".mp4")
    out_path.parent.mkdir(parents=True, exist_ok=True)

    in_path = Path(args.input)
    in_flags, is_seq = detect_sequence_pattern(in_path)

    cmd = ["ffmpeg", "-y"]
    if is_seq:
        cmd.extend(["-framerate", str(args.input_fps or args.fps)])
    cmd.extend(in_flags)

    source_has_audio = False if is_seq else has_audio_stream(str(in_path))
    add_silent = False

    if args.audio:
        cmd.extend(["-i", args.audio])
    elif not source_has_audio and args.silent_track:
        cmd.extend(["-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=48000"])
        add_silent = True

    vf = build_video_filter(args.preset, args.size, args.fps, args.fit, args.bg)
    cmd.extend(["-vf", vf])

    # Stream mapping
    cmd.extend(["-map", "0:v:0"])
    if args.audio:
        cmd.extend(["-map", "1:a:0"])
    elif source_has_audio:
        cmd.extend(["-map", "0:a:0"])
    elif add_silent:
        cmd.extend(["-map", "1:a:0"])

    # Video encoding (universal H.264 baseline/high compatibility)
    cmd.extend([
        "-c:v", "libx264",
        "-preset", "medium",
        "-crf", str(args.crf),
        "-pix_fmt", "yuv420p",
        "-profile:v", "high",
        "-level:v", "4.2",
        "-movflags", "+faststart",
    ])

    # Audio encoding
    if args.audio or source_has_audio:
        if not args.no_loudnorm:
            cmd.extend(["-af", f"loudnorm=I={args.lufs}:TP=-1.0:LRA=11"])
        cmd.extend(["-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2"])
        if args.audio:
            cmd.append("-shortest")
    elif add_silent:
        cmd.extend(["-c:a", "aac", "-b:a", "128k", "-ar", "48000", "-ac", "2", "-shortest"])
    else:
        cmd.append("-an")

    cmd.append(str(out_path))
    run_cmd(cmd)
    print(f"[to_mp4] Ready: {out_path.resolve()}")


if __name__ == "__main__":
    main()

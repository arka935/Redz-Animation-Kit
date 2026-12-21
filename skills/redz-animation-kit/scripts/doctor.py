#!/usr/bin/env python3
"""
Redz Animation Kit v3.0 - Environment Doctor (scripts/doctor.py)
Checks core MP4 pipeline, JS/Python/3D animation engines, AI asset tools, and zero-ElevenLabs TTS engines.
"""

import json
import shutil
import subprocess
import sys


def check_cmd(name: str, args: list[str] | None = None) -> dict:
    path = shutil.which(name)
    if not path:
        return {"available": False, "path": None, "version": None}
    version = None
    if args:
        try:
            proc = subprocess.run([name, *args], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, timeout=5)
            out = (proc.stdout or proc.stderr).strip().splitlines()
            version = out[0] if out else None
        except Exception:
            version = "unknown"
    return {"available": True, "path": path, "version": version}


def check_pkg(pkg: str) -> bool:
    try:
        __import__(pkg)
        return True
    except ImportError:
        return False


def main() -> None:
    report = {
        "core_required": {
            "ffmpeg": check_cmd("ffmpeg", ["-version"]),
            "ffprobe": check_cmd("ffprobe", ["-version"]),
            "python3": check_cmd("python3", ["--version"]),
        },
        "js_engines": {
            "node": check_cmd("node", ["--version"]),
            "npm": check_cmd("npm", ["--version"]),
            "npx": check_cmd("npx", ["--version"]),
        },
        "python_and_3d_engines": {
            "blender": check_cmd("blender", ["--version"]),
            "manim_cli": check_cmd("manim", ["--version"]),
            "pillow": check_pkg("PIL"),
            "numpy": check_pkg("numpy"),
            "scipy": check_pkg("scipy"),
            "moviepy": check_pkg("moviepy"),
            "playwright": check_pkg("playwright"),
        },
        "ai_voice_tts_zero_elevenlabs": {
            "edge_tts": check_pkg("edge_tts") or bool(shutil.which("edge-tts")),
            "kokoro": check_pkg("kokoro"),
            "chatterbox": check_pkg("chatterbox"),
            "piper": check_cmd("piper", ["--version"])["available"],
        },
        "asset_and_post_tools": {
            "rembg": bool(shutil.which("rembg")) or check_pkg("rembg"),
            "realesrgan_ncnn_vulkan": bool(shutil.which("realesrgan-ncnn-vulkan")),
        },
    }
    print(json.dumps(report, indent=2))
    if not report["core_required"]["ffmpeg"]["available"]:
        print("\n[doctor] CRITICAL: ffmpeg is missing. Install ffmpeg first to enforce unified MP4 output.", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()

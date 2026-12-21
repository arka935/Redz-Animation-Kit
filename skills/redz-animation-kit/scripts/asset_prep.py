#!/usr/bin/env python3
"""
Redz Animation Kit v3.0 - Asset Prep Helper (scripts/asset_prep.py)

Supports:
  - cutout  : Transparent PNG background removal via `rembg` (for sticker/collage/papercraft/2.5D)
  - upscale : 2x/4x AI upscaling via `realesrgan-ncnn-vulkan` or Python Real-ESRGAN (anime or general)
  - check   : Reports whether rembg, Real-ESRGAN, and local ComfyUI are available
"""

import argparse
import json
import shutil
import subprocess
import sys
import urllib.request
from pathlib import Path


def has_pkg(name: str) -> bool:
    try:
        __import__(name)
        return True
    except ImportError:
        return False


def check_comfyui(url: str = "http://127.0.0.1:8188/system_stats") -> bool:
    try:
        with urllib.request.urlopen(url, timeout=1.5) as resp:
            return resp.status == 200
    except Exception:
        return False


def cmd_check() -> None:
    report = {
        "rembg_cli": bool(shutil.which("rembg")),
        "rembg_py": has_pkg("rembg"),
        "realesrgan_ncnn_vulkan": bool(shutil.which("realesrgan-ncnn-vulkan")),
        "realesrgan_py": has_pkg("realesrgan"),
        "comfyui_local_8188": check_comfyui(),
    }
    print(json.dumps(report, indent=2))


def cmd_cutout(src: Path, dst: Path) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    if shutil.which("rembg"):
        subprocess.run(["rembg", "i", str(src), str(dst)], check=True)
    elif has_pkg("rembg"):
        from rembg import remove
        dst.write_bytes(remove(src.read_bytes()))
    else:
        sys.exit("[asset_prep] rembg not installed. Run: pip install rembg[cli]")
    print(f"[asset_prep] Cutout ready: {dst.resolve()}")


def cmd_upscale(src: Path, dst: Path, scale: int, anime: bool) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    model = "realesrgan-x4plus-anime" if anime else "realesrgan-x4plus"
    if shutil.which("realesrgan-ncnn-vulkan"):
        subprocess.run(
            ["realesrgan-ncnn-vulkan", "-i", str(src), "-o", str(dst), "-s", str(scale), "-n", model],
            check=True,
        )
    else:
        sys.exit(
            "[asset_prep] realesrgan-ncnn-vulkan not found on PATH.\n"
            "Install from https://github.com/xinntao/Real-ESRGAN/releases or use ffmpeg lanczos fallback."
        )
    print(f"[asset_prep] Upscaled ready: {dst.resolve()}")


def main() -> None:
    ap = argparse.ArgumentParser(description="Prepare animation assets (rembg cutout, Real-ESRGAN upscale, ComfyUI check).")
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("check", help="Check availability of rembg, Real-ESRGAN, and ComfyUI")

    p_cut = sub.add_parser("cutout", help="Remove background via rembg -> transparent PNG")
    p_cut.add_argument("input", type=Path)
    p_cut.add_argument("-o", "--output", type=Path, required=True)

    p_up = sub.add_parser("upscale", help="Upscale image or frame folder via Real-ESRGAN")
    p_up.add_argument("input", type=Path)
    p_up.add_argument("-o", "--output", type=Path, required=True)
    p_up.add_argument("--scale", type=int, default=2, choices=[2, 4])
    p_up.add_argument("--anime", action="store_true", help="Use anime-optimized Real-ESRGAN model")

    args = ap.parse_args()
    if args.cmd == "check":
        cmd_check()
    elif args.cmd == "cutout":
        cmd_cutout(args.input, args.output)
    elif args.cmd == "upscale":
        cmd_upscale(args.input, args.output, args.scale, args.anime)


if __name__ == "__main__":
    main()

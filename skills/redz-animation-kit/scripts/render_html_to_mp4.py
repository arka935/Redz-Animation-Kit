#!/usr/bin/env python3
"""
Redz Animation Kit v4.0 - Deterministic HTML/Canvas/Three.js/Lottie -> MP4 Renderer.
Supports `window.renderAt(t)` (Boris contract), `window.renderOut(t)`, or `window.R(t)`.
Auto-reads `window.FILM` ({ w, h, fps, duration }) when flags are omitted.

Example:
  python3 scripts/render_html_to_mp4.py index.html out/raw.mp4 --duration 15 --fps 30 --width 540 --height 960 --scale 2 --audio audio/mix.wav
  python3 scripts/render_html_to_mp4.py ps1_scene.html out/raw.mp4 --nearest --out-size 1080x1920
"""
import argparse
import os
import shutil
import subprocess
import sys
import tempfile


def main() -> None:
    ap = argparse.ArgumentParser(description="Render deterministic HTML/Three.js/Canvas page to MP4.")
    ap.add_argument("html", help="Path to HTML entry file")
    ap.add_argument("out", help="Output MP4 path")
    ap.add_argument("--duration", type=float, default=None, help="Total duration in seconds (defaults to window.FILM.duration)")
    ap.add_argument("--fps", type=int, default=None, help="Frame rate (defaults to window.FILM.fps or 30)")
    ap.add_argument("--width", type=int, default=None, help="Viewport width (defaults to window.FILM.w or 540)")
    ap.add_argument("--height", type=int, default=None, help="Viewport height (defaults to window.FILM.h or 960)")
    ap.add_argument("--scale", type=float, default=2.0, help="Device scale factor (default: 2 for crisp supersampling)")
    ap.add_argument("--nearest", action="store_true", help="Use nearest-neighbor upscale (for Pixel Art / MS Paint / PS1 styles)")
    ap.add_argument("--out-size", default=None, help="Optional final output WxH (e.g. 1920x1080 or 1080x1920)")
    ap.add_argument("--audio", help="Optional audio WAV/MP3 path")
    ap.add_argument("--crf", default="18", help="x264 CRF quality (default: 18)")
    a = ap.parse_args()

    if not shutil.which("ffmpeg"):
        sys.exit("[render_html] ffmpeg not found on PATH.")
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        sys.exit("[render_html] playwright not installed. Run: pip install playwright && playwright install chromium")

    tmp = tempfile.mkdtemp(prefix="redz_frames_")
    with sync_playwright() as p:
        browser = p.chromium.launch()
        init_w = a.width or 540
        init_h = a.height or 960
        page = browser.new_page(viewport={"width": init_w, "height": init_h}, device_scale_factor=a.scale)
        page.on("pageerror", lambda err: print(f"[render_html][PAGEERROR] {err}", file=sys.stderr))
        page.goto("file://" + os.path.abspath(a.html), wait_until="networkidle")
        page.wait_for_timeout(300)

        film = page.evaluate("window.FILM || null") or {}
        width = a.width or int(film.get("w", 540))
        height = a.height or int(film.get("h", 960))
        fps = a.fps or int(film.get("fps", 30))
        duration = a.duration if a.duration is not None else float(film.get("duration", 0))
        if duration <= 0:
            browser.close()
            shutil.rmtree(tmp, ignore_errors=True)
            sys.exit("[render_html] --duration is required (or expose window.FILM.duration > 0).")

        if width != init_w or height != init_h:
            page.set_viewport_size({"width": width, "height": height})
            page.wait_for_timeout(150)

        fn_name = page.evaluate(
            "typeof window.renderAt === 'function' ? 'renderAt' : "
            "(typeof window.renderOut === 'function' ? 'renderOut' : "
            "(typeof window.R === 'function' ? 'R' : null))"
        )
        if not fn_name:
            browser.close()
            shutil.rmtree(tmp, ignore_errors=True)
            sys.exit("[render_html] None of window.renderAt(t), window.renderOut(t), or window.R(t) was found.")

        total_frames = int(round(duration * fps))
        for f in range(total_frames):
            page.evaluate(f"(T) => window.{fn_name}(T)", f / fps)
            page.screenshot(path=f"{tmp}/f{f:05d}.jpg", type="jpeg", quality=93)
        browser.close()

    if a.out_size:
        ow, oh = a.out_size.lower().split("x")
        flags = ":flags=neighbor" if a.nearest else ""
        vf = f"scale={ow}:{oh}:in_range=full:out_range=limited{flags},format=yuv420p"
    else:
        vf = "scale=trunc(iw/2)*2:trunc(ih/2)*2:in_range=full:out_range=limited,format=yuv420p"

    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(fps), "-i", f"{tmp}/f%05d.jpg"]
    if a.audio:
        cmd += ["-i", a.audio]
    cmd += [
        "-t", str(duration),
        "-vf", vf,
        "-c:v", "libx264", "-preset", "medium", "-crf", str(a.crf), "-pix_fmt", "yuv420p",
    ]
    if a.audio:
        cmd += ["-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2"]
    cmd += ["-movflags", "+faststart", a.out]
    subprocess.check_call(cmd)
    shutil.rmtree(tmp, ignore_errors=True)
    print(f"[render_html] Ready ({width}x{height}@{fps}fps, {duration}s via {fn_name}): {os.path.abspath(a.out)}")


if __name__ == "__main__":
    main()

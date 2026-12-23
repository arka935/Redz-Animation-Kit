#!/usr/bin/env python3
"""
Redz deterministic HTML animation renderer.

Contract:
  window.FILM = {w, h, fps, duration}
  window.renderAt(t)

HTML is served over localhost so Three.js ES modules and other HTTP resources
can load without file:// module CORS restrictions.
"""

import argparse
import math
import shutil
import subprocess
import sys
import tempfile
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass


def run():
    parser = argparse.ArgumentParser()
    parser.add_argument("html")
    parser.add_argument("out")
    parser.add_argument("--duration", type=float)
    parser.add_argument("--fps", type=int)
    parser.add_argument("--width", type=int)
    parser.add_argument("--height", type=int)
    parser.add_argument("--scale", type=float, default=1.0)
    parser.add_argument("--audio")
    parser.add_argument("--crf", default="18")
    args = parser.parse_args()

    if not shutil.which("ffmpeg"):
        sys.exit("FFmpeg tidak ditemukan.")

    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        sys.exit("Playwright belum terpasang.")

    root = Path(__file__).resolve().parents[3]
    html_file = Path(args.html).resolve()

    try:
        relative_html = html_file.relative_to(root)
    except ValueError:
        sys.exit("HTML harus berada di dalam direktori repository.")

    if not html_file.is_file():
        sys.exit(f"HTML tidak ditemukan: {html_file}")

    audio_file = None
    if args.audio:
        audio_file = Path(args.audio).resolve()
        try:
            audio_file.relative_to(root)
        except ValueError:
            sys.exit("Audio harus berada di dalam direktori repository.")
        if not audio_file.is_file():
            sys.exit("File audio tidak ditemukan.")

    if args.fps and args.fps not in (24, 25, 30, 60):
        sys.exit("FPS harus 24, 25, 30 atau 60.")

    server = ThreadingHTTPServer(
        ("127.0.0.1", 0),
        partial(QuietHandler, directory=str(root))
    )
    server_thread = threading.Thread(target=server.serve_forever, daemon=True)
    server_thread.start()

    port = server.server_address[1]
    page_url = f"http://127.0.0.1:{port}/{relative_html.as_posix()}"
    temp_dir = Path(tempfile.mkdtemp(prefix="redz_frames_"))
    browser = None

    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch()
            page = browser.new_page(
                viewport={
                    "width": args.width or 540,
                    "height": args.height or 960
                },
                device_scale_factor=args.scale
            )

            page.on(
                "pageerror",
                lambda error: print(f"[PAGE ERROR] {error}", file=sys.stderr)
            )

            response = page.goto(
                page_url,
                wait_until="networkidle",
                timeout=120000
            )

            if response and response.status >= 400:
                sys.exit(f"HTML gagal dimuat: HTTP {response.status}")

            page.wait_for_function(
                "() => typeof window.renderAt === 'function'",
                timeout=120000
            )

            page.evaluate("() => document.fonts.ready")

            film = page.evaluate("() => window.FILM || null") or {}

            width = args.width or int(film.get("w", 540))
            height = args.height or int(film.get("h", 960))
            fps = args.fps or int(film.get("fps", 30))
            duration = (
                args.duration
                if args.duration is not None
                else float(film.get("duration", 0))
            )

            if width < 64 or height < 64:
                sys.exit("Ukuran scene terlalu kecil.")
            if duration < 1 or duration > 180:
                sys.exit("Durasi scene harus 1–180 detik.")
            if fps not in (24, 25, 30, 60):
                sys.exit("FPS tidak valid.")

            page.set_viewport_size({"width": width, "height": height})

            page.evaluate(
                """({w, h}) => {
                    if (typeof window.resizeScene === "function") {
                      window.resizeScene(w, h);
                    }
                }""",
                {"w": width, "h": height}
            )

            total_frames = math.ceil(duration * fps)

            print(
                f"[REDZ] Rendering {total_frames} frames "
                f"({width}x{height}, {fps}fps, {duration}s)"
            )

            for frame in range(total_frames):
                time_value = frame / fps

                page.evaluate(
                    """async (t) => {
                        await window.renderAt(t);
                    }""",
                    time_value
                )

                page.screenshot(
                    path=str(temp_dir / f"f{frame:06d}.jpg"),
                    type="jpeg",
                    quality=94
                )

                if frame % max(1, fps * 2) == 0:
                    print(f"[REDZ] Frame {frame}/{total_frames}")

            browser.close()
            browser = None

        output = Path(args.out).resolve()
        output.parent.mkdir(parents=True, exist_ok=True)

        command = [
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-framerate", str(fps),
            "-i", str(temp_dir / "f%06d.jpg")
        ]

        if audio_file:
            command += ["-i", str(audio_file)]

        command += [
            "-t", str(duration),
            "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2:in_range=pc:out_range=tv,format=yuv420p,setsar=1,setparams=range=limited",
            "-c:v", "libx264",
            "-preset", "medium",
            "-crf", str(args.crf),
            "-pix_fmt", "yuv420p",
            "-color_range", "tv"
        ]

        if audio_file:
            command += [
                "-c:a", "aac",
                "-b:a", "192k",
                "-ar", "48000",
                "-ac", "2",
                "-shortest"
            ]
        else:
            command += ["-an"]

        command += ["-movflags", "+faststart", str(output)]

        subprocess.run(command, check=True)

        print(f"[REDZ] MP4 READY: {output}")

    finally:
        if browser:
            browser.close()
        server.shutdown()
        server.server_close()
        shutil.rmtree(temp_dir, ignore_errors=True)


if __name__ == "__main__":
    run()

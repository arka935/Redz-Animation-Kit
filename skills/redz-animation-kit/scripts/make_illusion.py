#!/usr/bin/env python3
"""
Redz Animation Kit v4.0 - Motion-Defined Optical Illusion Generator ("Pause and It Disappears").
Generates a uniform colored dash field where dashes inside a moving silhouette follow
the silhouette motion/optical flow while outside dashes drift steadily.
Includes the mandatory <3% statistical parity check and anti-leak x264 flags (-tune grain, mbtree=0).

Examples:
  python3 scripts/make_illusion.py --demo cat -o out/illusion.mp4 --preset neon --duration 6 --fps 60 --size 1080x1920
  python3 scripts/make_illusion.py --input clip.mp4 -o out/illusion.mp4 --preset paper --fps 60 --size 1080x1920
"""
import argparse
import json
import math
import os
import shutil
import subprocess
import sys
import numpy as np

PRESETS = {
    "neon": {
        "bg": (15, 10, 9),
        "colors": [(255, 220, 40), (220, 60, 255), (80, 255, 140), (255, 120, 60)],
    },
    "paper": {
        "bg": (219, 236, 244),
        "colors": [(34, 34, 42), (48, 62, 210), (140, 90, 45), (55, 115, 70)],
    },
    "gold": {
        "bg": (13, 11, 11),
        "colors": [(60, 195, 255), (85, 215, 255), (40, 155, 225), (140, 230, 255)],
    },
}


def build_demo_masks(shape_name: str, n_frames: int, w: int, h: int):
    """Build deterministic moving silhouette masks + analytic (dx, dy) velocity per frame."""
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    masks = []
    vels = []
    cx_prev, cy_prev = None, None
    r = min(w, h) * 0.22
    for f in range(n_frames):
        t = f / max(1, n_frames - 1)
        cx = w * (0.28 + 0.44 * (0.5 - 0.5 * math.cos(2 * math.pi * t)))
        cy = h * (0.50 + 0.14 * math.sin(4 * math.pi * t))
        if shape_name == "cat":
            body = ((xx - cx) ** 2 + (yy - cy) ** 2) <= (r ** 2)
            ear_l = (yy < cy - r * 0.45) & (yy > cy - r * 1.45) & (np.abs((xx - (cx - r * 0.52)) + 0.35 * (yy - (cy - r * 1.45))) < (yy - (cy - r * 1.45)) * 0.55)
            ear_r = (yy < cy - r * 0.45) & (yy > cy - r * 1.45) & (np.abs((xx - (cx + r * 0.52)) - 0.35 * (yy - (cy - r * 1.45))) < (yy - (cy - r * 1.45)) * 0.55)
            m = body | ear_l | ear_r
        else:
            m = ((xx - cx) ** 2 + (yy - cy) ** 2) <= (r ** 2)
        dx = 0.0 if cx_prev is None else (cx - cx_prev)
        dy = 0.0 if cy_prev is None else (cy - cy_prev)
        cx_prev, cy_prev = cx, cy
        masks.append(m)
        vels.append((dx, dy))
    return masks, vels


def main() -> None:
    ap = argparse.ArgumentParser(description="Generate a motion-defined optical illusion MP4.")
    ap.add_argument("--demo", choices=["cat", "circle"], default="cat", help="Built-in moving silhouette demo")
    ap.add_argument("--input", default=None, help="Optional input video path (requires opencv-python)")
    ap.add_argument("-o", "--output", required=True, help="Output MP4 path")
    ap.add_argument("--preset", choices=list(PRESETS.keys()), default="neon", help="Color preset")
    ap.add_argument("--duration", type=float, default=6.0, help="Duration in seconds (demo mode)")
    ap.add_argument("--fps", type=int, default=60, help="Frames per second (default: 60)")
    ap.add_argument("--size", default="1080x1920", help="Output WxH (default: 1080x1920)")
    ap.add_argument("--seed", type=int, default=42, help="Deterministic RNG seed")
    a = ap.parse_args()

    if not shutil.which("ffmpeg"):
        sys.exit("[make_illusion] ffmpeg not found on PATH.")
    try:
        import cv2
    except ImportError:
        sys.exit("[make_illusion] opencv-python not installed. Run: pip install opencv-python-headless")

    w, h = [int(x) for x in a.size.lower().split("x")]
    preset = PRESETS[a.preset]
    rng = np.random.default_rng(a.seed)

    if a.input:
        cap = cv2.VideoCapture(a.input)
        if not cap.isOpened():
            sys.exit(f"[make_illusion] Cannot open input video: {a.input}")
        dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
        frames_gray = []
        while True:
            ok, fr = cap.read()
            if not ok:
                break
            fr = cv2.resize(fr, (w, h))
            frames_gray.append(cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY))
        cap.release()
        if len(frames_gray) < 2:
            sys.exit("[make_illusion] Input video too short.")
        n_frames = len(frames_gray)
        bg_med = np.median(np.stack(frames_gray[::max(1, n_frames // 20)], axis=0), axis=0).astype(np.uint8)
        masks, flows = [], []
        for i in range(n_frames):
            diff = cv2.absdiff(frames_gray[i], bg_med)
            _, th = cv2.threshold(diff, 22, 255, cv2.THRESH_BINARY)
            th = cv2.morphologyEx(th, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
            masks.append(th > 0)
            if i == 0:
                flows.append(np.zeros((h, w, 2), dtype=np.float32))
            else:
                flows.append(dis.calc(frames_gray[i - 1], frames_gray[i], None))
        vels = None
    else:
        n_frames = int(round(a.duration * a.fps))
        masks, vels = build_demo_masks(a.demo, n_frames, w, h)
        flows = None

    # Uniform dash field (~1% coverage)
    dash_len = max(10, int(round(min(w, h) * 0.015)))
    dash_w = max(4, int(round(min(w, h) * 0.0045)))
    n_dashes = int((w * h * 0.014) / max(1, dash_len * dash_w))
    px = rng.uniform(0, w, size=n_dashes).astype(np.float32)
    py = rng.uniform(0, h, size=n_dashes).astype(np.float32)
    angles = rng.uniform(0, math.pi, size=n_dashes).astype(np.float32)
    c_idx = rng.integers(0, len(preset["colors"]), size=n_dashes)
    colors = [preset["colors"][int(i)] for i in c_idx]

    os.makedirs(os.path.dirname(os.path.abspath(a.output)), exist_ok=True)
    ff_cmd = [
        "ffmpeg", "-y", "-loglevel", "error",
        "-f", "rawvideo", "-vcodec", "rawvideo",
        "-s", f"{w}x{h}", "-pix_fmt", "bgr24", "-r", str(a.fps), "-i", "-",
        "-c:v", "libx264", "-crf", "17", "-tune", "grain",
        "-x264-params", "mbtree=0", "-pix_fmt", "yuv420p",
        "-movflags", "+faststart", a.output,
    ]
    proc = subprocess.Popen(ff_cmd, stdin=subprocess.PIPE)

    sample_ids = set(np.linspace(0, n_frames - 1, min(10, n_frames), dtype=int).tolist())
    parity_diffs = []
    bg_arr = np.array(preset["bg"], dtype=np.uint8)

    for f in range(n_frames):
        mask = masks[f]
        ix = np.clip(px.astype(np.int32), 0, w - 1)
        iy = np.clip(py.astype(np.int32), 0, h - 1)
        inside = mask[iy, ix]

        if flows is not None:
            fl = flows[f]
            dx_in = fl[iy[inside], ix[inside], 0]
            dy_in = fl[iy[inside], ix[inside], 1]
            px[inside] = (px[inside] + dx_in) % w
            py[inside] = (py[inside] + dy_in) % h
        else:
            vx, vy = vels[f]
            px[inside] = (px[inside] + vx) % w
            py[inside] = (py[inside] + vy) % h

        # Outside dashes drift steadily at ~5 px/frame
        px[~inside] = (px[~inside] + 5.0) % w
        py[~inside] = (py[~inside] + 0.8) % h

        # Respawn dashes that cross mask boundary to prevent outline bunching
        ix2 = np.clip(px.astype(np.int32), 0, w - 1)
        iy2 = np.clip(py.astype(np.int32), 0, h - 1)
        crossed = mask[iy2, ix2] != inside
        if np.any(crossed):
            px[crossed] = rng.uniform(0, w, size=int(np.sum(crossed))).astype(np.float32)
            py[crossed] = rng.uniform(0, h, size=int(np.sum(crossed))).astype(np.float32)

        frame = np.empty((h, w, 3), dtype=np.uint8)
        frame[:, :] = bg_arr
        half = dash_len * 0.5
        cos_a = np.cos(angles) * half
        sin_a = np.sin(angles) * half
        for k in range(n_dashes):
            x1 = int(px[k] - cos_a[k])
            y1 = int(py[k] - sin_a[k])
            x2 = int(px[k] + cos_a[k])
            y2 = int(py[k] + sin_a[k])
            cv2.line(frame, (x1, y1), (x2, y2), colors[k], dash_w, lineType=cv2.LINE_AA)

        if f in sample_ids and np.any(mask) and np.any(~mask):
            fg_px = frame[mask]
            bg_px = frame[~mask]
            in_mean = float(np.mean(fg_px))
            out_mean = float(np.mean(bg_px))
            rel = abs(in_mean - out_mean) / max(1.0, out_mean) * 100.0
            parity_diffs.append(rel)

        proc.stdin.write(frame.tobytes())

    proc.stdin.close()
    ret = proc.wait()
    if ret != 0:
        sys.exit(f"[make_illusion] ffmpeg exited with code {ret}")

    max_diff = round(max(parity_diffs), 2) if parity_diffs else 0.0
    status = "PASS" if max_diff < 3.0 else "WARN_PARITY_GT_3PCT"
    print(json.dumps({"status": status, "max_parity_diff_pct": max_diff, "output": os.path.abspath(a.output)}))


if __name__ == "__main__":
    main()

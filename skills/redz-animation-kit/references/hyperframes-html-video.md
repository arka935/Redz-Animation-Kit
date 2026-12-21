---
name: hyperframes-html-video
description: Create deterministic HTML, CSS, JS, and GSAP video compositions or remix footage frame-by-frame using HeyGen HyperFrames. Inspired by heygen-com/hyperframes. Always exports to unified MP4.
---
# HyperFrames HTML Video

Author videos as clean web compositions (`index.html` + CSS + GSAP/Canvas/SVG) and render them deterministically to MP4 with HyperFrames.

## When to Use

- Web-native motion design, UI/app demos, editorial launch videos, HTML/CSS layouts, or remixing existing video clips with frame-accurate overlays and captions.

## Steps

1. **Structure the Composition**:
   - Create a self-contained folder with `index.html`, `style.css`, `timeline.js`, and `cues.json`.
   - Set explicit viewport dimensions matching the target preset (e.g., `1080x1920` or `1920x1080`) with `overflow: hidden` and zero scrollbars.

2. **Drive Everything Deterministically**:
   - Bind animations to a single master timeline (GSAP `gsap.timeline({ paused: true })` scrubbed by time `t`, or `window.__seekTo(t)`).
   - Never rely on wall-clock `setTimeout`, `setInterval`, or unseeded `Math.random()` (use a deterministic PRNG seed so every render is 100% reproducible).

3. **Preview Snapshots Before Full Render**:
   - Lint and capture still frames at key cues (`0s`, hook, midpoint, climax, outro) to verify layout and typography before running a full encode.

4. **Render & Normalize to Unified MP4**:

```bash
npx hyperframes render index.html --output out/raw_hf.mp4
python3 scripts/to_mp4.py out/raw_hf.mp4 -o out/final.mp4 --fps 30
python3 scripts/verify_mp4.py out/final.mp4
```

## Gotchas

- Preload all web fonts (`document.fonts.ready`) and images before frame 0 renders so text never flashes fallback fonts.
- If HyperFrames CLI is not installed in the current environment, capture deterministic frames via headless Playwright stepping `window.__seekTo(frame / fps)` to `frames/frame_%05d.png` and pipe the folder into `scripts/to_mp4.py`.

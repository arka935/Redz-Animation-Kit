---
name: code-cartoon-canvas
description: Draw hand-crafted animated cartoons, explainers, and music-synced clips entirely in code using HTML Canvas 2D and Three.js with boiling lines, hatching, pencil 3D, crayon, lubok, engraving, and beat-locked procedural audio. Inspired by famfamfam/code-cartoon. Always exports to unified MP4.
---
# Code Cartoon Canvas

Create organic, hand-crafted cartoons and music clips drawn frame-by-frame in HTML Canvas / Three.js with tactile paper grain, boiling outlines (animated on twos), and cue-locked sound.

## When to Use

- Sketch/pencil animations, crayon/storybook cartoons, folk/lubok prints, retro halftone collages, coloured-pencil 3D vehicles/scenes, or music/lyric videos synced to a song's beat grid.

## Visual Styles & Palettes

- **Sketch / Ink**: `graphite`, `neon`, `mystic`, `chalk`, `blueprint`, `notebook`, `kraft`, `ink` (boiling lines updated at 12 fps inside a 24 fps timeline).
- **Illustration**: `crayon` (wax texture + marker contour), `lubok` (flat bold fills + ornamental frame), `retro` / `collage` (halftone dots + torn paper).
- **3D & Hybrid**: Coloured-pencil 3D (Three.js geometry with sketchy edge outlines), Glass & Chrome 3D, Engraving (white linework on black), Photo + 3D pop-up book.

## Pipeline

1. **Deterministic Boiling Lines**:
   - Use `24 fps` for authentic cartoon feel; update line-wobble seed every 2 frames (`Math.floor(frame / 2)`) for classic "animated on twos" boil without distracting flicker.
2. **Cue-Locked Timing (`cues.js` / `cues.json`)**:
   - For music clips, detect beats/bars (via Python `scipy`/`librosa` energy peaks or LRC timestamps) and snap scene cuts and lyric reveals directly to the beat grid.
3. **Self-Check for Twitch & Jumps**:
   - Inspect contact sheet frames around every transition cue to catch unintended pops or overlapping strokes.
4. **Unified MP4 Export**:

```bash
python3 scripts/to_mp4.py frames/frame_%05d.png --input-fps 24 --fps 24 --audio audio/mix.wav -o out/final_cartoon.mp4 --preset 9:16 --lufs -15
python3 scripts/verify_mp4.py out/final_cartoon.mp4 --size 1080x1920
```

## Gotchas

- Never use raw `Math.random()` inside the draw loop; it causes chaotic strobing. Always hash `(strokeId, Math.floor(frame / 2))`.
- Keep long music clips split into 10-30s scenes and concatenate them cleanly with FFmpeg before running `scripts/to_mp4.py`.

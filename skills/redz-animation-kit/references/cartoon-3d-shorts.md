---
name: cartoon-3d-shorts
description: Produce viral animated story shorts featuring 2D expressive characters inside a 3D Three.js world rendered via Remotion, with ink outlines, depth-of-field blur, color grading, and ducked sound mix. Inspired by mromidev/claude-animated-shorts. Always exports to unified MP4.
---
# 3D World + 2D Character Story Shorts

Build cinematic animated story shorts combining 2D billboard/cutout characters with a rich 3D Three.js environment inside Remotion (or standalone Three.js frame capture).

## When to Use

- Historical stories, narrative shorts, fables, folklore, or character-driven animated storytelling (`30s - 75s`, `9:16` or `16:9`).

## Visual & Pipeline Rules

1. **Hybrid 2.5D Aesthetic**:
   - Build environments in Three.js (`@remotion/three` or standalone Three.js) with atmospheric fog, warm key light + cool fill light, and subtle depth-of-field/vignette.
   - Render 2D characters as crisp SVG/Canvas sprites with bold ink outlines, simple pose swaps (idle, walk, surprised, talking), and slight squash-and-stretch.

2. **Shot Plan (`story.ts` / `shots.json`)**:
   - Break the story into distinct shots (`2.5s - 5.0s` each): establishing wide, medium character beat, dramatic close-up, reaction cut, and finale.
   - Vary camera framing (dolly-in, crane-up, subtle handheld drift) between consecutive shots so the pacing feels cinematic.

3. **Audio & Ducking**:
   - Generate or import narration, layer ambient bed + procedural SFX on cue, and duck music `-10 dB` under speech using `audio-sfx-sync`.

4. **Stills First, Then Final MP4**:
   - Render 1 still frame per shot first and visually inspect lighting, character scale, and readability.
   - Render full video and pass through the unified MP4 pipeline:

```bash
npx remotion render src/index.ts StoryShort out/raw_short.mp4 --codec=h264
python3 scripts/to_mp4.py out/raw_short.mp4 --audio audio/mix.wav -o out/final_short.mp4 --preset 9:16 --fps 30
python3 scripts/verify_mp4.py out/final_short.mp4 --size 1080x1920 --require-audio
```

## Gotchas

- Set `REMOTION_TMP` to a drive with ample free space when bundling large Three.js assets.
- Avoid jump-cutting between identical camera angles; change focal length or angle by at least 20 degrees between shots.

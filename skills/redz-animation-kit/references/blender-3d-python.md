---
name: blender-3d-python
description: Generate headless 3D animations, product turntables, extruded 3D logos, stylized cel-shaded/toon 3D scenes, camera flythroughs, and Mixamo character animations via Blender Python API (bpy). Always exports to unified MP4.
---
# Blender 3D Python (`bpy`)

Author reproducible 3D scenes, lighting rigs, camera paths, and stylized toon renders completely in Python and render headlessly via Blender CLI to MP4.

## When to Use

- 3D product reveals/turntables, 3D extruded brand logos (e.g., metallic/crimson RedzFlow emblem), cel-shaded anime 3D backgrounds, architectural flythroughs, or physics/rigid-body simulations.

## Steps

1. **Write Self-Contained `scene_blender.py`**:
   - Clear default objects, set render engine (`BLENDER_EEVEE_NEXT` or `BLENDER_EEVEE` for fast crisp motion; `CYCLES` with denoiser for photorealistic products).
   - Set resolution (`1080x1920` for `9:16` or `1920x1080` for `16:9`), `fps = 30`, and output format `PNG` to `frames/frame_`.
   - Build procedural geometry or import `.glb`/`.fbx`, apply 3-point studio lighting + rim light, and keyframe smooth Bezier camera moves (`interpolation = 'BEZIER'`).
2. **Render Still Frame First (Fast QA)**:
   - Render frame 1 and midpoint (`blender -b -P scene_blender.py -- --still 45`) and inspect lighting/framing before rendering all frames.
3. **Render Sequence & Normalize to Unified MP4**:

```bash
blender -b -P scene_blender.py
python3 scripts/to_mp4.py frames/frame_%04d.png --input-fps 30 --fps 30 --audio audio/mix.wav -o out/final_3d.mp4 --preset 9:16
python3 scripts/verify_mp4.py out/final_3d.mp4
```

## Gotchas

- Always render to PNG frames first instead of Blender's built-in FFmpeg container so a crash never loses progress and `scripts/to_mp4.py` guarantees `yuv420p` + `-14 LUFS` audio.

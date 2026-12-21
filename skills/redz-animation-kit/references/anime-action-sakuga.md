---
name: anime-action-sakuga
description: Create programmatic 2D and 2.5D anime action clips, sakuga impact frames, crimson/neon aura VFX, speedlines, sword slash trails, silhouettes, and dramatic logo reveals in Remotion or Canvas. Always exports to unified MP4.
---
# Anime Action & Sakuga VFX

Produce high-impact programmatic anime clips with sharp cel-shading, dynamic camera shake, impact frames, aura flames, particle embers, and dramatic end-card reveals.

## When to Use

- Anime-style brand intros/outros (e.g., RedzFlow crimson-and-black aesthetic), fight choreography clips, power-up sequences, character edits, or dramatic title reveals.

## Sakuga Craft Rules

1. **Timing & Anticipation (Slow -> Snap -> Impact -> Hold)**:
   - Build tension with slow wind/cloth/aura motion (`0% - 40%`), compress into a crisp `4-6` frame anticipation pose, detonate with `2-3` high-contrast black-and-white **impact frames**, then release into a wide energy burst with decaying camera shake.

2. **Signature Anime VFX Layers**:
   - **Silhouettes & Rim Lighting**: Deep obsidian silhouettes (`#09090b`) carved out by razor-sharp crimson (`#dc2626` / `#ef4444`) or electric rim highlights.
   - **Speedlines & Radial Focus**: Procedural radial action lines pulsing around screen edges during surges and strikes.
   - **Slash Arcs & Smears**: Tapered Bezier crescent arcs with bright core (`#ffffff` -> `#ff3b3b`) + additive bloom glow (`globalCompositeOperation = 'lighter'`).
   - **Camera Shake & Chromatic Aberration**: Damped sinusoidal `(dx, dy)` trauma shake paired with `2-6px` RGB channel split on hit frames.
   - **Atmosphere**: Drifting embers, ash particles, heavy wind streaks, and cinematic letterbox bars (`2.35:1` inside `16:9` or full-bleed `9:16`).

3. **Unified MP4 Export**:
   - Render via Remotion (`npx remotion render`) or Python/Canvas frame sequence, mix heavy bass drop + whoosh + sword-ring SFX (`audio-sfx-sync`), then enforce the MP4 contract:

```bash
python3 scripts/to_mp4.py out/raw_anime.mp4 --audio audio/mix.wav -o out/final_anime.mp4 --fps 30 --crf 16 --lufs -14
python3 scripts/verify_mp4.py out/final_anime.mp4 --require-audio
```

## Gotchas

- Use `--crf 16` for dark anime scenes with heavy red gradients/particles so H.264 compression does not cause blocky banding in dark shadows.
- Limit impact frames to 1-3 frames (`33-100ms`) so they feel punchy without causing uncomfortable flashing.

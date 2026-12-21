---
name: viral-video-remixer
description: Analyze any reference video's pacing, scene cut timestamps, aspect ratio, and color palette using FFmpeg, then rebuild an original brand-kit motion graphic or explainer template in code (Remotion or HyperFrames) exported to unified MP4.
---
# Viral Video Remixer & Template Engine

Reverse-engineer what makes a reference video's pacing and rhythm work, then generate a clean, reusable, 100% original brand-kit video template in code.

## When to Use

- When the user shares a reference video and says "bikin gaya editing/pacing kayak gini tapi pakai brand dan konten gw" (remake structure/rhythm, never copy copyrighted content).

## Steps

1. **Extract Pacing & Scene Cuts via FFmpeg**:

```bash
ffmpeg -i reference.mp4 -filter_complex "select='gt(scene,0.32)',showinfo" -f null - 2>&1 | grep pts_time
```

   - Record exact cut timestamps (`cues.json`), shot durations, average shot length (ASL), and hook timing.
2. **Extract Keyframes & Palette**:
   - Run `python3 scripts/verify_mp4.py reference.mp4 --frames 12` to inspect composition, typography hierarchy, and dominant color ratios on the contact sheet.
3. **Rebuild as Parameterized Code Template**:
   - Create a brand-kit config (`brand.json`: colors, fonts, logo, tagline) and build the fresh animation in Remotion, HyperFrames, or `buat-video-ai` (`template-motion.html`) using the extracted beat rhythm.
4. **Normalize & Verify**:

```bash
python3 scripts/to_mp4.py out/raw_remix.mp4 --audio audio/mix.wav -o out/final_remix.mp4 --preset 9:16 --fps 30
python3 scripts/verify_mp4.py out/final_remix.mp4 --size 1080x1920
```

## Gotchas

- Copy only structural pacing, shot rhythm, and layout ergonomics; always write original copy, visuals, and brand assets.

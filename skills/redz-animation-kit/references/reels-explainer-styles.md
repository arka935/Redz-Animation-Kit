---
name: reels-explainer-styles
description: Eleven no-footage vertical Reel explainer animation styles including PS1 low-poly, Minecraft voxel, 3D cartoon what-if, Kurzgesagt flat-vector space, Dan Koe minimal line art, stick figure, 3D map route, exploded view, and animated line graph. Inspired by artemnovitckii/claude-animation-skills. Always exports to unified MP4.
---
# Reels Explainer Styles

Generate high-retention, no-footage vertical (`9:16`) explainer Reels across 11 distinct visual styles using HTML/GSAP/Three.js + HyperFrames or Playwright frame capture, normalized to MP4.

## Style Catalog

Pick one style matching the user's topic:

1. **PS1 Low-Poly 3D (`low-poly`)**: Chunky low-poly Three.js geometry, vertex jitter, subtle dithering/CRT grain, small yellow retro subtitles.
2. **Minecraft Voxel (`voxel`)**: Blocky voxel dioramas, crisp pixel textures, directional sun shadows, bouncy block pop-ins.
3. **3D Cartoon "What-If" (`cartoon-whatif`)**: Stylized 3D Three.js characters/props, slow-motion impact beats, red force ripples/arrows, voiceover-timed captions.
4. **Kurzgesagt Flat-Vector Space (`kurzgesagt`)**: Deep indigo/violet cosmic palette, flat geometric vectors, bold saturated rim glows, smooth orbital easing.
5. **Stick Figure Explainer (`stick-figure`)**: Clean bright canvas, expressive stick characters with oversized faces/props, whip-pan transitions, 1-2 word punchy captions.
6. **Dan Koe Minimal Line Art (`dan-koe`)**: High-contrast monochrome (cream/black or pure black/white), hand-drawn SVG stroke reveal, philosophical pacing.
7. **Minimalistic Graphics (`minimal`)**: Swiss-grid shapes, crisp kinetic typography, high-contrast accent color on dark slate.
8. **3D Map Route (`map-route`)**: Tilted 3D terrain/route path, animated glowing trail, distance/elevation counter HUD, landmark pins.
9. **Exploded View (`exploded-view`)**: Layered 3D or isometric mechanical/product parts separating along an axis with callout leader lines.
10. **Animated Line Graph (`line-graph`)**: Smooth data curve reveal with glowing head marker, milestone callout cards, dynamic Y-axis scaling.
11. **Split-Screen Comparison (`versus`)**: Dual-panel synchronized animation contrasting two concepts, timelines, or stats.

## Workflow

1. **Spec First**: Define a `SPEC` JSON object containing `style`, `title`, `beats[]`, `captions[]`, `palette`, and `duration_sec`.
2. **Safe-Area Enforcement**: Keep all captions and key subjects inside the `9:16` safe zone (`y: 240px..1540px`, `x: 80px..920px`).
3. **Render & Normalize to Unified MP4**:
   - Render via HyperFrames (`npx hyperframes render`) or deterministic Playwright frame capture (`frames/frame_%05d.png`).
   - Mix voiceover + procedural SFX (`audio-sfx-sync`) into `audio/mix.wav`.
   - Run the mandatory MP4 gate:

```bash
python3 scripts/to_mp4.py out/raw_reel.mp4 --audio audio/mix.wav -o out/final_reel.mp4 --preset 9:16 --fps 30
python3 scripts/verify_mp4.py out/final_reel.mp4 --size 1080x1920
```

## Gotchas

- Never dump long paragraphs into Reel captions; split into 1-3 word bursts synced to speech/beat.
- Always check `out/final_reel_qa_sheet.png` to verify no 3D camera clips through geometry or pushes text outside the safe area.

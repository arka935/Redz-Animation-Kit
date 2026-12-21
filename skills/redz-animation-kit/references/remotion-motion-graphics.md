---
name: remotion-motion-graphics
description: Build deterministic motion graphics, promos, SaaS launch videos, B-roll edits, and word-synced captions using Remotion (React + TypeScript). Inspired by haidrrrry/claude-remotion-skill. Always exports to unified MP4.
---
# Remotion Motion Graphics

Create broadcast-grade motion graphics, typography, product demos, and captioned edits in React + TypeScript using Remotion, verified frame-by-frame before delivery.

## When to Use

- Product launches, SaaS promos, kinetic title sequences, B-roll edits, social Reels/Shorts with word-synced captions, or fixing an existing Remotion composition that looks stiff or generic.

## Motion Craft Rules

1. **No Linear Robotic Motion**:
   - Use `spring()` with tuned physics (`damping: 14-20`, `stiffness: 120-200`, `mass: 0.8-1.2`) for snappy UI/card entrances, and `interpolate()` with cubic/expo easing for camera moves.
   - Stagger sibling elements by `3-6` frames so scenes feel choreographed, never popping in all at once.

2. **Visual Polish Layers**:
   - Build depth with layered backgrounds (subtle radial gradient, vignette, animated grid/noise grain at `3-5%` opacity).
   - Maintain strict typographic contrast (bold display headline + clean sans/mono subtitle, >= 4.5:1 contrast).
   - Add micro-motion during holds (slow `1.0 -> 1.04` Ken Burns push, subtle floating parallax) so frames never look dead.

3. **Captions & Sound**:
   - Sync word-level captions to audio timestamps (highlight active word with accent color + subtle scale pop `1.0 -> 1.08`).
   - Pair key transitions with whoosh/pop/riser cues via `audio-sfx-sync`.

## Render & Unified MP4 Pipeline

1. Render raw composition from Remotion:

```bash
npx remotion render src/index.ts MainComp out/raw_remotion.mp4 --codec=h264 --pixel-format=yuv420p
```

2. Normalize and lock to the Redz MP4 Contract:

```bash
python3 scripts/to_mp4.py out/raw_remotion.mp4 -o out/final.mp4 --fps 30 --lufs -14
python3 scripts/verify_mp4.py out/final.mp4
```

3. Inspect `out/final_qa_sheet.png`. If any text clips, overlaps, or looks flat, fix the React component and re-render before delivering.

## Gotchas

- Always wrap media assets with `staticFile()` or verified local paths and use `<OffthreadVideo>` for B-roll footage to avoid frame-decoding flicker.
- Never use CSS transitions (`transition: all 0.3s`) inside Remotion; drive 100% of animation from `useCurrentFrame()`.

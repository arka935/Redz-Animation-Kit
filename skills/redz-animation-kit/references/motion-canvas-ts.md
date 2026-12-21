---
name: motion-canvas-ts
description: Create sleek technical explainers, code walkthroughs, architecture diagrams, and UI flow animations using Motion Canvas (TypeScript generator-based animation timelines). Always exports to unified MP4.
---
# Motion Canvas (TypeScript)

Write clean, generator-based (`yield*`) procedural animations ideal for software engineering explainers, code diffs, system architecture flows, and sleek dark-mode tech videos.

## When to Use

- Explaining APIs, algorithms, Git workflows, AI agent pipelines, code diffs, or sleek vector diagrams where `all()`, `chain()`, and `waitFor()` generator choreography beats manual keyframing.

## Steps

1. **Author Scene (`src/scenes/main.tsx`)**:
   - Use `makeScene2D`, `createRef`, `Code` blocks (with smooth token morphing), `Rect`/`Spline` nodes, and `yield* all(...)` / `yield* chain(...)` for staggered beats.
   - Sync major beats to `waitUntil('cue_name')` markers aligned with `cues.json` and `audio/vo.wav`.
2. **Export Image Sequence & Normalize to Unified MP4**:
   - Export frames from Motion Canvas to `output/project/` and run the mandatory MP4 gate:

```bash
python3 scripts/to_mp4.py output/project/ -o out/final_mc.mp4 --input-fps 30 --fps 30 --audio audio/mix.wav --preset 16:9
python3 scripts/verify_mp4.py out/final_mc.mp4
```

## Gotchas

- Use high-contrast dark surfaces (`#0d1117`) with crisp monospace code (`JetBrains Mono`, `>= 28px`) so code stays legible on mobile screens.

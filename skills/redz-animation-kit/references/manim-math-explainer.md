---
name: manim-math-explainer
description: Create 3Blue1Brown-style mathematical, physics, computer science, algorithm, and data-visualization animations in Python using Manim Community. Normalizes Manim renders to the unified MP4 standard.
---
# Manim Math & Science Explainer

Build crisp, publication-grade animations of equations, geometry, graphs, neural networks, and algorithms using Manim Community (`manim`).

## When to Use

- Math proofs, physics simulations, algorithm visualizations, financial formulas, or technical explainers where precise LaTeX math and geometric transforms shine.

## Steps

1. **Scene Setup (`scene.py`)**:
   - Inherit from `Scene` (or `ThreeDScene` for 3D surfaces/vectors).
   - Set dark, high-contrast background (`#0b0f19`) and limit accent colors to 2-3 semantic hues (e.g., cyan for input, amber for transform, crimson for highlight).
   - For vertical `9:16` Reels, configure `config.pixel_width = 1080`, `config.pixel_height = 1920`, `config.frame_width = 9`, `config.frame_height = 16`.

2. **Clean Pacing**:
   - Use `TransformMatchingTex`, `Create`, `FadeIn`, and `Indicate` with `run_time` tuned to narration beats.
   - Avoid crowded screens: fade out solved steps before introducing the next derivation.

3. **Render & Normalize to Unified MP4**:
   - Render with Manim (`-qh` for 1080p60 or `-qm` for draft preview):

```bash
manim -qh scene.py MainScene
python3 scripts/to_mp4.py media/videos/scene/1080p60/MainScene.mp4 -o out/final_manim.mp4 --fps 30 --preset 16:9
python3 scripts/verify_mp4.py out/final_manim.mp4
```

## Gotchas

- If `latex` is unavailable in the environment, use `Text()` and `MarkupText()` instead of `MathTex()` to avoid TeX compilation errors.
- Always run `scripts/to_mp4.py` on Manim's output so pixel format, audio loudness, and `+faststart` match the rest of the kit.

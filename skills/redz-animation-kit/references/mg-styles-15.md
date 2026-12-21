# 15 Pure-Code Motion Design Styles (mg-styles-15)

Inspired by `Vincentwei1021/mg-styles-15`: 15 distinct broadcast motion-graphic styles drawn 100% in code (SVG, Canvas, WebGL, Three.js, Blender) paired with code-synthesized audio (`scripts/sfx.py`), normalized to MP4.

## Style Selector

1. **Frame-by-Frame / Line Boil**: Hand-crafted wobble updated on twos (`12fps` inside `24fps`), organic ink strokes.
2. **Isometric 2.5D**: Clean architectural/city blocks rising on isometric axes with crisp shadows.
3. **Flat Vector**: Bold geometric dot/shape storytelling with snappy spring easing.
4. **Line Art**: Continuous single-line SVG stroke choreography on minimal editorial canvas.
5. **3D Render (C4D / Blender Soft)**: Pastel soft-body / clay 3D objects with studio rim lighting.
6. **Shape Morph**: Seamless SVG path morphing (`One Shape -> Every Story`) driven by normalized progress.
7. **Sticker Explainer**: Thick white-bordered die-cut stickers popping in with `rembg` cutouts & playful squash.
8. **Cyberpunk HUD / FUI**: Tactical reticles, telemetry readouts, scanlines, glowing cyan/crimson vector grids.
9. **Collage / Cut-out**: Torn-paper editorial magazine cut-outs + halftone dot patterns + stop-motion jitter.
10. **Aurora & Glassmorphism**: Translucent frosted cards over slow fluid mesh-gradient light ribbons.
11. **Geometric Bauhaus**: Primary red/yellow/blue + cream/black grid choreography snapped to strict musical beats.
12. **80s Synthwave / VHS**: Perspective neon grid, sunset horizon, chromatic aberration, tracking-line scan noise.
13. **Pixel Art**: Crisp integer-scaled pixel sprites (`image-rendering: pixelated`), chiptune/blip SFX.
14. **Liquid Motion**: Metaball/gooey SVG filter (`feGaussianBlur` + `feColorMatrix`) droplet splits and merges.
15. **Variety Captions (9:16)**: Punchy Asian/variety-show animated pop-up captions, expressive callout badges, comic sound bursts.

## Unified MP4 Export

Render via `scripts/render_html_to_mp4.py` (or Remotion/Blender), synthesize beat/SFX via `scripts/sfx.py`, then run `scripts/to_mp4.py` + `scripts/verify_mp4.py`.

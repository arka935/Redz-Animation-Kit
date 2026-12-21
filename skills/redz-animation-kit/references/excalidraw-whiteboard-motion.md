# Excalidraw & Sketchy Whiteboard Explainer Motion

Inspired by `excalidraw/excalidraw` + `rough.js`: animate hand-drawn system architectures, mind maps, flowcharts, and whiteboard explainers stroke-by-stroke into MP4.

## Workflow

1. **Author Clean Diagram Data**: Define nodes, arrows, and rough hand-drawn styling (`roughness: 1.4`, `bowing: 1.2`, hachure fill, Virgil/handwriting font) on warm paper (`#faf8f5`) or dark chalkboard (`#121417`).
2. **Progressive Reveal Choreography**:
   - Reveal one node + connector arrow per narration sentence (`cues.json`).
   - Animate arrow paths with `stroke-dashoffset`, bounce node boxes in with subtle overshoot, and pan/zoom a virtual camera across the infinite canvas so viewers always focus on the active concept.
3. **Audio + Unified MP4**:
   - Pair node pops with `key`/`clack`/`whoosh` from `scripts/sfx.py` + VO from `scripts/gen_voice.py`.
   - Render via `scripts/render_html_to_mp4.py` -> `scripts/to_mp4.py` -> `scripts/verify_mp4.py`.

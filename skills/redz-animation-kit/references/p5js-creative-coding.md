---
name: p5js-creative-coding
description: Create algorithmic 2D/WebGL generative animations, flow-field particles, procedural walk cycles, squash-and-stretch physics, weather systems, and audio-reactive visualizers using p5.js and GLSL shaders. Captures deterministically to unified MP4.
---
# p5.js Creative Coding & Shaders

Build hypnotic generative visuals, particle systems, procedural physics, and shader backgrounds in `p5.js` or raw WebGL/GLSL, captured frame-by-frame to MP4.

## When to Use

- Generative art Reels, flow fields, audio-reactive music visualizers, procedural weather (rain, embers, snow), abstract motion backgrounds, or playful physics loops.

## Deterministic Capture Rules

1. **Seed Everything**: Call `randomSeed(42)` and `noiseSeed(42)` inside `setup()`, call `noLoop()`, and expose `window.R(T)` which advances state deterministically and calls `redraw()`.
2. **Audio-Reactive Mode**: Pre-compute RMS/FFT energy envelopes per frame in Python (`numpy`/`scipy`) into `audio_peaks.json` and read `PEAKS[frame]` inside `p5.js` so visuals pulse in perfect sync with the beat.
3. **Capture & Normalize to Unified MP4**:

```bash
python3 scripts/render_html_to_mp4.py sketch.html out/raw_p5.mp4 --duration 12 --fps 30 --audio audio/mix.wav
python3 scripts/to_mp4.py out/raw_p5.mp4 -o out/final_p5.mp4 --preset 9:16 --fps 30
python3 scripts/verify_mp4.py out/final_p5.mp4
```

## Gotchas

- Avoid `millis()` or `frameCount` tied to real-time browser refresh; always derive motion from `T` passed into `window.R(T)`.

---
name: redz-animation-kit
description: All-in-one single-menu programmatic animation and zero-ElevenLabs AI audio studio (/redz-animation-kit). Modular drop-in plugin for all AI agents covering 18 dedicated style guides (Boris S01-S15 dual-engine Three.js/Blender, S16 Blocky Armor and Liquids Shorts in Three.js/Blender, S17 Motion Optical Illusion, S18 3D Cutaway Animation), Astra 5-phase reference-to-code gated workflow, 2 bonus editing kits (talking-head recut, intro edit), 68+ numbered prompt cards, Node.js headless tools (tools/), Python CLI + zero-ElevenLabs AI audio tools (scripts/), and 24 additional animation/design playbooks (coded 3D diorama, mg-styles-15, anidoodle-32, papercraft, anti-AI-slop, buat-video-ai, Remotion, HyperFrames, anime sakuga, Manim, Excalidraw, Lottie, ComfyUI/Real-ESRGAN/rembg). Asks clarifying questions when unclear and always outputs one verified MP4.
---
# Redz Animation Kit (`/redz-animation-kit`)

One single command, `/redz-animation-kit`, that turns a short brief into a finished, verified `.mp4` animation across **all AI agents** (Claude, Gemini, Cursor, Codex, Antigravity) with **dual-engine Three.js / Blender MCP** support and **built-in zero-ElevenLabs AI audio**.

## Step 1: Smart Intake (Ask Only If Unclear)

Check whether these 4 essentials are already in the user's message:

1. **Topic / Story / Goal**: What is the video about?
2. **Visual Style**: Pick from `styles/` (S01-S17) or `references/` (24+ playbooks).
3. **Format & Length**: `9:16` vertical (Shorts/Reels/TikTok), `16:9` landscape (YouTube), or `1:1`; rough duration.
4. **Audio Mode**: Built-in local AI voiceover (ID/EN/JP, zero ElevenLabs) + SFX, SFX-only, user audio, or silent.

**Decision Rule**:

- If key details are missing or ambiguous, ask **1 to 3 short, friendly clarifying questions** with quick numbered choices, then wait.
- If the request is already clear (or the user says "bebas / langsung gas"), pick smart defaults (`9:16`, `30fps`, `15-30s`, Route A Three.js, built-in AI audio) and start immediately.

## Step 2: Pick Engine Route & Check Environment

Run once per session:

```bash
python3 scripts/doctor.py
```

- **Route A (Default / Zero-Install)**: Plain `three.js` / 2D Canvas headless browser rendering via Node (`tools/render.mjs` + `tools/preview.mjs`) OR Python (`scripts/render_html_to_mp4.py`). Works without Blender.
- **Route B (Blender MCP / Headless `bpy`)**: Use when Blender is installed and the user wants EEVEE/Cycles, Mantaflow liquids, or rigid-body physics (`tools/blender-engine.mjs` or `guides/shared-toolkit.md` section K2).
- **Other Engines**: Remotion, HyperFrames, Manim, Motion Canvas, Lottie, p5.js, or Python OpenCV (`scripts/make_illusion.py`).

## Step 3: Lazy-Load Only What This Job Needs

Never load every folder at once. Read ONLY the matching files for the active task:

### Core Guides (`guides/`)

- `guides/production-line.md`: 9-step pipeline (L1 Brief -> L6 1-frame test -> L9 Report).
- `guides/shared-toolkit.md`: Three.js harness (`window.FILM` + `window.renderAt`), Blender MCP rules, captions, SFX, mix.
- `guides/engines-guide.md`: Shipped page engines & Blender cartoon engine guide.
- `guides/ground-rules.md`: Non-negotiables and lessons paid for.
- `guides/B1-talking-head-recut.md`: Waveform-envelope silence recut, 20ms crossfades, click scan, lipsync gate.
- `guides/B2-intro-edit.md`: High-retention intro edits (dark glass cards, `snapOut` easing, 1.05-1.09x punch zooms).
- `guides/reference-to-code-workflow.md`: Astra 5-phase gated workflow for turning reference video clips into original code-generated animations (Analyze -> Motion Test -> Review Loop -> Full Video -> Reusable Engine).

### Dedicated Style Guides (`styles/` - Dual-Engine Three.js & Blender)

| ID | Style | File |
| :--- | :--- | :--- |
| **S01** | Pixel art explainer (Hi-Bit, Bayer 4x4, nearest upscale) | `styles/S01-pixel-art-explainer.md` |
| **S02** | Newspaper collage (broadsheet panels, whip-pans, halftone) | `styles/S02-newspaper-collage.md` |
| **S03** | Flat explainer (2D cut-shading, Inter 800) | `styles/S03-flat-explainer.md` |
| **S04** | MS Paint stick figures (`960x540` x2 nearest) | `styles/S04-ms-paint-stick-figures.md` |
| **S05** | 3D reconstruction (clay tabletop & dark investigation) | `styles/S05-3d-reconstruction.md` |
| **S06** | Low poly shorts (soft retro vertical) | `styles/S06-low-poly-shorts.md` |
| **S07** | 3D cartoon shorts (Three.js toon + ink) | `styles/S07-3d-cartoon-shorts-threejs.md` |
| **S08** | 3D cartoon shorts (Blender EEVEE) | `styles/S08-3d-cartoon-shorts-blender.md` |
| **S09** | Stick stories ("What if you..." 2.0:1 silhouettes) | `styles/S09-stick-stories.md` |
| **S10** | Editorial paper collage (desk boards, pushpins, red string) | `styles/S10-editorial-paper-collage.md` |
| **S11** | PS1-style low-poly film (`16:9`, vertex snap, affine UV) | `styles/S11-ps1-low-poly-film.md` |
| **S12** | PS1-style vertical shorts (`9:16`) | `styles/S12-ps1-vertical-shorts.md` |
| **S13** | Hand-drawn ink and watercolour (10fps boil on 3s) | `styles/S13-hand-drawn-ink-watercolour.md` |
| **S14** | Editorial mind reel (monochrome kinetic print) | `styles/S14-editorial-mind-reel.md` |
| **S15** | Roblox-style story shorts (6-part block avatars) | `styles/S15-roblox-story-shorts.md` |
| **S16** | Blocky Armor Test & Liquids Test Shorts (Three.js + Blender) | `styles/S16-blocky-armor-liquid-shorts.md` |
| **S17** | Motion-defined optical illusion ("Pause and it disappears") | `styles/S17-motion-optical-illusion.md` |
| **S18** | 3D cutaway animation (layer-by-layer reveal, continuous camera, Three.js + Blender) | `styles/S18-3d-cutaway.md` |

### Prompt Libraries (`prompts/`)

- `prompts/boris-prompt-index.md`: 68 numbered shot-card prompts (`P01`-`P68`).
- `prompts/blocky-armor-liquid-prompts.md`: Full Armor Test & Liquids Test viral Short prompts.
- `prompts/optical-illusion-prompts.md`: Full motion-defined optical illusion prompts.
- `prompts/astra-universal-prompts.md`: Astra 5-step universal reference-to-code prompts + Under the Street 3D cutaway case study.

### Additional Specialist Playbooks (`references/`)

- **3D & Design**: `coded-3d-diorama-shorts.md`, `papercraft-popup-diorama.md`, `anti-slop-design-craft.md`, `blender-3d-python.md`, `cartoon-3d-shorts.md`
- **Motion & Art**: `mg-styles-15.md`, `anidoodle-32-styles.md`, `anime-action-sakuga.md`, `code-cartoon-canvas.md`, `reels-explainer-styles.md`, `p5js-creative-coding.md`
- **Frameworks & Web**: `remotion-motion-graphics.md`, `hyperframes-html-video.md`, `motion-canvas-ts.md`, `excalidraw-whiteboard-motion.md`, `svg-lottie-kinetic.md`, `manim-math-explainer.md`
- **Production & Post**: `buat-video-ai.md`, `ai-audio-studio.md`, `storyboard-director.md`, `vocaloid-lyric-mv.md`, `viral-video-remixer.md`, `comfyui-realesrgan-rembg-pipeline.md`

## Step 4: Built-In Audio & Toolchains (`tools/` + `scripts/`)

- **Node.js Toolkit (`tools/`)**: `new.mjs` (scaffold), `preview.mjs` (1-frame proof), `render.mjs` (headless Puppeteer render), `captions.mjs`, `mix.mjs`, `engine.mjs`, `blender-engine.mjs`, plus `tools/starter/`.
- **Python Toolkit (`scripts/`)**: `gen_voice.py` (zero-ElevenLabs AI voiceover + SRT/word timings), `sfx.py` (procedural SFX), `mix_audio.py` (auto-ducking), `render_html_to_mp4.py` (Playwright renderer supporting `window.renderAt`/`renderOut`/`R`), `make_illusion.py` (optical illusion with `<3%` parity check).

## Step 5: Mandatory Unified MP4 Output & Visual QA Gate

No matter which engine or tool generated the raw clip, ALWAYS normalize and verify before delivering:

```bash
python3 scripts/to_mp4.py <raw_output> --audio audio/mix.wav -o out/final.mp4 --preset 9:16 --fps 30
python3 scripts/verify_mp4.py out/final.mp4 --size 1080x1920
```

Inspect `out/final_qa_sheet.png` visually (verify zero clipping, off-frame subjects, or dead frames). Fix any issues and re-run until `status == "PASS"`, then deliver `out/final.mp4`.

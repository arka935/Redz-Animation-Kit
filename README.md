# Redz Animation Kit (`/redz-animation-kit`)

One command, `/redz-animation-kit`, that turns a sentence into a finished, verified `.mp4` animated video across **all AI agents** (Claude, Gemini, Cursor, Codex, Antigravity).

Includes **18 dedicated dual-engine style guides** (all 15 Boris code-built styles S01-S15, S16 Blocky Armor & Liquids Shorts in Three.js + Blender, S17 Motion-Defined Optical Illusions, S18 3D Cutaway Animation + Astra 5-phase reference-to-code gated workflow), **2 bonus editing kits** (talking-head recut and intro edit), **68+ numbered prompt cards**, **Node.js + Python headless toolchains**, **zero-ElevenLabs local AI voiceover + SFX**, and **24 additional animation and anti-slop design playbooks** (Coded 3D Diorama Shorts, mg-styles-15, anidoodle-32, Papercraft, Buat-Video-AI, Remotion, HyperFrames, Anime Sakuga, Manim, Excalidraw, Lottie, ComfyUI/Real-ESRGAN/rembg).

## Use it

1. **Add the plugin**:
   - **Claude**: Open Plugins -> Add -> Upload plugin, and drop `redz-animation-kit.zip` in (do not unzip it). In Claude Code you can also run `claude --plugin-dir redz-animation-kit.zip`.
   - **Gemini / Cursor / Codex / Antigravity / Any AI Agent**: Unzip and run `./install.sh` (macOS/Linux) or `.\install.ps1` (Windows). It installs only the single `/redz-animation-kit` menu and automatically cleans up any older multi-skill installs.
2. **Requirements**: Have Node 18+ and `ffmpeg` installed (plus Python 3.10+ for local AI voiceover, optical illusions, and MP4 QA). For the Blender route, open Blender with a Blender MCP connection and allow control. Without Blender, everything runs through `three.js` / HTML5 pages rendered by a headless browser.
3. **Run it**: Type `/redz-animation-kit` and one or two sentences, for example:
   - `/redz-animation-kit make a 30s low poly short about why casinos have no clocks`
   - `/redz-animation-kit bikin video blocky armor test survive tank 9:16 pake three.js`
   - `/redz-animation-kit bikin video optical illusion pause and the cat disappears`

The agent asks 1-3 short clarifying questions only if your brief is unclear, picks the style and engine (Three.js or Blender), writes the script, generates local AI voiceover + SFX (zero ElevenLabs), shows one test frame, renders, and verifies one final `.mp4` with sound.

## What is inside

- `skills/redz-animation-kit/SKILL.md`: the single-menu router. Picks the style and route and loads only what the job needs.
- `skills/redz-animation-kit/styles/`: 18 dedicated per-style guides (`S01`-`S18`) with exact palettes, lenses, Three.js & Blender routes, shot cards, traps, and ship checks.
- `skills/redz-animation-kit/guides/`: the 9-step production line, shared toolkit, engines guide, ground rules, and bonus editing kits (`B1`, `B2`).
- `skills/redz-animation-kit/prompts/`: the numbered prompt libraries (`P01`-`P68`, Blocky Armor/Liquids prompts, Optical Illusion prompts).
- `skills/redz-animation-kit/tools/`: Node.js 18+ scripts for project setup, previews, Puppeteer rendering, captions, audio mix, and Blender/page engines (`lib.mjs`, `new.mjs`, `preview.mjs`, `render.mjs`, `captions.mjs`, `mix.mjs`, `engine.mjs`, `blender-engine.mjs`, plus `starter/`).
- `skills/redz-animation-kit/scripts/`: Python CLI tools for environment checks, zero-ElevenLabs AI voiceover (`edge-tts`/`kokoro`/`piper`), procedural SFX, auto-ducking audio mix, Playwright HTML/Three.js rendering, optical illusion generation, and unified MP4 encoding + visual QA.
- `skills/redz-animation-kit/references/`: 24 specialist playbooks covering Remotion, HyperFrames, Coded 3D Dioramas, mg-styles-15, Anidoodle-32, Papercraft, Anti-AI-Slop design craft, Buat-Video-AI, Anime Sakuga, Manim, Excalidraw, Lottie, and ComfyUI/Real-ESRGAN/rembg.

## Data

Everything runs locally on your computer. The kit sends nothing to third-party SaaS video APIs or ElevenLabs. Initial project setup installs required local packages (such as `three` and `puppeteer` for Node routes, or `edge-tts`/`playwright`/`opencv-python` for Python routes). Some styles can optionally fetch public-domain images, open map data (OpenStreetMap / AWS Terrarium), or free 3D models when a scene requests them. Third-party attributions are listed in `THIRD-PARTY-NOTICES.txt`.

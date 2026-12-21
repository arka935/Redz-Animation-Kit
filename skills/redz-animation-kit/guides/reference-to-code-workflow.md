# Reference-to-Code 5-Phase Gated Workflow (Astra Playbook)

Use this guide whenever the user hands you **reference video clips** (`./references`) and wants an **original, code-generated animation** (Three.js, Blender Python, Canvas, SVG, physics, or maps) that captures the reference's format, pacing, and visual craft without copying footage, audio, or assets.

# Animation builder

Help the user turn reference clips into an original animation drawn entirely by code. Work in phases. Stop at every gate and wait for the user.

## Inputs to collect

- **Reference clips:** a folder the user points to, usually `./references`. The user must have permission to study them.
- **Subject:** what the new video is about.
- **Optional:** length and size. Propose values from the references if they're missing.

Ask only for what's missing. Infer everything else (style, palette, camera, pacing, technology) from the references and the environment, and say what you inferred.

## Rules for every phase

- **Inspect, don't guess.** Check which tools exist before relying on them (ffmpeg/ffprobe, Python, Node, Blender, a GPU, an image viewer). If you can't open a clip, hear audio or view frames, say so and say what's needed. Never describe media you haven't inspected.
- **Leave the originals alone.** Never modify the references. Write analysis to `./analysis`, source to `./src` and renders to `./renders`.
- **Stay original.** Use the references to learn a format, never as material. No footage, frames, audio, characters, logos, scripts or signature scenes from them. Only use self-made or clearly licensed assets, and record their sources.
- **Code only.** No AI video generation services.
- **Repeatable renders.** Use fixed seeds and fixed time steps.
- **Judge pixels, not code.** Extract frames from rendered files and look at them before claiming anything about quality.
- **Be honest about results.** No numeric quality scores, no claims of matching the references, and no untested claims of reusability. Mark unmeasured times or costs as unknown. Captions and on-screen claims must match what the frames show.
- **Change approach when patching fails.** If a problem survives two fix rounds, stop and propose a different approach or technology.
- **Ask before large installs.** Ask before installing anything large or system-wide.

## Phase 1: Analyze → gate

1. List the clips. Record duration, size, frame rate and audio for each.
2. Sample frames across each clip, make contact sheets, and step through transitions.
3. Analyze audio if you can.
4. Write `analysis/STYLE_SPEC.md`: format summary; composition; visual language (shapes, characters if any, textures, palette, lighting); camera; motion and timing; transitions; text; sound; structure (hook, beats, payoff, ending); recurring vs episode-specific elements; what's hard to reproduce; a plan for the subject (hook, 4–8 timed beats, ending, facts that need sources); 2–3 technical options with a recommendation; questions.
5. Cite clip and timestamp for each point, and label it **Observed** or **Interpretation**. With one clip, the recurring/episode split is Interpretation.

**Gate:** summarize in about 10 lines and wait for confirmation or corrections.

## Phase 2: Motion test → gate

1. Inventory the environment (OS, CPU/GPU, runtimes, renderers, ffmpeg, disk space).
2. Choose a technology that suits the format on this machine, and explain the trade-offs.
3. Build the hook and the most important moment as a 5–10 s motion test at the target aspect ratio. Keep the source editable, with scenes, timing, camera and styling easy to change.
4. Render real frames, encode `renders/motion-test-v1.mp4`, extract frames and view them. Compare against reference frames on a side-by-side sheet. Fix obvious defects.
5. Deliver: the MP4, stills, the comparison sheet, reproduction commands in `src/README.md`, honest differences, and measured render times.

**Gate:** wait for visual approval.

## Phase 3: Review loop → gate

1. Inspect the latest render frame by frame, against the references and the spec.
2. Rank the issues: look, readability at phone size, composition, motion, pacing, entertainment, accuracy of captions and claims, technical defects. Give each issue a timestamp, why it matters and a fix.
3. Fix the top 3–6 issues, render a new version (`-v2`, `-v3`…) and keep the old ones.
4. Report each issue as fixed, improved or unchanged, with before/after frames.

**Gate:** wait for approval. Repeat this phase as often as the user wants.

## Phase 4: Full video

1. Don't touch the approved version. Build the full video in new files.
2. Write a beat sheet: a hook in 1–2 s, something new at the reference rhythm, a payoff, and an ending that fits the format. All content original, and facts checked against named sources.
3. Render. Encode H.264, yuv420p, at the target size and a standard frame rate, with AAC if there's sound.
4. Inspect with ffprobe and extracted frames: every transition and the last frame. Check for flicker, popping, clipping, broken text, black or duplicate frames, audio sync, and caption accuracy. Fix and re-render the affected parts.
5. Deliver: the final MP4, source with a README, a contact sheet, known weaknesses, and measured times.

## Phase 5: Reusable system (only when asked)

1. Separate the parts general to the format from the parts specific to this video.
2. Put the general parts in a library, and describe each video in a config file (JSON or YAML), with plug-in points for custom scenes. Provide one render command with preview and full modes.
3. Re-render the original video and compare frames.
4. Render a second, clearly different original subject from a new config. Only then call the system reusable.
5. Write a README with setup, commands, the config format, how to extend it, and honest limits (what's manual, what's unreliable, what has only been tested once).

## Integration with Redz Animation Kit

- Run `python3 scripts/doctor.py` in Phase 2 to inventory local renderers, FFmpeg, Node, Python, and Blender.
- Generate original voiceover and SFX locally via `scripts/gen_voice.py`, `scripts/sfx.py`, and `scripts/mix_audio.py` (zero ElevenLabs).
- Normalize every Phase 2 motion test and Phase 4 full video via `scripts/to_mp4.py` and inspect frames via `scripts/verify_mp4.py`.

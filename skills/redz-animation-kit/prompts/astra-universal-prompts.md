# Astra Universal Reference-to-Code Prompts & Case Study


## 01_analyze_references

# 01 · Analyze your references

Studies your reference clips and writes a style spec and a plan for your video.

Use this first. Copy everything inside the box below into your coding agent. Replace anything in [BRACKETS] first.

````text
I want to make an original animation with code, in the style of some reference videos. In this step, only analyze the references and write a style specification. Don't build anything yet.

INPUTS
- Reference clips: [REFERENCE FOLDER, for example ./references]
- My new video is about: [NEW SUBJECT]
- Optional: length [DURATION] and size [SIZE, for example 1080×1920]. If I left these blank, propose values that suit the references.

GROUND RULES
- Only describe what you have actually inspected. First, check what this environment lets you do: list the files in the reference folder, check for tools that can read video and audio (for example ffprobe and ffmpeg, or Python video libraries), and check whether you can view images. Tell me what is available. If you can't decode a clip, hear its audio or view frames, say so plainly and tell me what to install or provide instead (for example exported frames). Never guess the contents of a clip you couldn't open.
- Don't modify, move or re-encode the originals. Save everything you create in ./analysis.
- The references are for studying a format. My video must be original: don't plan to reuse their footage, frames, audio, characters, logos, scripts or recognisable signature scenes.

METHOD
1. For each clip, record duration, resolution, frame rate and whether it has audio.
2. Sample frames across the whole clip (about one every 0.5–1 s) and make a contact sheet for each clip. Then look closely at moments where something changes: cuts, transitions, reveals, camera moves, new text. Step through those frame by frame.
3. If you can analyze the audio, note the music, voice and sound effects, and where sound lines up with motion.
4. Compare the clips: what repeats in all of them (the format) and what belongs to one episode only. With a single clip, you can't tell these apart from evidence, so mark that split as Interpretation.

Write ./analysis/STYLE_SPEC.md with the sections below. Back every point with clip names and timestamps. Label each point Observed (you saw or heard it directly) or Interpretation (your inference, with how confident you are).

1. Format in one paragraph: what this kind of video is and why viewers keep watching.
2. Frame and composition: aspect ratio, framing, where the subject sits, depth, empty space, safe areas for text.
3. Visual language: shapes and geometry, level of detail, characters if any and how they are drawn, textures and materials, colour palette with approximate values, lighting and shadows, line work or rendering style.
4. Camera: angles, perceived lens, types and speed of movement, how shots connect. Write "no camera movement" if that's the case.
5. Motion and timing: how things appear, move and change; easing; physical weight; typical shot length; how often something new happens.
6. Transitions and reveals.
7. Text and captions: when they appear, how long they are, style, position, time on screen.
8. Sound: music, voice, effects, sync points. Write "not analyzed" if you couldn't.
9. Structure: the hook in the first 1–3 seconds, how it progresses, the payoff, the ending, whether it loops.
10. A table of recurring elements versus episode-specific elements.
11. What will be hardest to reproduce with code, and why.
12. Plan for my subject: how this format could carry [NEW SUBJECT]. Give a hook, 4–8 beats with rough timings, and an ending. Propose length and size if I didn't give them. If the subject involves real facts, places or data, list what needs a reliable source.
13. Two or three ways to build it with code on this machine (for example Blender Python, Three.js, Canvas or SVG, a physics or mapping library, a native graphics API), with trade-offs and a recommendation. Don't install anything yet.
14. Questions for me.

Save the contact sheets and key frames in ./analysis and list them at the end of the spec.

Finish with a 10-line summary of the spec and ask me to confirm or correct it. Then stop.
````

## 02_build_animation

# 02 · Build the animation

Picks a technology your computer can run and renders a 5–10 second motion test.

Use this after prompt 01. Copy everything inside the box below into your coding agent. Replace anything in [BRACKETS] first.

````text
Build a short, code-generated motion test of my new video. Follow the style specification in ./analysis/STYLE_SPEC.md, including any corrections I gave you. Stop after the motion test so I can review it.

Subject: [NEW SUBJECT, or leave as is if it's already in the spec]

1. CHECK THE ENVIRONMENT
Before choosing a technology, find out what this machine can actually run: operating system, CPU and GPU, languages and runtimes, installed renderers and libraries (for example Blender, Node with a headless browser, Python imaging libraries, a native graphics API), ffmpeg for encoding, and free disk space. Report what you found. If something you need is missing, tell me what it is and how to install it, and ask before installing anything large or system-wide.

2. CHOOSE THE TECHNOLOGY
Pick the approach that gets closest to the look and motion in the spec on this machine. For example: Blender Python for realistic 3D, Three.js for real-time 3D, Canvas or SVG for flat 2D, a physics engine for simulations, a mapping or charting library for maps and data. Explain the choice in a few lines, including what it won't do well.
- Everything on screen must be generated by code you write. Don't use AI video generation services.
- Don't use footage, frames, audio, characters or logos from the references. Only use assets you create in code or assets clearly licensed for reuse, and record each one's source and license.
- If the video shows real facts, places or data, use sources you can name and list them. Mark anything illustrative as illustrative.

3. BUILD
- Put the source in ./src, organised so scenes, timing, camera and styling are easy to change.
- Make the render deterministic (fixed random seeds, fixed time steps), so the same code always produces the same frames.
- Build the hook and the single most important moment from the plan, the one that proves the format works, as a 5–10 second motion test at the target aspect ratio.
- Render real frames and encode an MP4 in ./renders, for example renders/motion-test-v1.mp4. If full resolution is slow, iterate at a lower resolution, then render the final motion test at the target size if that's feasible.
- Add sound only if the format uses it and you can create it in code or use licensed audio.

4. CHECK YOUR OWN OUTPUT
Look at the result, not just the code. Extract frames from the MP4 at several timestamps and view them. Confirm that the file plays with the expected duration, size and frame rate. Put matching reference frames and your frames side by side on a contact sheet in ./renders. Fix obvious problems (broken geometry, objects passing through each other, unreadable text, jerky motion, empty frames, wrong colours) and render again.

5. DELIVER
- The motion test MP4 and 3–5 stills at full resolution.
- The side-by-side comparison sheet.
- A README in ./src with the exact commands to reproduce the render from scratch.
- A short, honest list of what still differs from the reference format, and what you would change.
- How long each render took, as measured.

Then stop and wait for my approval. Don't make the full video yet.
````

## 03_review_and_improve

# 03 · Review and improve

Fixes what you point out and renders a new version. Repeat until you approve.

Use this after prompt 02. Copy everything inside the box below into your coding agent. Replace anything in [BRACKETS] first.

````text
Review the latest motion test against the reference format and improve it. The standard is the references in [REFERENCE FOLDER] and ./analysis/STYLE_SPEC.md. The thing being judged is the latest render in ./renders.

My notes (optional): [WHAT I LIKED AND WHAT I DIDN'T]

1. INSPECT THE OUTPUT
Extract frames from the latest render at regular intervals and at every transition, and view them yourself. Don't review from the code alone. To judge motion, step through consecutive frames around each movement. Make a contact sheet with reference frames and current frames from equivalent moments side by side.

2. DIAGNOSE
List the differences a viewer would notice, most important first. Check in this order:
- Overall look: does it seem to belong to the same format?
- Readability: is the main subject clear at phone size within a second? Can captions be read in the time they're on screen?
- Composition: framing, focus, clutter, empty areas.
- Motion: timing, easing, weight, camera smoothness, anything jerky or floaty.
- Pacing: does the hook land in the first 2 seconds? Does something new happen often enough?
- Entertainment: is there a reason to keep watching, and a satisfying payoff?
- Accuracy: if a caption or graphic states something about what's shown (a pattern, a number, a result, a fact), check that the rendered frames actually show it.
- Defects: objects passing through each other, flicker, jagged edges, colour banding, wrong frame rate, audio out of sync.
For each issue, give what you see (with a timestamp), why it matters, and the specific fix. Say which differences the current technology can't close.

Don't give numeric quality scores, and don't claim the result matches the references. Describe concrete differences instead.

3. IMPROVE
Fix the most important issues, usually three to six. Keep what already works. Change the code, then re-render the affected shots (or the whole test, if it's short) as a new version, for example renders/motion-test-v2.mp4. Keep the previous version. If the same problem survives two rounds of fixes, stop patching. Explain whether the approach or the technology needs to change, and ask me before switching.

4. VERIFY
Check the new render the same way as in step 1. For each issue, say whether it's fixed, improved or unchanged, with before and after frames.

Deliver the new render, the before-and-after sheet and the issue list with each issue's status. Then stop for my approval.
````

## 04_render_full_video

# 04 · Render the full video

Keeps the approved look and renders the complete video.

Use this after prompt 03. Copy everything inside the box below into your coding agent. Replace anything in [BRACKETS] first.

````text
The motion test is approved. Now make the complete video in the same visual direction.

Length and size: [DURATION] at [SIZE], or the values in ./analysis/STYLE_SPEC.md.

KEEP THE APPROVED VERSION
Keep the approved look, technology, styling and camera language. Don't overwrite the approved motion test or its source: build the full video in new files, so the approved version can still be rendered exactly as it was.

1. PLAN
Write a short beat sheet: timestamps, what's on screen, camera, captions and sound. Base it on the plan in the spec and what we learned from the motion test.
- A hook in the first 1–2 seconds.
- Something new at the rhythm the references use: a reveal, a change of scale, a new element, a twist. Don't stretch the motion test to fill time.
- A clear payoff, and an ending that fits the format (for example a final wide view, a resolution, or a loop back to the start).
- All content original: new scenes, objects, text and sound, not recreations of specific reference scenes.
- If real facts, places or data appear, check them against named sources and list the sources.
Show me the beat sheet briefly, then carry on unless something needs my decision.

2. BUILD AND RENDER
- Every new shot should match the quality of the approved shots.
- Use captions only where they help. Keep them short, readable at phone size, inside safe areas, and on screen long enough to read.
- If the format uses sound, create it in code or use licensed audio. Sync it to the key moments, keep levels even, and avoid clipping.
- Render the full video and encode an MP4 that social platforms accept: H.264, yuv420p, the target size, a standard frame rate, and AAC audio if there is sound.

3. INSPECT THE FINAL FILE
- Check duration, resolution, frame rate and audio with ffprobe or a similar tool.
- Extract and view frames across the whole video, at every transition and at the last frame.
- Look for flicker, objects passing through each other, popping, broken text, black or repeated frames, and audio that is out of sync or clipped.
- Check that every caption and claim matches what's on screen at that moment.
- Fix real problems and re-render the affected parts.

4. DELIVER
- The final MP4 in ./renders.
- Source code and assets, with a README that explains how to render the full video from scratch.
- A contact sheet of the final video.
- A short list of known weaknesses.
- Measured render and encoding times. Mark anything you didn't measure as unknown.
````

## 05_reusable_engine

# 05 · Build a reusable animation system

Optional. Turns the project into a system for more videos, and proves it with a second one.

Use this after prompt 04. Copy everything inside the box below into your coding agent. Replace anything in [BRACKETS] first.

````text
Turn this finished animation into a reusable system for making new videos in the same format. Only call it reusable once it has rendered a second, different video.

1. AUDIT
Read the current source. List the parts that are general to the format (render setup, styles and materials, camera moves, transitions, timing helpers, captions, sound, export) and the parts that belong only to this video (subject, scenes, objects, text, story beats).

2. RESTRUCTURE
- Move the general parts into a library with a small, documented interface.
- Describe each video in a structured config file, for example JSON or YAML: subject, size and length, beats with timings, scene elements, camera moves, captions, sound cues and colours. Keep code out of the config where practical. Where a scene needs custom code, give it a clear plug-in point.
- Make one command that renders a video from a config file, with a fast low-resolution preview mode and a full-quality mode.
- Re-render the original video with the new system. Compare its frames with the approved version and explain any differences.

3. PROVE IT WITH A NEW EXAMPLE
Write a config for a new, original subject: [NEW EXAMPLE SUBJECT, or propose one that is clearly different from the first video]. Render it with the system. A short version is fine. Try not to edit library code to do this. If you had to, say what you changed and why, and fold the change back into the library.

4. DOCUMENT
Write a README with setup steps, the render command, the config format with an annotated example, how to add a new scene or element type, and what each style setting does.
Add an honest "Limits" section covering: what still needs manual work (for example new models or characters, writing the story, sound design), what the system can't do reliably, and what has only been tested once.

Deliver the system, both configs, both renders and the README.
````

## Case Study: Under the Street (3D Cutaway, 31s)


### original_prompt

# Under the Street: original prompt (sanitized)

**A historical example, not a template.** This is the first prompt used to make Under the Street. It is written for one specific video (a city street, a 3D cutaway and a fixed output size). For your own videos, use `universal-prompts/` instead.

It produced the approved 8-second motion test.

**This is a sanitized version of the original prompt.** One private folder path was replaced with `[LOCAL_REFERENCE_DIRECTORY]`, and the role, goal and plans were reworded to leave out promotional aims. Everything else is as sent.

````text
Act as a world-class 3D animation director, procedural graphics engineer, and motion designer.

# PROJECT: MiniWorld Engine

The goal is to create exceptionally high-quality, code-generated 3D cutaway animations in the short-form format of the reference channels, without AI video generation services.

Focus exclusively on creating one outstanding video. Do not build a website, UI, generalized engine, or distribution package yet.

# LOCAL VIDEO REFERENCES

All reference videos have already been downloaded and are available in:

[LOCAL_REFERENCE_DIRECTORY]

Inspect every video in this directory before making any creative or technical decisions.

Analyze the actual videos, not just their filenames, thumbnails, or descriptions.

Use video analysis, frame extraction, contact sheets, and other available tools to understand their visual language and motion.

Identify:

- Recurring visual style and aesthetic.
- Geometry and level of detail.
- Materials, textures, lighting, and shadows.
- Camera angles, movement, zoom, and framing.
- Cutaway and cross-section techniques.
- How hidden structures are progressively revealed.
- How objects appear, move, assemble, or transform.
- Animation timing and pacing.
- Opening hooks and final reveals.
- The visual mechanics that make these videos satisfying and engaging.

Determine which characteristics are shared across the reference videos.

The references are the primary authority for the visual direction. Do not replace their aesthetic with your own generic interpretation of miniature worlds.

If any video cannot be analyzed, explain the limitation rather than pretending to have inspected it.

# CORE CONTENT FORMAT

The format is animated 3D cutaways and cross-sections that reveal hidden structures, internal mechanisms, and underground environments.

I want to recreate this specific animation format and its visual quality while using original scenarios, geometry, assets, and storytelling.

The result should feel like it belongs to the same category of highly engaging professional animations as the references.

Do not turn this into a generic isometric city simulation, infographic, slideshow, or low-poly animation.

# FIRST VIDEO

"What's underneath a city street?"

Start with an ordinary functioning city street. Gradually reveal the hidden world underneath it.

Possible elements include:

- Roads and sidewalks.
- Moving cars and pedestrians.
- Underground utility cables.
- Water pipes with visible water flow.
- Sewer infrastructure.
- Underground parking.
- Subway tunnels.
- A moving subway train.
- Building foundations.

Research how these systems can realistically coexist. Use a plausible illustrative city rather than falsely presenting one underground arrangement as universal.

The underground world should be revealed progressively, with each new layer introducing an interesting visual discovery.

You may improve the storytelling, sequence, and composition after analyzing the reference videos.

# VISUAL QUALITY

Match the reference videos as closely as possible in overall visual quality, camera language, rendering aesthetic, motion, and cutaway presentation.

Prioritize:

- Detailed, recognizable 3D objects.
- Convincing architectural and engineering structures.
- High-quality materials and lighting.
- Clean and visually satisfying cross-sections.
- Smooth, deliberate object transformations.
- Dynamic camera choreography.
- Animated machinery and infrastructure.
- Secondary environmental details.
- Clear visual hierarchy.
- Consistent visual identity throughout the entire video.

Avoid:

- Primitive cubes pretending to be buildings.
- Generic low-poly environments.
- Cheap cartoon aesthetics unless supported by the references.
- Static camera shots.
- Empty or poorly detailed scenes.
- Excessive text and labels.
- Presentation-style animations.
- Disconnected scenes.
- AI slop aesthetics.

Do not use visual complexity for its own sake. Every detail should contribute to the composition, storytelling, or viewer curiosity.

# RETENTION AND ENTERTAINMENT

This is primarily an entertainment video, not a technical demonstration.

The opening must create immediate curiosity.

The viewer should constantly discover something new.

Use progressive reveals, anticipation, satisfying motion, unexpected details, and a strong final payoff.

Study the pacing of the reference videos and use it to determine the optimal timing of each reveal.

The animation should remain engaging even without narration.

A technically impressive but boring animation is a failed result.

# TECHNICAL IMPLEMENTATION

Inspect the local environment and choose the technology that best reproduces the reference aesthetic.

Consider:

- Blender Python.
- Three.js.
- Procedural geometry.
- Custom shaders.
- Physically based materials and rendering.
- Geometry Nodes.
- Programmatic animation.
- FFmpeg.
- Other appropriate rendering technologies.

You have complete technical freedom.

Use original, procedural, or explicitly redistributable 3D assets where appropriate.

Do not use Kling, Veo, Sora, or any paid AI video generation APIs.

The animation itself must be generated through reproducible code and 3D rendering.

# OUTPUT REQUIREMENTS

- Vertical 9:16.
- Final resolution: 1080 × 1920.
- 30 FPS.
- Target duration: approximately 25–40 seconds, adjusted according to reference pacing.
- H.264 MP4.
- Complete reproducible source code.
- All required assets and dependencies.
- No watermarks.

# PHASE 1 — REFERENCE ANALYSIS AND VISUAL DEVELOPMENT

1. Inspect all local reference videos.
2. Extract representative frames and analyze their motion.
3. Document the recurring visual and storytelling characteristics.
4. Develop an original storyboard for the first video.
5. Select the most appropriate rendering technology.
6. Build an actual working 3D scene.
7. Produce high-quality rendered previews of the opening, intermediate reveal, and final cutaway.
8. Produce a 5–8 second motion test demonstrating the most important camera movement and cutaway transition.
9. Inspect your own rendered output and compare it directly against the reference videos.
10. Improve obvious visual, composition, and motion weaknesses before delivery.

Deliver actual rendered images and an MP4 motion test, not conceptual mockups or descriptions.

Include a side-by-side contact sheet comparing representative reference frames with your rendered frames.

Explain the remaining differences in visual quality and how they could be improved.

Stop for my visual approval before rendering the complete video.

Do not build the generalized engine yet.

Do not claim success based solely on technical QA, successful rendering, or the absence of errors.

The most important success criteria are visual quality, resemblance to the reference animation format, entertainment value, and viewer curiosity.

Make something that people would genuinely want to watch, even if they had no interest in AI or coding.

````

### production_prompt

# Under the Street: production prompt

**A historical example, not a template.** This prompt was sent after the motion test was approved, and produced the final 31-second film. It refers to that specific project. For your own videos, use `universal-prompts/04_render_full_video.md`.

````text
The 8-second motion test is approved. The visual quality is good, and I want to continue with this exact art direction.

Preserve the current city design, detailed buildings, vehicles, materials, lighting, textures, realistic 3D aesthetic, and cutaway technique. Do not redesign the scene or switch rendering technologies.

Now turn this into a complete, highly engaging 25–35 second short-form animation.

Focus on the following improvements:

- Make the opening hook immediately compelling.
- Preserve the smooth cinematic camera movements and progressive underground reveals.
- Add more interesting underground details to reduce large areas of visually empty soil.
- Introduce additional infrastructure and animated mechanisms where appropriate.
- Use close-ups to show how individual systems actually work.
- Maintain continuous visual discoveries throughout the video.
- Make the subway reveal more dramatic.
- End with a spectacular wide shot revealing the entire interconnected underground world.
- Add minimal, readable captions where they improve understanding.
- Add satisfying, synchronized sound effects and appropriate environmental audio.
- Maintain or exceed the visual quality of the current motion test.

Prioritize entertainment, curiosity, pacing, and visual storytelling. Do not simply stretch the existing 8-second animation to 30 seconds.

Analyze the original reference videos again if necessary.

No additional preview approval is needed. Proceed directly with the full animation, inspect the rendered result, and fix any obvious issues.

Deliver:

- Final 1080x1920 MP4.
- Complete reusable source code.
- All required assets.
- Rendering instructions.
- Actual production and rendering times.

Preserve the original 8-second motion test and its source code.

Do not build the generalized engine or distribution package yet.

````

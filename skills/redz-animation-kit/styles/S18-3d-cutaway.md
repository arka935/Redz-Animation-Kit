# S18. 3D Cutaway Animation (Dual-Engine: Three.js Route A & Blender Route B)

Integrated from The Astra Animation Playbook (`@itsmarinasid`), adapted for **both Route A (Three.js headless)** and **Route B (Blender Python Cycles/EEVEE)** with unified `.mp4` verification.

# Format guide: 3D cutaways

**Status: tested.** These tips come from making Under the Street, a 31-second 3D cutaway rendered entirely in code. Use them with the universal prompts: paste the relevant tips into a prompt, or tell the agent to read this file.

A 3D cutaway opens something ordinary (a street, a building, a machine, an animal) to reveal what's hidden inside, one layer at a time.

## Planning the video (prompt 01 and 04)

- **Start from a question** people can answer with the sound off: "What's under a city street?", "What's inside a beehive?"
- **Open on something familiar** that shows scale, and bring it back at the end. In the demo, the opening taxi returns in the final wide shot.
- **Give every new part an action.** A needle that reacts to a valve says more than another row of static pipes.
- **Let one small detail travel** through the shots, so the viewer has something to follow. The demo uses a paper boat in the drain.
- **End on a wide view** that shows every layer at once.

## Building it (prompt 02)

- Realistic cutaways need good materials and soft lighting. Blender Python (Cycles) gets closest. Three.js or a custom renderer work if Blender isn't an option, with more effort on lighting.
- Plan the camera path first. Continuous moves (push in, slide to the next layer, pull back) read better than cuts in this format.
- Fill empty soil or walls with secondary detail, but only where it supports the story.

## Problems to watch for (prompt 03)

- **The subject is too small or in shadow.** Bring the camera closer and light the key object.
- **Flat-looking holes.** A circle in the ground reads as a symbol. Drop the camera to look into it, and add repeated detail (bricks, lamps, reflections) so the eye can judge depth.
- **Moving the camera inside a cut-open object.** Walls that are cut away for the outside view leave a gap when the camera goes in. The renderer has to show different faces once the camera is inside.
- **Mirrored text** on objects seen from behind. In the demo, a reversed train number was only spotted by watching the video.

## Rendering (prompt 04)

- Render risky stretches at low resolution first. It's cheap and catches camera problems early.
- If one part is wrong after a full render, re-render only those frames and join them, rather than rendering everything again.
- Watch the final file muted, with headphones, and on a phone. Automated checks miss things like mirrored text and distracting wobbles.


## Dual-Engine Execution Notes

- **Route B (Recommended for photoreal materials & soft GI)**: Blender Python (`bpy`) with Cycles, clipping/boolean cutaway box, continuous spline camera path, and backface-aware inner wall materials when the camera enters an interior.
- **Route A (Zero-Blender Fallback)**: Three.js with `renderer.localClippingEnabled = true` (`THREE.Plane` clipping planes), PBR `MeshStandardMaterial` + HDRI/soft directional key+fill, continuous `CatmullRomCurve3` camera path, and `scripts/render_html_to_mp4.py`.
- **Mandatory Final Gate**: Always normalize and verify via `scripts/to_mp4.py` and `scripts/verify_mp4.py`, then inspect `out/final_qa_sheet.png` for mirrored text, dark shadows, or flat-looking holes.

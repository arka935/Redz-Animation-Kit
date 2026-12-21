# Boris: Viral Optical Illusion Prompts

"Pause the video and the cat disappears."

Every single frame is pure static. The animal only exists while it moves: its dashes travel with its body, the background dashes drift the other way. Your brain sees the shape from motion alone. Pause it and the shape is gone.

This pack has the exact prompts to make your own with Claude (Claude Code or the Claude desktop app with a terminal). It renders on your computer with free tools: Python, numpy, OpenCV and ffmpeg.

---

## How it works (read once)

1. **A moving silhouette.** A short clip of an animal or person moving on a plain background (AI video, stock footage or your own phone video). Only its outline matters, never its colours.
2. **A mask per frame.** The clip becomes a black and white mask: white = the body, black = everything else.
3. **The dash field.** The screen is filled with thousands of short coloured dashes at random angles. Dashes inside the mask move with the body (optical flow of the clip). Dashes outside drift slowly in one direction.
4. **No edge in any frame.** Inside and outside use the exact same dash size, colours, density and brightness. A paused frame has no outline, no colour change and no density change. That is the whole trick.

---

## PROMPT 1: build the illusion maker (paste into Claude Code)

```
Build me a "motion-defined" optical illusion video maker in Python (numpy, opencv-python, ffmpeg).

Input: a short video of one subject moving on a plain background (subject.mp4).
Output: a 1080x1920 60 fps mp4 where every single frame looks like uniform random static,
but while it plays you clearly see the subject moving. Pause = the subject disappears.

Steps:
1. Masks: segment the subject in every frame (threshold against the plain background,
   or rembg if the background is not plain). Clean each mask (open/close, keep the
   largest blob, fill holes). Save masks.npy.
2. Motion: compute dense optical flow between neighbouring frames (OpenCV DIS, medium
   preset) only inside the subject, smoothed. Scale it to the output size.
3. Dash field: fill the frame with short dashes (length 10-22 px, width 4-6 px, random
   angle, density about 1 % of pixels as dash centres), colours from a palette.
   - Dashes inside the mask move with the flow of the subject every frame.
   - Dashes outside drift slowly in one fixed direction (about 5 px per frame, downwards).
   - When a dash crosses the mask edge it changes behaviour, and dashes are respawned so
     the density stays the same everywhere. No dash may live long enough to leave a trail.
4. THE RULE: inside and outside must be statistically identical in a still frame: same
   dash length, width, angle spread, colours, brightness and density. Prove it: for 10
   random frames measure density and mean colour inside vs outside the mask and print
   the difference (must be under 3 %). If any frame shows the outline, fix it.
5. Encode with ffmpeg libx264 crf 17, -tune grain, -x264-params mbtree=0 (otherwise the
   encoder leaks the outline into paused frames), yuv420p, faststart. No audio.
6. Make a config file for: palette, background colour, drift direction and speed, dash
   size, density, output size (vertical 1080x1920 and square 1080x1080).
Show me 3 still frames (they must look like noise) and a 6-frame strip of the moving
version (the subject must be obvious).
```

---

## PROMPT 2: the moving subject clip (any AI video model)

Paste into an image-to-video or text-to-video model. Plain background matters more than anything else.

```
A single cat in full side view on a perfectly plain flat white background, studio,
no shadow, no floor line, locked camera, no camera movement. The cat performs one
continuous 14 second action: walks in from the left, crouches, pounces forward, lands,
turns its head to the camera, sits, jumps up to swat at the air, turns around and runs
out to the left. Big clear body movements, whole body always in frame, sharp silhouette.
```

Swap the cat for: a dog, a horse galloping, a person dancing, a skateboarder doing a kickflip, a dolphin jumping. Big side-view motion works best. Small motions (a face talking) disappear even while playing.

---

## PROMPT 3: colour looks (tell Claude which one)

```
Render three versions of the illusion with these looks:
A) neon: dashes hot pink, cyan, lime and a little white, background deep purple
B) paper: dashes black and brown, background cream
C) gold: dashes gold, orange and white, background teal
Same subject and timing in all three. Vertical and square for each.
```

---

## PROMPT 4: make it more viral

```
Add these to the illusion video:
- First 0.5 s: the text "Pause the video" at the top in bold white, then it fades out.
- Keep the subject moving the whole time (no still moments, it vanishes when it stops).
- Make the action read as a tiny story: enters, does one surprising thing, leaves.
- Loop point: the last frame should flow into the first so it replays smoothly.
- 14 seconds, no music (people watch it twice to check).
```

---

## Fixes when it goes wrong

- **You can see the shape in a paused frame:** the inside dashes are brighter, denser or a different size. Ask Claude: "measure inside vs outside on frame 300 and make them identical".
- **The shape leaks after upload:** the platform re-compresses. Use more dash contrast and crf 15 to 17 with mbtree=0, and post the vertical file.
- **You cannot see the subject while it plays:** the subject moves too slowly or too little. Faster, bigger motion, or slow the background drift.
- **A flickering outline:** the masks jitter. Ask for temporal smoothing of the masks and the flow.

Made by @whothefukboris. Free. If you post one, tag me.

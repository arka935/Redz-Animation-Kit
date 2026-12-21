# Coded 3D Diorama Shorts (Zero-Credit Viral Format)

Distilled from the production-tested `coded-3d-shorts-with-claude` method (`1080x1920`, `30fps`, `105-110s`, `~59 shots`, `0 AI video credits`) powered by local `three.js` + `edge-tts` word timings + headless Chrome + FFmpeg.

## Four Golden Rules

1. **Pure Time Function (`window.renderOut(t)`)**: Drawing second `t` must depend ONLY on `t`. Zero growing counters, zero clocks, zero unseeded `Math.random()`. Enables instant stills (50ms) and parallel chunk rendering.
2. **No Hard-Coded Seconds (`src/cues.js`)**: Generate voiceover sentence-by-sentence with `edge-tts` (cached + retried, silence trimmed, `0.17s` between sentences, `0.36s` between beats) and save every word's start/end timestamp. Tie every visual cue to a spoken word (`lid: W(2, 'snap')`). Change voice speed or wording and the entire film re-times itself automatically.
3. **Primitives + Centerline-Tube Actors**: Build the diorama from boxes, cylinders, tubes, and turned profiles (zero imported rigs). Build lead actors as a smooth centerline tube (snake, fish with fins, crab with stick legs, worm) posed via: (a) path track, (b) fixed shape, or (c) pose blend.
4. **Check Contact Sheets After Every Stage**: Render a still from the middle of every shot into a labelled contact sheet PNG and inspect visually. Render fast actions (fall, strike, pop-in) every `0.15s`.

## The Proven 105-110s Retention Beat Sheet

- **Hook (`0-14s`)**: Bare minimum setup looks fine -> visible problem behaviour -> first fix + first typed colored name tag.
- **4x Problem Loops (`~12s` each)**: Five crisp sentences in exact order:
  1. `when + visible problem behaviour`
  2. `why` (1 checkable fact shown as a thought-bubble pictogram, NOT a paragraph)
  3. `"so you add X"` (item pops in with overshoot behind a burst of white balls on the exact word)
  4. `how X works` (arrows for invisible heat/air, floating number labels with units)
  5. `that's the X` (bright colored name tag typed letter-by-letter next to the item)
- **False Ending (`50-60%`)**: `"Now it has everything"` + green checkmarks on every item -> `"except..."` + one more loop.
- **Twist (`~75%`)**: Something that looks like trouble but is normal -> show obvious viewer reaction going wrong -> tape glitch + `<< rewind` -> right response.
- **Rule & Seamless Loop (`last 8s`)**: One-line takeaway rule -> big puff of smoke -> return to exact first camera pose & empty set so the Short loops seamlessly.

## Visual Shader & Look Rules (Three.js)

- **3-Tone Flat Toon Shading**: Three flat color tones chosen strictly by face normal direction (no realistic PBR shadows; soft dark blob under props only).
- **2-Pass Normal + Object-ID Ink Outline**: Hidden pass writes surface normal + unique object ID; post-process shader draws crisp dark ink wherever ID, normal, or depth jumps between neighboring pixels. Render at 2x resolution (`--scale 2`) and downsample for anti-aliased ink lines.
- **Always Moving Camera**: One shot per sentence (`~1.8-2.0s`), camera eases continuously between start and end position; hits/strikes add `0.25s` camera shake.
- **Captions**: 1-3 words, lowercase rounded bold white with dark outline just below center, popping on each spoken word.

## Real Production Bug-Fix Checklist

- **Striped floor flicker (z-fighting)**: Lift floor decals `2-3mm` and push camera `near` plane further out.
- **Actor clips through new prop**: Re-check every later path track after adding any prop.
- **Subject outside frame**: A `9:16` frame is only ~23 deg wide; aim directly at the subject and keep two subjects within 15 deg.
- **Cut-off name tag**: Place tags on the camera-facing side of the prop and verify on contact sheet.
- **Blocky tube close-up**: Shoot close-ups side-on on a stretched segment, not on a sharp bend.
- **VO too long/short**: Adjust `--rate` (e.g. `+20%` to `+30%`) until total duration lands on target.

## Unified MP4 Export

```bash
python3 scripts/render_html_to_mp4.py index.html out/raw_3d.mp4 --duration 107 --fps 30 --width 540 --height 960 --scale 2 --audio audio/mix.wav
python3 scripts/to_mp4.py out/raw_3d.mp4 -o out/final_short.mp4 --preset 9:16 --fps 30
python3 scripts/verify_mp4.py out/final_short.mp4 --size 1080x1920 --require-audio
```

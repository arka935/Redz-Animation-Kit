---
name: storyboard-director
description: Pre-production brainstorming, beat sheet, cue timeline, and safe-zone planning for programmatic animations. Inspired by obra/superpowers brainstorming and writing-plans. Use before coding any animation longer than 3 seconds.
---
# Storyboard Director

Lock creative direction, timing, and visual constraints in a compact plan before writing a single line of animation code.

## When to Use

- Starting any new animation, Reel, Short, promo, anime clip, or explainer.
- Converting a rough prompt or script into exact timestamps and visual cues.

## Steps

1. **Clarify Only Missing Essentials (Max 3 Questions)**:
   - Aspect ratio: `9:16` (Reels/Shorts/TikTok), `16:9` (YouTube/landscape), `1:1`, or `4:5`.
   - Duration target and pacing (snappy 6-15s hook, 30-60s explainer, or full clip).
   - Audio mode: procedural SFX + music, voiceover + captions, song-synced, or silent.
   - If the user says "up to you" or gives enough context, pick smart defaults (`9:16`, `30fps`, `10-15s`, high-contrast palette) and proceed immediately.

2. **Write `storyboard.md`**:
   - Define a clean table: `Time | Beat | Visual / Camera | Typography / Captions | Audio Cue`.
   - Include a clear visual hook in the first `0.0s - 1.5s`, a narrative twist or climax around `40% - 75%`, and a clean end-frame/poster in the last `2.0s`.

3. **Create Single-Source-of-Truth `cues.json`**:
   - Store every event timestamp in `cues.json` so both the visual renderer and `audio-sfx-sync` read identical timestamps and never drift apart:

```json
{
  "fps": 30,
  "duration_sec": 12.0,
  "aspect": "9:16",
  "cues": {
    "hook": 0.0,
    "impact": 3.4,
    "twist": 6.2,
    "climax": 9.0,
    "outro": 10.5
  }
}
```

4. **Enforce Platform Safe Zones**:
   - For `9:16` (`1080x1920`): keep captions and critical visuals inside `top >= 220px`, `bottom <= 1560px`, `left >= 70px`, `right <= 920px` (clears TikTok/Reels/Shorts UI overlays).
   - For `16:9` (`1920x1080`): keep title-safe margin at `5%` (`96px` horizontal, `54px` vertical).

## Gotchas

- Never hardcode magic frame numbers across separate visual and audio files; always derive frames from `cues.json`.
- Keep on-screen caption chunks to 1-4 punchy words per beat for vertical video.

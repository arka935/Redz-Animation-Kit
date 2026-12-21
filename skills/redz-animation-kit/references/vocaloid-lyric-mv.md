---
name: vocaloid-lyric-mv
description: Produce beat-synced Vocaloid, J-pop, phonk, or anime kinetic lyric music videos with JIZURA-style expressive typography, synchronized LRC/vocal timestamps, glitch/chromatic cuts, and multi-aspect (16:9 + 9:16 chorus cut) MP4 outputs.
---
# Vocaloid & Kinetic Lyric MV

Build energetic, beat-locked music videos combining dramatic expressive typography, character/illustration layering, camera whip-pans, and beat-reactive VFX.

## When to Use

- Music videos for original/Suno/Udio tracks, anime AMV-style lyric edits, phonk/hype Reels, or chorus cuts for TikTok/Shorts.

## Steps

1. **Lock Beat & Lyric Grid**:
   - Parse `.lrc` timestamps (or extract beat peaks via Python `scipy` onset detection) into `lyrics_cues.json` with `{start, end, text, emphasis_words[], section: "verse"|"chorus"|"drop"}`.
2. **Choreograph Typography (JIZURA / Kinetic Style)**:
   - Contrast calm verse layouts (clean minimal placement, subtle drift) against explosive chorus/drop layouts (oversized staggered Kanji/Latin display type, kinetic word slams, inverted black/red flash frames, radial speedlines).
   - Animate camera punch-in (`scale 1.0 -> 1.07` decaying over 6 frames) on every kick/snare hit.
3. **Render Full MV (16:9) + Optional Chorus Reel (9:16)**:

```bash
python3 scripts/to_mp4.py out/raw_mv.mp4 --audio song.mp3 -o out/final_mv_16x9.mp4 --preset 16:9 --fps 30 --crf 16 --lufs -14
python3 scripts/verify_mp4.py out/final_mv_16x9.mp4 --size 1920x1080 --require-audio
```

## Gotchas

- Always verify audio-visual sync at the first chorus drop on the QA contact sheet and by spot-checking `lyrics_cues.json` timestamps against the audio waveform.

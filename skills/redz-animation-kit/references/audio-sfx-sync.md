---
name: audio-sfx-sync
description: Generate cue-locked procedural SFX (whooshes, pops, impacts, risers, ambient beds), snap events to music beat grids, duck background music under narration, and master audio to -14 LUFS for MP4 muxing.
---
# Audio & SFX Sync

Give code-driven animations punchy, zero-drift sound design without needing a DAW.

## When to Use

- Adding impact hits, whooshes, UI pops, risers, ambient drones, or narration + ducked background music to any animation in the kit.

## Steps

1. **Read `cues.json`**:
   - Place every SFX at the exact timestamp defined in `cues.json` so sound and picture stay frame-locked.

2. **Synthesize Procedural SFX in Python (`numpy` + `scipy` / `wave`)**:
   - **Whoosh**: Bandpass-filtered white noise with sweeping cutoff (`200 Hz -> 2200 Hz -> 300 Hz`) and bell envelope.
   - **Impact / Sub Drop**: Sine sweep (`140 Hz -> 36 Hz` over `0.35s`) layered with short distorted transient click.
   - **Pop / Caption Tick**: Short sine chirp (`500 Hz -> 900 Hz`, `45 ms`) with fast exponential decay.
   - **Riser**: Upward pitch/filter sweep leading into `cues.climax`.

3. **Mix & Duck Under Voiceover**:
   - Export combined stereo `48 kHz` WAV to `audio/mix.wav`.
   - When voiceover (`voice.wav`) and music (`bgm.mp3`) coexist, apply FFmpeg `sidechaincompress` so music ducks smoothly `-10 dB` whenever speech is active:

```bash
ffmpeg -y -i bgm.mp3 -i voice.wav -filter_complex   "[0:a]volume=0.35[bg];[bg][1:a]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=250[ducked];[ducked][1:a]amix=inputs=2:duration=longest[out]"   -map "[out]" -ar 48000 -ac 2 audio/mix.wav
```

4. **Mux & Loudness-Normalize**:
   - Pass `--audio audio/mix.wav` to `scripts/to_mp4.py` (automatically normalizes to `-14 LUFS`, `-1 dBTP` true peak, AAC `192k`).

## Gotchas

- Never fake human narration with robotic `espeak` beeps unless the user explicitly asks for a retro robotic voice; use Piper/Kokoro/recorded VO or deliver clean captioned video with SFX + music.

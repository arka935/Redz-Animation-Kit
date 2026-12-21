---
name: ai-audio-studio
description: Zero-ElevenLabs built-in AI audio studio for animations. Generates natural Indonesian, English, and Japanese AI voiceovers (via native agent TTS, edge-tts, Kokoro-82M, Chatterbox, or Piper), synthesizes procedural SFX (whoosh, glitch, sub_drop, sword_slash, riser, beat loops), auto-generates word-synced SRT captions, and mixes VO + SFX + BGM with sidechain ducking to -14 LUFS.
---
# AI Audio Studio (Zero-ElevenLabs)

Produce complete narration, SFX, and ducked background music inside the agent workflow so users never have to leave to ElevenLabs or an external DAW.

## Voiceover Priority Chain (Pick First Available)

1. **Host Agent Native Audio Tools (Best Zero-Setup)**:
   - If the host AI agent provides a built-in TTS or music tool (e.g., Gemini `text_to_speech:generate_speech` or `music_gen:generate_music`), call it directly to create `audio/vo.wav` and `audio/bgm.wav` with zero local setup.
2. **`edge-tts` (Free Neural Cloud CLI, Indonesian + English + Japanese + SRT)**:
   - Install once: `pip install edge-tts`
   - Indonesian male/female: `id-ID-ArdiNeural`, `id-ID-GadisNeural`
   - English: `en-US-AndrewNeural`, `en-US-AvaNeural`
   - Japanese: `ja-JP-KeitaNeural`, `ja-JP-NanamiNeural`
   - Generates audio AND synced `.srt` subtitles in one command:

```bash
python3 scripts/gen_voice.py --file script_vo.txt -o audio/vo.wav --srt audio/vo.srt --lang id --gender male
```

3. **Offline Local Neural TTS (100% Private, Zero Internet)**:
   - **Kokoro-82M** (Apache 2.0, fast on CPU): `pip install kokoro soundfile` -> `--engine kokoro`
   - **Chatterbox / Qwen3-TTS** (MIT / Apache 2.0, GPU voice cloning & expressive acting)
   - **Piper** (ONNX, ultra-lightweight CPU, 50+ languages): `--engine piper --model voice.onnx`

## Procedural SFX & Beat Synthesis (`scripts/sfx.py`)

Available presets: `whoosh`, `rev`, `key`, `clack`, `glitch`, `pop`, `blip`, `ding`, `chime`, `kick`, `hat`, `sub_drop`, `sword_slash`, `riser`, `aura_hum`.

```bash
python3 scripts/sfx.py --duration 15 --bpm 118 --cues cues_sfx.json -o audio/sfx.wav
```

## Auto-Ducking Mix & Master (`scripts/mix_audio.py`)

Automatically ducks background music `-10 dB` whenever voiceover speaks and masters to `-14 LUFS`:

```bash
python3 scripts/mix_audio.py --voice audio/vo.wav --sfx audio/sfx.wav --bgm audio/bgm.mp3 -o audio/mix.wav --lufs -14
```

## Gotchas

- Never mimic a real person's or public figure's voice without explicit consent.
- Always inspect `audio/vo.wav` duration with `ffprobe` and align visual beat timestamps in `cues.json` to match the real spoken length so visuals never outrun the voiceover.

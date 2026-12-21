#!/usr/bin/env python3
"""
Redz Animation Kit v3.0 - Zero-ElevenLabs AI Voiceover & Word-Timing Generator (scripts/gen_voice.py)

Generates natural AI voiceovers without ElevenLabs or paid APIs, plus optional SRT and
word-level JSON timestamps (so animation cues lock directly to spoken words).

Backends (auto-detected):
  1. edge-tts   (Free Microsoft Neural TTS: id-ID-ArdiNeural, id-ID-GadisNeural, en-US-AndrewMultilingualNeural, ja-JP-KeitaNeural + word timestamps + retry)
  2. kokoro     (Kokoro-82M offline Apache-2.0 CPU neural TTS)
  3. piper      (Offline ONNX neural TTS, 50+ languages)
"""

import argparse
import asyncio
import json
import shutil
import subprocess
import sys
import time
from pathlib import Path

EDGE_DEFAULT_VOICES = {
    ("id", "male"): "id-ID-ArdiNeural",
    ("id", "female"): "id-ID-GadisNeural",
    ("en", "male"): "en-US-AndrewMultilingualNeural",
    ("en", "female"): "en-US-AvaMultilingualNeural",
    ("ja", "male"): "ja-JP-KeitaNeural",
    ("ja", "female"): "ja-JP-NanamiNeural",
}


def has_pkg(name: str) -> bool:
    try:
        __import__(name)
        return True
    except ImportError:
        return False


def detect_engines() -> dict:
    return {
        "edge_tts": has_pkg("edge_tts") or bool(shutil.which("edge-tts")),
        "kokoro": has_pkg("kokoro"),
        "chatterbox": has_pkg("chatterbox"),
        "piper": bool(shutil.which("piper")),
        "ffmpeg": bool(shutil.which("ffmpeg")),
    }


def convert_to_wav(src: Path, dst: Path) -> None:
    if src.resolve() == dst.resolve():
        return
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-ar", "48000", "-ac", "2", str(dst)],
        check=True,
    )


def run_edge_tts(text: str, out_wav: Path, voice: str, rate: str, srt_path: Path | None, timings_path: Path | None, retries: int = 3) -> None:
    import edge_tts

    tmp_mp3 = out_wav.with_suffix(".tmp.mp3")
    words_out = []

    async def _gen():
        comm = edge_tts.Communicate(text, voice=voice, rate=rate)
        submaker = edge_tts.SubMaker() if srt_path else None
        with open(tmp_mp3, "wb") as f:
            async for chunk in comm.stream():
                if chunk["type"] == "audio":
                    f.write(chunk["data"])
                elif chunk["type"] == "WordBoundary":
                    start_s = round(chunk["offset"] / 10_000_000, 3)
                    dur_s = round(chunk["duration"] / 10_000_000, 3)
                    words_out.append({"word": chunk["text"], "start": start_s, "end": round(start_s + dur_s, 3)})
                    if submaker is not None:
                        submaker.feed(chunk)
        if srt_path and submaker is not None:
            srt_path.parent.mkdir(parents=True, exist_ok=True)
            srt_path.write_text(submaker.get_srt(), encoding="utf-8")

    last_err = None
    for attempt in range(1, retries + 1):
        try:
            words_out.clear()
            asyncio.run(_gen())
            break
        except Exception as exc:
            last_err = exc
            time.sleep(1.5 * attempt)
    else:
        raise RuntimeError(f"edge-tts failed after {retries} retries: {last_err}")

    if timings_path:
        timings_path.parent.mkdir(parents=True, exist_ok=True)
        timings_path.write_text(json.dumps({"voice": voice, "rate": rate, "words": words_out}, indent=2), encoding="utf-8")

    convert_to_wav(tmp_mp3, out_wav)
    tmp_mp3.unlink(missing_ok=True)


def run_kokoro(text: str, out_wav: Path, voice: str) -> None:
    import numpy as np
    from kokoro import KPipeline
    from scipy.io import wavfile

    lang_code = "a" if not voice.startswith(("bf_", "bm_")) else "b"
    pipeline = KPipeline(lang_code=lang_code)
    chunks = [audio for _, _, audio in pipeline(text, voice=voice or "af_heart")]
    full = np.concatenate(chunks)
    tmp_wav = out_wav.with_suffix(".kokoro.wav")
    wavfile.write(str(tmp_wav), 24000, (full * 32767).astype(np.int16))
    convert_to_wav(tmp_wav, out_wav)
    tmp_wav.unlink(missing_ok=True)


def run_piper(text: str, out_wav: Path, model: str | None) -> None:
    if not model:
        sys.exit("[gen_voice] Piper requires --model /path/to/voice.onnx")
    tmp_wav = out_wav.with_suffix(".piper.wav")
    subprocess.run(["piper", "--model", model, "--output_file", str(tmp_wav)], input=text, text=True, check=True)
    convert_to_wav(tmp_wav, out_wav)
    tmp_wav.unlink(missing_ok=True)


def main() -> None:
    ap = argparse.ArgumentParser(description="Generate AI voiceover + word timestamps without ElevenLabs.")
    ap.add_argument("text", nargs="?", help="Narration text (or use --file)")
    ap.add_argument("--file", help="Path to text file containing narration script")
    ap.add_argument("-o", "--output", help="Output WAV path (48kHz stereo)")
    ap.add_argument("--srt", help="Optional output SRT subtitle path (edge-tts)")
    ap.add_argument("--timings-json", help="Optional JSON file with per-word start/end timestamps (edge-tts)")
    ap.add_argument("--engine", choices=["auto", "edge_tts", "kokoro", "piper"], default="auto")
    ap.add_argument("--lang", choices=["id", "en", "ja"], default="id")
    ap.add_argument("--gender", choices=["male", "female"], default="male")
    ap.add_argument("--voice", help="Explicit voice ID")
    ap.add_argument("--rate", default="+0%", help="Speech rate for edge-tts (e.g. +15%, +30%)")
    ap.add_argument("--model", help="ONNX model path for piper")
    ap.add_argument("--list-engines", action="store_true", help="Print installed TTS engines as JSON")
    args = ap.parse_args()

    engines = detect_engines()
    if args.list_engines:
        print(json.dumps(engines, indent=2))
        return

    text = Path(args.file).read_text(encoding="utf-8").strip() if args.file else (args.text or "").strip()
    if not text or not args.output:
        ap.error("Provide narration text (or --file) and -o/--output.")

    out_wav = Path(args.output)
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    srt_path = Path(args.srt) if args.srt else None
    timings_path = Path(args.timings_json) if args.timings_json else None

    chosen = args.engine
    if chosen == "auto":
        for cand in ("edge_tts", "kokoro", "piper"):
            if engines.get(cand):
                chosen = cand
                break
        else:
            print(
                "[gen_voice] No local Python TTS engine installed.\n"
                "Install free neural TTS (ID/EN/JP + word timestamps):\n"
                "  pip install edge-tts\n"
                "Or offline CPU neural TTS:\n"
                "  pip install kokoro soundfile\n"
                "If your host AI agent has a native TTS tool (e.g. Gemini text_to_speech), call it directly!",
                file=sys.stderr,
            )
            sys.exit(2)

    if chosen == "edge_tts":
        voice = args.voice or EDGE_DEFAULT_VOICES[(args.lang, args.gender)]
        run_edge_tts(text, out_wav, voice=voice, rate=args.rate, srt_path=srt_path, timings_path=timings_path)
    elif chosen == "kokoro":
        run_kokoro(text, out_wav, voice=args.voice or "af_heart")
    elif chosen == "piper":
        run_piper(text, out_wav, model=args.model)

    print(f"[gen_voice] Ready ({chosen}): {out_wav.resolve()}")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""
Redz Animation Kit - Auto-Ducking Audio Mixer & Master (scripts/mix_audio.py)

Combines voiceover (--voice), SFX (--sfx), and background music (--bgm) into a single
48kHz stereo WAV normalized to -14 LUFS, automatically ducking BGM under narration.
"""

import argparse
import shutil
import subprocess
import sys
from pathlib import Path


def main() -> None:
    ap = argparse.ArgumentParser(description="Mix VO, SFX, and BGM with automatic sidechain ducking.")
    ap.add_argument("--voice", help="Voiceover WAV/MP3 path")
    ap.add_argument("--sfx", help="Procedural SFX WAV path")
    ap.add_argument("--bgm", help="Background music WAV/MP3 path")
    ap.add_argument("--bgm-vol", type=float, default=0.30, help="BGM base volume (default: 0.30)")
    ap.add_argument("--sfx-vol", type=float, default=0.85, help="SFX base volume (default: 0.85)")
    ap.add_argument("--lufs", type=float, default=-14.0, help="Master loudness in LUFS (default: -14.0)")
    ap.add_argument("-o", "--output", required=True, help="Output mixed WAV path")
    args = ap.parse_args()

    if not shutil.which("ffmpeg"):
        sys.exit("[mix_audio] ffmpeg not found on PATH.")
    if not any([args.voice, args.sfx, args.bgm]):
        sys.exit("[mix_audio] Provide at least one of --voice, --sfx, or --bgm.")

    out_path = Path(args.output)
    out_path.parent.mkdir(parents=True, exist_ok=True)

    inputs = []
    idx = {}
    for key, val in [("voice", args.voice), ("sfx", args.sfx), ("bgm", args.bgm)]:
        if val:
            idx[key] = len(inputs)
            inputs.append(val)

    cmd = ["ffmpeg", "-y", "-loglevel", "error"]
    for p in inputs:
        cmd.extend(["-i", p])

    fc = []
    mix_labels = []

    if "voice" in idx:
        fc.append(f"[{idx['voice']}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[vo_raw]")
        if "bgm" in idx:
            fc.append("[vo_raw]asplit=2[vo_mix][vo_sc]")
            mix_labels.append("[vo_mix]")
        else:
            mix_labels.append("[vo_raw]")

    if "bgm" in idx:
        fc.append(f"[{idx['bgm']}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,volume={args.bgm_vol}[bgm_v]")
        if "voice" in idx:
            fc.append("[bgm_v][vo_sc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=250[bgm_duck]")
            mix_labels.append("[bgm_duck]")
        else:
            mix_labels.append("[bgm_v]")

    if "sfx" in idx:
        fc.append(f"[{idx['sfx']}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,volume={args.sfx_vol}[sfx_v]")
        mix_labels.append("[sfx_v]")

    if len(mix_labels) > 1:
        fc.append(f"{''.join(mix_labels)}amix=inputs={len(mix_labels)}:duration=longest:normalize=0[mixed]")
        final_in = "[mixed]"
    else:
        final_in = mix_labels[0]

    fc.append(f"{final_in}loudnorm=I={args.lufs}:TP=-1.0:LRA=11[out]")

    cmd.extend(["-filter_complex", ";".join(fc), "-map", "[out]", "-ar", "48000", "-ac", "2", str(out_path)])
    subprocess.run(cmd, check=True)
    print(f"[mix_audio] Ready: {out_path.resolve()}")


if __name__ == "__main__":
    main()

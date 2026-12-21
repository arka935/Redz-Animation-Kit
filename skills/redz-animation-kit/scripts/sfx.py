#!/usr/bin/env python3
"""
Redz Animation Kit - Procedural SFX & Beat Synthesizer (scripts/sfx.py)
Upgraded from buat-video-ai/scripts/sfx.py with anime sakuga & cinematic presets.
Requires only numpy and scipy (zero external audio files needed).
"""

import argparse
import json
from pathlib import Path
import numpy as np
from scipy.signal import lfilter
from scipy.io import wavfile

SR = 48000


class Mix:
    def __init__(self, duration: float, seed: int = 7):
        self.d = duration
        self.buf = np.zeros(int((duration + 1.5) * SR))
        self.rng = np.random.default_rng(seed)

    def _put(self, x: np.ndarray, t: float) -> None:
        i = int(t * SR)
        if i < 0 or i >= len(self.buf):
            return
        self.buf[i:i + len(x)] += x[:len(self.buf) - i]

    @staticmethod
    def _env(n: int, a: float, d: float, p: float) -> np.ndarray:
        t = np.arange(n) / SR
        a = max(a, 1e-4)
        d = max(d, 1e-4)
        e = np.where(t < a, t / a * p, p * (1e-4 / max(p, 1e-4)) ** ((t - a) / d))
        return np.where(t < a + d, e, 0.0)

    def osc(self, ty: str, f1: float, f2: float, d: float, p: float, t0: float) -> None:
        n = int((d + 0.05) * SR)
        t = np.arange(n) / SR
        f = np.where(t <= d, f1 * (f2 / f1) ** (np.minimum(t, d) / d), f2)
        ph = np.cumsum(2 * np.pi * f / SR)
        if ty == "sine":
            w = np.sin(ph)
        elif ty == "triangle":
            w = 2 / np.pi * np.arcsin(np.sin(ph))
        else:
            w = 2 * ((ph / (2 * np.pi)) % 1) - 1
        self._put(w * self._env(n, 0.005, d, p), t0)

    def nz(self, f1: float, f2: float, d: float, p: float, ty: str, t0: float) -> None:
        n = int((d + 0.05) * SR)
        x = self.rng.uniform(-1, 1, n)
        out = np.zeros(n)
        zi = np.zeros(2)
        Q = 1.2
        for s in range(0, n, 256):
            f = f1 * (f2 / f1) ** (min(s / SR, d) / d)
            w0 = 2 * np.pi * f / SR
            al = np.sin(w0) / (2 * Q)
            c = np.cos(w0)
            b = [(1 + c) / 2, -(1 + c), (1 + c) / 2] if ty == "highpass" else [al, 0, -al]
            a = [1 + al, -2 * c, 1 - al]
            b = np.array(b) / a[0]
            a = np.array(a) / a[0]
            y, zi = lfilter(b, a, x[s:s + 256], zi=zi)
            out[s:s + 256] = y
        self._put(out * self._env(n, min(0.08, d / 3), d, p), t0)

    def add(self, name: str, t: float) -> "Mix":
        fx = {
            "whoosh": lambda: self.nz(300, 3500, 0.5, 0.5, "bandpass", t),
            "rev": lambda: self.nz(3500, 300, 0.5, 0.45, "bandpass", t),
            "key": lambda: self.nz(3000, 1500, 0.03, 0.18, "highpass", t),
            "clack": lambda: (self.osc("triangle", 220, 70, 0.12, 0.5, t), self.nz(2000, 800, 0.05, 0.2, "bandpass", t)),
            "glitch": lambda: (self.nz(4000, 400, 0.45, 0.5, "highpass", t), self.osc("sawtooth", 900, 100, 0.35, 0.2, t), self.osc("sine", 130, 38, 0.5, 0.9, t)),
            "pop": lambda: self.osc("sine", 520, 980, 0.12, 0.35, t),
            "blip": lambda: self.osc("sine", 880, 1320, 0.1, 0.25, t),
            "ding": lambda: self.osc("sine", 1318, 1318, 0.5, 0.25, t),
            "chime": lambda: [self.osc("sine", f, f, 0.9, 0.22, t + i * 0.07) for i, f in enumerate([523, 659, 784, 1047])],
            "kick": lambda: self.osc("sine", 150, 42, 0.22, 0.4, t),
            "hat": lambda: self.nz(7000, 9000, 0.04, 0.1, "highpass", t),
            # Anime / Cinematic presets
            "sub_drop": lambda: (self.osc("sine", 145, 32, 0.65, 0.95, t), self.nz(1800, 200, 0.18, 0.35, "bandpass", t)),
            "sword_slash": lambda: (self.nz(1200, 6500, 0.18, 0.55, "highpass", t), self.osc("sawtooth", 2400, 620, 0.22, 0.22, t + 0.03)),
            "riser": lambda: (self.nz(220, 4800, 1.2, 0.4, "bandpass", t), self.osc("sawtooth", 110, 660, 1.2, 0.18, t)),
            "aura_hum": lambda: (self.osc("sine", 55, 62, 1.8, 0.32, t), self.nz(180, 520, 1.8, 0.22, "bandpass", t)),
        }
        if name not in fx:
            raise ValueError(f"Unknown SFX preset '{name}'. Available: {sorted(fx.keys())}")
        fx[name]()
        return self

    def music(self, start: float, end: float, bpm: int = 110, notes=(220, 262, 330, 262, 392, 330, 262, 196)) -> "Mix":
        step = 60 / bpm / 2
        k = 0
        while start + k * step < end:
            t = start + k * step
            if k % 2 == 0:
                self.add("kick", t)
                f = notes[(k // 2) % len(notes)]
                self.osc("triangle", f, f, 0.22, 0.07, t)
            else:
                self.add("hat", t)
            k += 1
        return self

    def save(self, path: str | Path, fade: float = 0.6) -> None:
        out_path = Path(path)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        b = self.buf[:int(self.d * SR)] * 0.5
        n = min(int(fade * SR), len(b))
        if n > 0:
            b[-n:] *= np.linspace(1, 0, n)
        b *= 0.89 / max(float(np.abs(b).max()), 1e-6)
        wavfile.write(str(out_path), SR, (np.stack([b, b], 1) * 32767).astype(np.int16))


def main() -> None:
    ap = argparse.ArgumentParser(description="Synthesize cue-locked SFX and beat track from JSON cue list.")
    ap.add_argument("--duration", type=float, required=True, help="Total duration in seconds")
    ap.add_argument("--cues", help="JSON file with list of {sfx, t} or dict {events: [...], music: {start, end, bpm}}")
    ap.add_argument("--bpm", type=int, default=0, help="Optional procedural beat BPM across full duration")
    ap.add_argument("-o", "--output", required=True, help="Output WAV path")
    args = ap.parse_args()

    mix = Mix(args.duration)
    if args.bpm > 0:
        mix.music(0.0, args.duration, bpm=args.bpm)
    if args.cues:
        data = json.loads(Path(args.cues).read_text(encoding="utf-8"))
        events = data if isinstance(data, list) else data.get("events", [])
        for ev in events:
            mix.add(ev["sfx"], float(ev["t"]))
        if isinstance(data, dict) and data.get("music"):
            m = data["music"]
            mix.music(float(m.get("start", 0.0)), float(m.get("end", args.duration)), bpm=int(m.get("bpm", 110)))
    mix.save(args.output)
    print(f"[sfx] Ready: {Path(args.output).resolve()}")


if __name__ == "__main__":
    main()

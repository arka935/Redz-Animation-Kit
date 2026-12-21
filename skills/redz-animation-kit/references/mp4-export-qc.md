---
name: mp4-export-qc
description: Mandatory final output gate for Redz Animation Kit. Normalizes any video, GIF, WebM, MOV, or image frame sequence into a single universal MP4 standard (H.264, yuv420p, AAC 48kHz -14 LUFS, +faststart) and runs automated ffprobe plus visual contact-sheet verification.
---
# MP4 Export & Quality Gate

The single source of truth that guarantees **every skill in Redz Animation Kit produces one consistent, universally playable `.mp4` file**.

## When to Use

- ALWAYS as the final step of every animation skill before showing or delivering the file to the user.
- Whenever the user has an existing `.webm`, `.mov`, `.gif`, or frame sequence that needs to be converted into a clean, social-ready `.mp4`.

## Universal MP4 Specification

- **Container**: `.mp4` with `-movflags +faststart`
- **Video**: `H.264` (`libx264`), `yuv420p`, High Profile Level 4.2, even dimensions
- **Audio**: `AAC`, `192 kbps`, `48 kHz`, stereo, `-14 LUFS` / `-1 dBTP` (or cleanly omitted if silent)
- **Standard Presets**:
  - `9:16` -> `1080x1920` (TikTok, Reels, Shorts)
  - `16:9` -> `1920x1080` (YouTube, Desktop)
  - `1:1` -> `1080x1080` (Square feed)
  - `4:5` -> `1080x1350` (Instagram portrait)

## Commands

1. **Normalize any source to MP4**:

```bash
# From any video or GIF
python3 scripts/to_mp4.py raw_render.webm -o output/final.mp4 --preset 9:16 --fps 30

# From a folder or pattern of PNG frames + audio track
python3 scripts/to_mp4.py frames/frame_%05d.png --input-fps 30 --fps 30 --audio audio/mix.wav -o output/final.mp4 --preset 9:16
```

2. **Run Automated Verification & Contact Sheet**:

```bash
python3 scripts/verify_mp4.py output/final.mp4 --size 1080x1920
```

3. **Visual Critique (Mandatory)**:
   - Open `output/final_qa_sheet.png` with your image viewer tool.
   - Verify: (a) no black/blank frames where content should appear, (b) readable typography with zero clipping, (c) safe-zone clearance on `9:16`, (d) smooth progression across beats.
   - If `status` is `"FAIL"` or any visual defect is spotted, fix the source and re-run before delivering `output/final.mp4`.

## Gotchas

- `yuv444p` or `10-bit` H.264 plays in VLC but breaks on WhatsApp, QuickTime, iOS, and Android; `scripts/to_mp4.py` strictly enforces `yuv420p`.
- Always check that `final.mp4` duration matches `cues.json` within `+/- 0.2s`.

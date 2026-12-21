# Viral Motion-Defined Optical Illusion ("Pause and It Disappears")

Adapted from `@whothefukboris` Viral Optical Illusion Prompts. Creates hypnotic videos where a moving subject (cat, dancer, logo, silhouette) is crystal-clear while playing, yet **completely invisible on any paused frame**.

## How the Illusion Works

Every pixel of the frame is filled with identical visual statistics (uniform colored dashes or noise):
- **Inside the moving silhouette mask**: dashes translate according to the subject's motion / dense optical flow.
- **Outside the silhouette mask**: dashes drift at a constant background velocity (~`5 px/frame`) or refresh independently.
- **Edge Respawn**: dashes crossing the mask boundary respawn cleanly so no density bunching or empty seam reveals the outline on a still frame.

## Built-In CLI Script (`scripts/make_illusion.py`)

Run directly without writing boilerplate:

```bash
# Procedural moving silhouette demo (zero input video required)
python3 scripts/make_illusion.py --demo cat -o out/illusion_raw.mp4 --preset neon --duration 8 --fps 60 --size 1080x1920

# From a user's video clip (uses OpenCV DIS optical flow + silhouette mask)
python3 scripts/make_illusion.py --input clip.mp4 -o out/illusion_raw.mp4 --preset paper --fps 60 --size 1080x1920
```

## Presets

- `neon`: Deep charcoal canvas (`#090A0F`) with vibrant cyan/magenta/lime uniform dashes.
- `paper`: Warm off-white (`#F4ECDB`) with crisp charcoal/vermilion ink dashes.
- `gold`: Obsidian black (`#0B0B0D`) with warm metallic gold/amber dashes.

## Mandatory Quality & Anti-Leak Gates

1. **Statistical Parity Gate (Automated in `make_illusion.py`)**:
   - Sample 10 random frames and compare **dash pixel density** and **mean RGB color** inside the mask vs outside the mask.
   - **Must pass `< 3%` difference** on both metrics. If it fails, adjust respawn rate / dash density before shipping.
2. **Anti-Leak x264 Encoding Flags (CRITICAL)**:
   - Standard H.264 macroblock tree (`mbtree`) allocates different bitrates to moving vs static regions, which leaks a faint ghost outline onto paused frames!
   - Always encode with:
     `-c:v libx264 -crf 17 -tune grain -x264-params mbtree=0 -pix_fmt yuv420p -movflags +faststart`
3. **Final Verification**:
   - Run `python3 scripts/verify_mp4.py out/final.mp4 --size 1080x1920` and inspect `out/final_qa_sheet.png`: on the static contact sheet, the silhouette should be **completely undetectable** to the naked eye!

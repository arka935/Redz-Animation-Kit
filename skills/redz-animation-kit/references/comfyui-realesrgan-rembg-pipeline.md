# Local AI Media & Post-Processing Pipeline (ComfyUI + Real-ESRGAN + rembg)

Enhance programmatic animations with local AI cutouts, 2x/4x upscaling, and optional headless ComfyUI workflows—all normalized back into one unified MP4 output.

## 1. Subject Cutouts (`rembg` via `scripts/asset_prep.py`)

Perfect for sticker explainers, collage/cut-out motion, 2.5D parallax, and pop-up papercraft:

```bash
python3 scripts/asset_prep.py cutout photo.jpg -o assets/subject_cutout.png
```

## 2. AI Video & Frame Upscaling (`Real-ESRGAN` via `scripts/asset_prep.py`)

Sharpen low-res renders, anime sakuga clips, or vintage footage to crisp 1080p/4K:

```bash
# For anime / 2D cel-shaded clips (uses realesrgan-x4plus-anime)
python3 scripts/asset_prep.py upscale frames_raw/ -o frames_4k/ --scale 2 --anime

# For realistic / 3D renders
python3 scripts/asset_prep.py upscale frames_raw/ -o frames_4k/ --scale 2
```

## 3. Headless ComfyUI Integration (`Comfy-Org/ComfyUI`)

When local ComfyUI is running (`http://127.0.0.1:8188`, verified via `python3 scripts/asset_prep.py check`):
- Export any ComfyUI workflow in **API Format** (`workflow_api.json`), inject prompts/seeds via Python `POST /prompt`, poll `/history/{prompt_id}`, fetch generated frames/clips from `/view`, and funnel them straight into `scripts/to_mp4.py` + `scripts/verify_mp4.py`.

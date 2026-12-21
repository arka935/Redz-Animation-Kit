# Handcrafted Pop-Up Papercraft Dioramas (xikhar/papercraft)

Build storybook pop-up paper dioramas and animated Reels/films in Three.js or Canvas 2D where every element reads as real cut-and-folded cardstock.

## Material & Lighting Spec (Non-Negotiable)

- **Flat Sheets with Real Thickness**: Card thickness `1.5-3%` of hero height (zero-thickness reads as a sticker; too thick reads as foam board). Build all objects from: single card, layered cards, slotted crosses (two planes at 90 deg for trees/posts), folded boxes/prisms, and hinged pop-up flaps.
- **Dead Matte Surface**: Diffuse lighting only, soft wrap (`~0.3`), ZERO specular, ZERO gloss, ZERO plastic sheen.
- **Warm Low Key + Soft Colored Shadows**: Key light `45-65 deg` off camera axis, `45-55 deg` elevation (`20-35 deg` at dusk), frontal fill at `1/4-1/3` key. Shadows MUST inherit world hue (warm amber on day ground, lilac-blue on snow, deep teal underwater, navy at night)—never dead grey/black shadows.
- **Layered Paper Cut Edge**: Thin dark-brown silhouette line (`1.5-2.5px`) + pale highlight ONLY on light-facing cut edges (never an all-around white sticker halo; folds/hinges get no cut edge).
- **Tilt-Shift Macro Lens**: Shallow focus blur near top/bottom edges to sell miniature tabletop scale; animate structures folding up out of the ground on hinges!

## Unified MP4 Export

Render frames via `scripts/render_html_to_mp4.py` (supporting `9:16` Reel, `1:1`, `16:9`, `4K`), mix ambient/paper-fold SFX via `scripts/sfx.py`, and finalize through `scripts/to_mp4.py` + `scripts/verify_mp4.py`.

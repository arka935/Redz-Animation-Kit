# Anti-AI-Slop Design Craft (unslop + hallmark + open-design)

Combines `heydamir/unslop`, `Nutlope/hallmark`, and `nexu-io/open-design` so animated UI demos, SaaS launch videos, and motion graphics NEVER look like generic purple-gradient AI slop.

## Tiered Quality Gates

1. **The Floor (Hard Block — Never Ship If Broken)**:
   - Text contrast `>= 4.5:1`, zero overlapping/clipped text, clean mobile/vertical safe zones, zero invented metrics or fake user quotes, zero broken layouts.
2. **Reflex Gates (Kill Generic AI Defaults)**:
   - Ban default dark-navy + neon-purple glow + generic Inter-everywhere cards unless explicitly requested by brand.
   - Commit to ONE bold, tangible material/editorial direction (Swiss print grid, warm paper editorial, tactile brutalist, industrial hardware HUD, crimson-obsidian anime, etc.) written into `DESIGN.md` before coding.
   - Use real product screenshots or openly licensed CC0/Wikimedia visuals (never cheap watermarked stock).
3. **Hero-First Review**:
   - Build and visually inspect the single hero frame/keyframe cold BEFORE animating all scenes.
4. **UI Story Video Capture**:
   - Animate real micro-interactions (scroll choreography, cursor click, state transition, metric tick) in Playwright and export to a crisp `<10s` square or `16:9`/`9:16` MP4 via `scripts/render_html_to_mp4.py` + `scripts/to_mp4.py` + `scripts/verify_mp4.py`.

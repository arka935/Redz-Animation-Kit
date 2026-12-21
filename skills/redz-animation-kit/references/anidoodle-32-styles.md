# Anidoodle 32 Deterministic Art Styles & Composed Scores

Inspired by `alexgreensh/anidoodle`: code-drawn illustrations, drawing timelapses, films, explainers, and loops across 32 handcrafted media styles with deterministic code-composed music.

## The Seven Laws of Code-Drawn Craft

1. **Every Piece Has One Point**: One transformation, one payoff, one visual motif that returns.
2. **State the Anatomy & View**: Define silhouette, proportions, and camera angle explicitly before drawing strokes.
3. **Style = How Marks Are Made**: Change the medium, edge treatment, and stroke layering order—never just swap a hex palette.
4. **Prove the Look on ONE Still First**: Render and visually inspect 1 hero frame before animating the full timeline.
5. **Absolute Determinism**: Pure function of `(frame, env)`, seeded `rng(seed)` only, zero wall-clock timers, zero `ctx.filter` drift.
6. **Music Gets a Data Plan**: Define tempo, key, section mood, and note sequences as data before synthesizing audio.
7. **Files Are Memory**: Keep scene specs, character definitions, and style tokens in clean files so characters stay consistent across every shot.

## Signature Capabilities

- **32 Handcrafted Media**: Charcoal, ballpoint pen, blueprint, chalkboard, scratchboard, woodblock/woodcut, engraving, watercolor wash, gouache, risograph, ink-and-wash, paper collage, toy bricks, etc.
- **Drawing Timelapses**: Animate stroke-by-stroke construction order (gesture -> structure -> hatching -> highlights) with optional lesson captions.
- **Photo-to-Code-Art**: Measure tone and stroke direction from a user photo and redraw it in scratchboard, woodblock, or single-line engraving.
- **Backend Agnostic**: One pure art core renders identically via `playwright` (`scripts/render_html_to_mp4.py`), `remotion`, or `hyperframes`, always finalized via `scripts/to_mp4.py` + `scripts/verify_mp4.py`.

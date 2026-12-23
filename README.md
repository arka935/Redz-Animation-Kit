# Redz Animation Kit

**AI-directed animation production with a real MP4 rendering engine.**

Redz separates creative intelligence from deterministic rendering:

- The AI model interprets the user's natural-language prompt.
- The AI designs the characters, story, environments, props, actions, camera and animation.
- The AI authors the complete HTML animation scene.
- Redz MCP validates the scene and submits a rendering job.
- GitHub Actions runs Playwright and FFmpeg to produce the final MP4.

The user does not need to fill out separate character-description forms.

## MCP endpoint

`https://redz-animation-kit-mcp.vercel.app/api/mcp`

## Main tools

- `redz_list_styles` — lists the 18 visual styles.
- `redz_read_guide` — reads a style or production guide.
- `redz_create_production_brief` — packages the original prompt and production settings.
- `redz_create_storyboard` — provides a timing framework for the AI director.
- `redz_validate_scene` — checks the HTML animation contract.
- `redz_render_mp4` — uploads the scene and dispatches the MP4 renderer.

## Animation contract

Every rendered HTML scene must define:

```js
window.FILM = {
  w: 1080,
  h: 1920,
  fps: 30,
  duration: 30
};

window.renderAt = function (t) {
  // Render the complete scene at absolute time t.
};
```

The same timestamp must always produce the same frame.

## Hosted rendering

The hosted renderer uses:

- Playwright Chromium
- Three.js or Canvas scenes authored by the AI
- FFmpeg
- H.264 MP4
- yuv420p pixel format

An optional WAV, MP3 or M4A audio file can be supplied to the render tool.

## Requirements

- Node.js 20+
- Vercel deployment
- GitHub token with repository Contents write and Actions workflow permissions
- GitHub Actions enabled for the repository

Set `GITHUB_TOKEN` in the Vercel production environment.

## Result

GitHub Actions uploads an artifact named `redz-final-mp4` after a successful render.

The artifact is available from the corresponding workflow run.


## Advanced MCP tools

- `redz_generate_image` — direct Pollinations public image endpoint; no Pollinations API key.
- `redz_generate_image_set` — generate a coordinated set of up to four images.
- `redz_list_image_assets` — browse saved image assets.
- `redz_create_character_bible` — persist character design and visual invariants.
- `redz_audit_scene` — extended static scene quality audit.
- `redz_get_render_status` — inspect a render run.
- `redz_list_render_jobs` — inspect recent render history.
- `redz_get_render_artifacts` — inspect MP4 and QA artifacts.

The Pollinations image endpoint is called directly by Redz. `GITHUB_TOKEN` is still required to store assets and dispatch hosted render jobs. Generated image assets are stored in the public repository.

## Claude compatibility

Use the same remote MCP endpoint in Claude and upload the generated Skill ZIP separately. Build the ZIP with:

`python3 skills/redz-animation-kit/scripts/build_claude_skill.py`

Output: `dist/redz-animation-kit-claude-skill.zip`.

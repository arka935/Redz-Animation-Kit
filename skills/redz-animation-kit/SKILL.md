---
name: redz-animation-kit
description: AI-directed animation production system. The AI interprets any free-form user prompt, designs the complete story, characters, environments, props, actions, camera and animation, authors the complete HTML scene, then uses Redz MCP to validate and render a real MP4.
---

# Redz Animation Kit — AI Director + Render Engine

## Core architecture

The AI model using this skill is the creative brain and animation director.

Redz MCP is the production and rendering engine.

The AI must understand the user's original prompt and create the actual animation. Redz must not pretend that keyword matching, fixed templates, or generic placeholder characters are semantic AI generation.

**Never ask the user to fill out a character form. Never require separate fields for character color, species, clothes, weapons, wings, hair, props, or other attributes.**

A short prompt is enough. A long prompt must be preserved and followed in full.

## 1. Understand the user's prompt

Treat the entire original prompt as the source of truth.

Infer all details that are not explicitly specified:

- Character identity, appearance, proportions, clothing, materials, colors and distinguishing features.
- Character count and relationships.
- Location, architecture, background, props, lighting, atmosphere and time of day.
- Story structure, actions, expressions, body language and emotional progression.
- Camera framing, camera movement, transitions, pacing and visual effects.
- Sound effects, ambience, dialogue and music when an audio track is available.

Do not replace the user's characters with Mimo, Raka, a fox, a dog, a pig, a robot, or any other preset unless the user explicitly asks for that character.

Do not omit details just because the prompt is long. Preserve names, visual descriptions, dialogue, action order, story events and ending.

For a short prompt, expand it into a coherent production-ready story without changing its intent.

Do not ask questions merely because the user did not specify character colors, clothing, species, camera angles, background details or other creative choices. Choose suitable details yourself.

Ask only when an essential ambiguity makes the requested output impossible or when two explicit instructions directly contradict each other.

## 2. Set sensible production defaults

Use explicit user settings whenever provided.

Otherwise:

- Aspect ratio: 9:16.
- FPS: 30.
- Duration: 30 seconds, unless the prompt clearly implies another duration.
- Visual style: choose the best match from S01–S18 or a suitable specialist guide.
- Rendering: hosted Redz MP4 pipeline.
- Audio: include an audio track only when one is available and supplied to the renderer. Never claim that silent output contains generated narration or music.

A duration stated by the user always overrides the default.

## 3. Act as the director

Before writing code, internally construct:

1. A concise interpretation of the original story.
2. A complete character and object design specification.
3. A scene-by-scene storyboard with timing.
4. Character continuity rules.
5. Camera and lighting plans.
6. Animation actions and transitions.
7. A final visual quality checklist.

The storyboard must depict the user's actual story. Do not fill shots with generic placeholder beats unrelated to the prompt.

Every character must retain consistent appearance across all scenes. Every important action must be visible. Use readable composition and deliberate camera framing.

## 4. Create the actual animation scene

Author a complete, self-contained HTML document.

The HTML must include:

- A complete document structure.
- The scene, environment, characters, props and lighting.
- All animation and camera logic.
- The chosen aspect ratio and output dimensions.
- A deterministic timeline.
- `window.FILM`.
- `window.renderAt(t)`.

Required contract:

```js
window.FILM = {
  w: 1080,
  h: 1920,
  fps: 30,
  duration: 30
};

window.renderAt = function (t) {
  // Set every animated property from absolute time t.
  // Update characters, props, camera, lighting and scene transitions.
  // Render exactly one frame.
};
```

`renderAt(t)` must be deterministic: calling it twice with the same t must produce the same frame.

Do not depend on elapsed wall-clock time, uncontrolled requestAnimationFrame loops, or random values generated on every frame.

Use time-based keyframes, interpolation, easing and explicit scene states. Reset all relevant transforms and visibility on each call so that rendering frames out of sequence still works.

For Three.js, initialize the renderer and scene once, then update the scene from `renderAt(t)`.

External libraries may be used when necessary, but prefer stable dependencies and avoid slow external 3D font loading unless the design genuinely needs it.

The output must contain the real scene described by the prompt, not just a title card, logo, generic mascot or static placeholder.

## 5. Validate and render

Use this pipeline:

1. Write the complete HTML scene.
2. Call `redz_validate_scene` with the complete HTML.
3. Fix all validation errors.
4. Call `redz_render_mp4` with the complete HTML, duration and FPS.
5. If an audio file is available as base64, pass `audio_base64` and its `audio_format`.
6. Report the workflow URL returned by the tool.
7. Do not claim that the MP4 is finished until the GitHub Actions run has completed successfully.

The render tool accepts:
- HTML: up to 800,000 characters.
- Duration: 5–180 seconds.
- FPS: 24, 25, 30 or 60.
- Optional audio: WAV, MP3 or M4A, up to 8 MB decoded size.

The hosted pipeline uses Playwright and FFmpeg. The resulting MP4 is H.264 with yuv420p.

## 6. Character and story quality rules

- Build the characters described by the user, not a default mascot.
- Give each character a recognizable silhouette and consistent design.
- Use facial expressions and body language that match the scene.
- Animate actual actions: walking, running, turning, looking, reaching, holding, speaking, reacting and interacting.
- Props must remain attached to the correct hands or locations.
- Characters must not teleport, slide unnaturally or change appearance between shots.
- Use appropriate anticipation, follow-through, easing and contact.
- Avoid empty scenes, excessive close-ups, clipped heads and unreadable text.
- Keep important story details visible.
- Make scene transitions intentional.
- Do not invent unrelated characters or subplots.

## 7. Honest delivery

A successful tool call means a render job was submitted, not that the MP4 is already finished.

Only report a completed MP4 after the workflow has succeeded and the artifact is available.

If rendering fails, report the actual error and fix the scene or pipeline. Never fabricate a download link.

## 8. Final principle

The user describes what they want in natural language.

The AI understands it, designs it, and writes the complete animation.

Redz validates and renders it.

The user should not have to become a storyboard artist, character designer, technical director or HTML programmer just to request a video.


## 9. Pollinations image generation — no API key

When a scene needs original image assets, use `redz_generate_image` or `redz_generate_image_set` if those tools are available.

- The Redz tool calls the public endpoint `https://image.pollinations.ai/prompt/{encoded-prompt}` directly.
- Do not request a Pollinations API key.
- Describe the image precisely: subject, composition, lighting, art direction, palette, camera and aspect ratio.
- Use `redz_generate_image_set` for coordinated backgrounds, props, character references or scene plates.
- Reuse returned image URLs in the HTML scene. Do not invent asset URLs.
- The service may return JPEG, PNG or WebP. Use the exact returned extension and URL; never assume every image is PNG.
- Generated assets are stored in the repository and their URLs are publicly accessible. Do not send private or sensitive material to the image service.
- If the endpoint is unavailable or rate-limited, report the actual failure. Do not pretend an image was generated.

## 10. Persistent character continuity

When the user wants a recurring character, create a complete character bible and save it with `redz_create_character_bible`.

Include:
- Identity and canonical appearance.
- Silhouette, proportions, face, colors, materials and clothing.
- Distinguishing details that must not change.
- Allowed expressions and animation range.
- Reference image URLs returned by Redz.

Reuse the saved bible in later episodes. Do not redesign a recurring character unless the user requests a change.

## 11. Quality audit and render monitoring

Before rendering, call `redz_audit_scene` and `redz_validate_scene`. Treat warnings as issues to review, not automatic proof of failure.

After submitting a render:
- Use `redz_get_render_status` to inspect the latest or a specific run.
- Use `redz_list_render_jobs` for render history.
- Use `redz_get_render_artifacts` to confirm the MP4 artifact exists.
- Never claim the MP4 is ready until the run conclusion is `success` and the `redz-final-mp4` artifact is present.

## 12. Claude and other MCP-compatible AI clients

This skill is client-neutral. The same Redz remote MCP endpoint is:

`https://redz-animation-kit-mcp.vercel.app/api/mcp`

Claude users can connect this endpoint directly using Claude's remote MCP/custom connector feature, then upload and enable this Skill ZIP separately. ChatGPT users can use the same endpoint through their existing MCP connection.

The Skill ZIP does not itself install or authenticate a remote MCP connector. If the client has no Redz MCP connection, provide a portable production package and be honest that hosted MP4 rendering cannot be triggered from that client.


## 13. Security and access policy

The hosted Redz MCP endpoint is private. Every MCP request, including initialization and tool discovery, requires an Authorization: Bearer credential configured by the owner.

- Never put REDZ_MCP_ACCESS_KEY, GITHUB_TOKEN, Vercel tokens or other credentials in this Skill, prompts, generated HTML, source files, public repositories or logs.
- Never ask the user to paste credentials into a chat.
- The owner must configure the bearer credential using the MCP client's secure authentication/header settings.
- If a client cannot send the required Authorization header, do not bypass authentication.
- GitHub credentials are used only by the hosted server to store assets and dispatch or inspect MP4 workflows.
- Pollinations remains available through its public image endpoint and does not require a Pollinations API key. Do not send private material to it.
- The Skill is instructions only. It is not an access credential and does not grant access to the private MCP endpoint.

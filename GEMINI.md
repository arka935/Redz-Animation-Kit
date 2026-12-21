# Redz Animation Kit (`/redz-animation-kit`) - Universal Agent Entrypoint

This kit exposes **ONE single skill**: `skills/redz-animation-kit/SKILL.md`.
Works with Claude Code, Cursor, Codex, Gemini CLI, Antigravity, OpenCode, Windsurf, GitHub Copilot, and any coding agent.

When invoked or when the user asks to create, plan, voice, edit, or render any animation or video:
1. Read `skills/redz-animation-kit/SKILL.md`.
2. Ask 1-3 short clarifying questions ONLY if key parameters (topic, style, format/duration, audio) are unclear.
3. Load only the matching specialist playbook from `skills/redz-animation-kit/references/`.
4. Generate audio natively (zero ElevenLabs) using `skills/redz-animation-kit/scripts/gen_voice.py`, `sfx.py`, and `mix_audio.py`.
5. Normalize and verify the final deliverable as **one `.mp4`** via `scripts/to_mp4.py` and `scripts/verify_mp4.py`, inspecting the QA contact sheet before delivery.

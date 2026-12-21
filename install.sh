#!/usr/bin/env bash
set -euo pipefail

KIT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET="${1:-all}"
LEGACY_SKILLS="using-redz-animation-kit buat-video-ai storyboard-director ai-audio-studio remotion-motion-graphics hyperframes-html-video reels-explainer-styles cartoon-3d-shorts code-cartoon-canvas anime-action-sakuga blender-3d-python p5js-creative-coding motion-canvas-ts vocaloid-lyric-mv viral-video-remixer manim-math-explainer svg-lottie-kinetic audio-sfx-sync mp4-export-qc"

install_single_skill() {
  local dest="$1"
  mkdir -p "$dest"
  # Clean up any legacy v1/v2 multi-menu sub-skills so ONLY /redz-animation-kit appears
  for old in $LEGACY_SKILLS; do
    rm -rf "$dest/$old"
  done
  rm -rf "$dest/redz-animation-kit"
  cp -R "$KIT_DIR/skills/redz-animation-kit" "$dest/redz-animation-kit"
  echo "[redz-animation-kit] Installed single-menu skill (/redz-animation-kit) -> $dest/redz-animation-kit"
}

case "$TARGET" in
  claude)      install_single_skill "$HOME/.claude/skills" ;;
  cursor)      install_single_skill "$HOME/.cursor/skills" ;;
  codex)       install_single_skill "$HOME/.codex/skills" ;;
  gemini)      install_single_skill "$HOME/.gemini/skills" ;;
  opencode)    install_single_skill "$HOME/.config/opencode/skills" ;;
  antigravity) install_single_skill "$HOME/.antigravity/skills" ;;
  project)     install_single_skill "./.agents/skills" ;;
  all)
    install_single_skill "$HOME/.agents/skills"
    install_single_skill "$HOME/.claude/skills"
    install_single_skill "$HOME/.cursor/skills"
    install_single_skill "$HOME/.codex/skills"
    install_single_skill "$HOME/.gemini/skills"
    ;;
  *)
    install_single_skill "$TARGET"
    ;;
esac

echo "[redz-animation-kit] Running environment doctor..."
python3 "$KIT_DIR/skills/redz-animation-kit/scripts/doctor.py" || true

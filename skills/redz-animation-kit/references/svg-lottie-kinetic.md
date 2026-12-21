---
name: svg-lottie-kinetic
description: Convert Lottie JSON (airbnb/lottie-web), SVG path animations, CSS keyframes, GSAP web animations, or WebGL sketches into frame-accurate MP4 video.
---
# Lottie (`airbnb/lottie-web`), SVG & Kinetic Typography to MP4

Bridge web-only animation formats (Lottie JSON, SVG, CSS, GSAP, Canvas, WebGL) directly into deterministic, frame-accurate MP4 video.

## Deterministic Frame-Seek Pattern

Expose `window.renderOut(t)` (or `window.R(t)`) so `scripts/render_html_to_mp4.py` steps every frame cleanly with zero dropped frames:

```javascript
// Using airbnb/lottie-web
const anim = lottie.loadAnimation({
  container: document.getElementById('stage'),
  renderer: 'svg', // or 'canvas'
  loop: false,
  autoplay: false,
  animationData: MY_LOTTIE_JSON,
});
window.renderOut = (t) => {
  const frame = Math.min(Math.floor(t * anim.frameRate), anim.totalFrames - 1);
  anim.goToAndStop(frame, true);
};
```

## Unified MP4 Export

```bash
python3 scripts/render_html_to_mp4.py index.html out/raw_lottie.mp4 --duration 8 --fps 30 --width 540 --height 960 --scale 2
python3 scripts/to_mp4.py out/raw_lottie.mp4 -o out/final_lottie.mp4 --preset 9:16 --fps 30
python3 scripts/verify_mp4.py out/final_lottie.mp4
```

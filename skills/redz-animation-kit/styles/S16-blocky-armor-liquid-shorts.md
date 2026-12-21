# Blocky Armor Test & Liquids Test Shorts (Dual-Engine: Three.js + Blender)

Adapted from `@whothefukboris` Minecraft-style Blender Shorts prompts, engineered so **both Route A (Three.js WebGL — zero Blender needed!) and Route B (Blender MCP / headless `bpy`)** deliver the exact same viral 20-35s no-talking `9:16` (`1080x1920`, `30fps`) look.

## Originality & Legal Guardrail

- NEVER rip or download real Minecraft skins, textures, or game models.
- Always build **original blocky humanoid rigs** (~2.0m tall: 0.5m head, 0.75m torso, 0.25x0.75m limbs) with **procedurally generated 16x16 pixel textures** using nearest-neighbor filtering (`THREE.NearestFilter` in Three.js, `Closest` interpolation in Blender).

## Shared Visual Formula (Both Engines)

- **Format**: `1080x1920` (`9:16`), `30fps`, `20-35s`, no voiceover required (SFX-driven).
- **Studio Cyclorama**: Seamless curved matte-to-satin pink backdrop (`#E7739A`), slightly glossy floor (`roughness: 0.28`), soft front-left area key light + subtle back rim light to separate blocky edges.
- **Camera**: Chest-height `50mm` lens (`FOV ~39.6 deg` vertical / tuned so hero stands on left third and attacker/hazard enters from right third).
- **4 Procedural Armor Tiers** (16x16 pixel canvas textures):
  1. **Leather** (warm saddle brown `#8B5A2B` + stitched trim)
  2. **Gold** (bright metallic `#F2C94C`, low roughness `0.25`, metalness `0.85`)
  3. **Diamond** (cyan `#38E8E1` + crisp specular highlights)
  4. **Dark Obsidian / Nether-Edge** (charcoal `#231F26` + subtle purple `#8A4FFF` rim highlight)
- **Top HUD Overlay**: Blocky pixel label ("LEATHER ARMOR", "GOLD ARMOR", "DIAMOND ARMOR", "DARK ARMOR") + 16x16 pixel chestplate icon centered in the top safe zone (`y = 14%`).

## Two Viral Formats

### Format 1: Armor Test ("Can this armor survive a ___?")
- **3 Escalating Rounds** (weak -> medium -> absurd, e.g., slingshot/arrow -> anvil/cannon -> tank shell/laser):
  - **Build-up (0.0-2.0s)**: Attacker/weapon slides in on right; brief tension zoom.
  - **Impact Slow-Mo (`0.2x` time ramp for 1.5s)**: Projectile strikes chestplate -> muzzle flash + bright sparks + 30-60 rigid-body blocky cube debris + 6-frame damped camera shake.
  - **Verdict Beat (1.0s)**: Armor cracks/shatters (lower tiers) or deflects with metallic ping + smug head nod (top tier).

### Format 2: Liquids Test ("Can armor survive these liquids?")
- **4 Escalating Liquids** (rising viscosity & surface look):
  1. **Water**: Clear cyan-blue (`#38BDF8`, low viscosity, fast splash droplets).
  2. **Orange Juice**: Bright opaque-translucent orange (`#FB923C`, medium viscosity).
  3. **Black Oil**: Glossy pitch black (`#111114`, thick slow sheet + heavy drip).
  4. **Honey**: Golden amber (`#F59E0B`, ultra-viscous slow pour + sticky coat).
- Pour from overhead spout onto armored blocky hero; show glossy wet/coated shader transition on the armor surface.

## Route A: Three.js WebGL Implementation (Fastest, Works Everywhere)

Use `assets/boris-three-starter.html` + `scripts/render_html_to_mp4.py`:
1. **Curved Pink Cyclorama**: Extrude/bend a `PlaneGeometry` along a quarter-circle spline at `z = -3.5`, material `MeshStandardMaterial({ color: 0xE7739A, roughness: 0.35 })`.
2. **Procedural 16x16 Pixel Textures**: Draw onto an offscreen `16x16` `<canvas>`, wrap in `new THREE.CanvasTexture(c)`, set `tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false;`.
3. **Deterministic Slow-Mo Time Curve**: Map render time `t` to simulation time `simT(t)` using an analytical piecewise integrator that slows to `0.2x` during `[tImpact - 0.15, tImpact + 1.35]`.
4. **Debris & Liquid Simulation (Zero Physics Engine Needed)**:
   - **Armor Shatter Debris**: Spawn 48 instanced `BoxGeometry(0.12, 0.12, 0.12)` cubes with deterministic seeded initial velocities `(vx, vy, vz)`, gravity `-9.8`, and analytic floor bounce at `y = 0.06` (`restitution = 0.45`).
   - **Liquid Pour & Splash**: Use an `InstancedMesh` of 250-400 glossy spheres/cubes (`MeshPhysicalMaterial({ transmission, roughness, clearcoat: 1.0 })`) following analytic spout stream + collision deflection around the hero AABB + gradual wet-coat roughness/color blend on armor plates.
5. **Render & SFX**:
   - Render with `python3 scripts/render_html_to_mp4.py scene.html out/raw.mp4 --fps 30 --width 540 --height 960 --scale 2`.
   - Add punchy impact/splash SFX via `scripts/sfx.py` (`boom`, `hit`, `whoosh`, `pop`) and finalize via `scripts/to_mp4.py` + `scripts/verify_mp4.py`.

## Route B: Blender MCP / Headless `bpy` Implementation

Use when `blender` is installed and true Mantaflow fluid or Bullet rigid-body simulation is desired:
1. Build seamless curved cyclorama (`#E7739A`), 50mm camera, soft Area Key (left) + Rim (back).
2. Generate 16x16 PNGs via Pillow (`PIL`), load into Image Texture nodes with `interpolation = 'Closest'`.
3. **Armor Test**: Add Rigid Body (`ACTIVE`) to fractured armor cubes + floor (`PASSIVE`), animate time-remapping (`0.2x` around impact frame), add point-light muzzle flash + emission sparks.
4. **Liquids Test**: Set up Mantaflow Fluid Domain (`resolution_divisions = 128` for preview, `192` for final) with viscosity presets (Water `0.0`, Juice `0.05`, Oil `0.4`, Honey `1.2`).
5. Render to PNG sequence or MP4, mix SFX via `scripts/sfx.py` + `scripts/mix_audio.py`, and finalize through `scripts/to_mp4.py` + `scripts/verify_mp4.py`.

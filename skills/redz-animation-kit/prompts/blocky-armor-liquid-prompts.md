# Boris: Minecraft Blender Shorts Prompts

"Can this armor survive a tank?"

Blocky characters, one clean pink studio, a real weapon, slow motion at the hit. Brand new channels are pulling 80M+ views with only a dozen of these, and every frame is built in Blender from code. No game files, no AI video, $0.

This pack has the exact prompts to make your own with Claude (Claude Code or the Claude desktop app) driving Blender through Blender MCP. It renders on your own computer.

---

## Setup (once, about 10 minutes)

1. **Install Blender** (free, blender.org, version 4.2 or newer).
2. **Install Blender MCP.** Download `addon.py` from the blender-mcp project on GitHub. In Blender: Edit > Preferences > Add-ons > Install from Disk > pick `addon.py`, tick it on. Press N in the 3D view, open the BlenderMCP tab, click **Connect**.
3. **Connect Claude.** Install `uv` (one line from astral.sh), then in a terminal: `claude mcp add blender uvx blender-mcp`. In the Claude desktop app add the same server under Settings > Developer.
4. **Test it.** Ask Claude: "Add a red cube in Blender and tell me its location." If the cube appears, you are ready.

Keep Blender open the whole time. Claude builds, checks and renders inside it.

---

## How the format works (read once)

1. **One studio, always the same.** A seamless pink backdrop that curves into the floor, soft key light, no props. The viewer only looks at the hit.
2. **Two blocky characters.** A hero in armor and an attacker with a weapon. Square heads, box bodies, pixel textures. Never use real game skins or textures: you make your own.
3. **Three rounds that escalate.** Weak armor vs a small weapon, stronger armor vs a bigger weapon, the strongest armor vs something absurd. The label at the top changes every round.
4. **The hit is the video.** Ramp to slow motion right before impact, debris and sparks, a short freeze, then the result.
5. **20 to 35 seconds, no talking.** Music, impact sounds and a one-line title. It works in every language.

---

## PROMPT 1: build the studio and the characters (paste into Claude)

```
Use Blender MCP. Build a reusable scene for Minecraft-style "armor test" Shorts.

Studio:
- Vertical 1080x1920, 30 fps, Cycles (or EEVEE if my GPU is weak; ask me).
- A seamless backdrop: one curved plane, floor bending up into the wall, colour
  pink (hex E7739A), slightly glossy floor. Soft large area light from the front left,
  weak rim light from behind, soft contact shadows. Nothing else in the room.
- Camera at chest height of the characters, 50 mm, both characters fully in frame,
  hero on the left, attacker on the right.

Characters (make your own, never real game skins):
- Blocky humanoid rig: cube head, box torso, box arms and legs, pivots at shoulders,
  hips and neck so I can pose them. About 2 m tall.
- Textures: 16x16 pixel images made in code, scaled up with Closest interpolation so the
  pixels stay hard. Hero: brown hair, skin tone, cyan shirt, blue trousers. Attacker:
  green zombie-like villager in a torn brown robe with red eyes.
- Armor as separate pieces over the hero (helmet, chestplate, leggings, boots), each a
  slightly bigger box with its own 16x16 texture. Make 4 armor sets: leather (brown),
  gold (yellow with shine), diamond (cyan with sparkle), dark (near black with purple edges).

Save it as armor_studio.blend. Render one still of each armor set on the hero and show me.
```

---

## PROMPT 2: one armor test episode (the viral format)

```
Open armor_studio.blend with Blender MCP. Make a 30 second armor test Short.

Round 1 (0-9 s): leather armor vs a pump shotgun.
Round 2 (9-19 s): gold armor vs a minigun.
Round 3 (19-30 s): dark armor vs a tank that rolls into frame.

Every round:
- Top of the frame: the armor name in a blocky pixel font, white with a dark outline,
  for example "LEATHER ARMOR", with a matching 16x16 armor icon under it.
- The attacker raises the weapon (0.6 s), aims (0.4 s), fires.
- Time ramp: normal speed, then 0.2x for 1.5 s around the impact, then normal.
- On impact: muzzle flash, small cube debris (rigid body, little pixel cubes in the
  armor's colour), sparks, a short camera shake.
- Result: weak armor breaks into cubes and the hero falls; strong armor holds and the
  hero looks at the camera. Round 3 is the surprise: decide the ending and tell me why.
- Weapons are simple blocky models you build from boxes and cylinders, dark grey with
  one accent colour. No real brand logos.

Render 1080x1920 30 fps to armor_test.mp4. Before the full render, show me one frame
per round at full size so I can approve the look.
```

Swap the rounds for anything: chain armor vs a crossbow, glass armor vs a flamethrower, iron armor vs a meteor. Keep the order weak to absurd.

---

## PROMPT 3: the liquids test (the other format that blows up)

```
Open armor_studio.blend with Blender MCP. Make a 25 second Short: "Can armor survive
these liquids?"

Four rounds, about 6 s each: water, orange juice, black oil, honey.
- A big pixel-style bucket tips over above the hero and pours the liquid on him.
- Use a Mantaflow liquid simulation (domain just around the hero, resolution 128 to start,
  raise to 192 for the final), viscosity rising from water to honey.
- Water and juice splash and run off. Oil coats the armor and makes it glossy black.
  Honey stays on the helmet and drips slowly.
- The armor label at the top changes each round (copper, iron, gold, diamond).
- End on the honey round with the hero stuck, looking at the camera.

Bake the simulation, render 1080x1920 30 fps to liquids_test.mp4. Show me one frame per
round before the full render.
```

---

## PROMPT 4: sound, title and the last 10 %

```
Finish armor_test.mp4 (and liquids_test.mp4) with ffmpeg:
- One upbeat royalty-free track at low volume under everything.
- A heavy impact sound on every hit and a deep whoosh on every slow motion ramp
  (free sound effects; list the sources you used).
- Silence for the last 0.5 s before the biggest hit.
- Export a 1080x1920 mp4 at 30 fps, AAC audio, under 60 MB.
Then write me 5 titles in this pattern: "Can <ARMOR> Armor Survive <WEAPON>? 💀"
and pick the one where the weapon sounds the most absurd.
```

---

## What makes them go viral

- **The question is the title.** "Can X survive Y?" Viewers stay to see the answer.
- **Weak to absurd.** Never start with the biggest weapon. The last round must be the one people comment about.
- **The hit in slow motion.** Every round has one clear moment. Cut anything that is not leading to it.
- **Same studio every time.** People recognise your channel in one frame. Change only the armor, the weapon and the label.
- **Short.** 20 to 35 seconds, so it loops and gets rewatched.

## If something goes wrong

- **Claude cannot see Blender:** the BlenderMCP tab must say connected. Click Connect again, then restart Claude.
- **Pixels look blurry:** every texture node must use Closest interpolation, not Linear.
- **Render takes forever:** switch to EEVEE, lower samples to 64, render the hits only in Cycles.
- **Debris flies too far:** lower the rigid body impulse, raise the cube mass, add a little damping.
- **Liquid looks blocky:** raise the domain resolution for the final bake only, keep 128 while testing.

Made by @whothefukboris. Follow for the next drop.

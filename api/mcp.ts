import { createMcpHandler } from "mcp-handler";
import { z } from "zod";

const OWNER = "arka935";
const REPO = "Redz-Animation-Kit";
const ROOT = "skills/redz-animation-kit/";

const styles = [
  ["S01", "Pixel art explainer"],
  ["S02", "Newspaper collage"],
  ["S03", "Flat explainer"],
  ["S04", "MS Paint stick figures"],
  ["S05", "3D reconstruction"],
  ["S06", "Low poly shorts"],
  ["S07", "3D cartoon shorts - Three.js"],
  ["S08", "3D cartoon shorts - Blender"],
  ["S09", "Stick stories"],
  ["S10", "Editorial paper collage"],
  ["S11", "PS1 low-poly film"],
  ["S12", "PS1 vertical shorts"],
  ["S13", "Hand-drawn ink and watercolour"],
  ["S14", "Editorial mind reel"],
  ["S15", "Roblox-style story shorts"],
  ["S16", "Blocky Armor and Liquids"],
  ["S17", "Motion-defined optical illusion"],
  ["S18", "3D cutaway animation"]
];

const handler = createMcpHandler((server) => {
  server.registerTool(
    "redz_list_styles",
    {
      description: "List all 18 Redz Animation Kit styles.",
      inputSchema: z.object({})
    },
    async () => ({
      content: [{
        type: "text",
        text: styles.map(([id, name]) => `${id}: ${name}`).join("\n")
      }]
    })
  );

  server.registerTool(
    "redz_read_guide",
    {
      description: "Read a Markdown guide from Redz Animation Kit. Use a path under skills/redz-animation-kit/.",
      inputSchema: z.object({
        path: z.string().min(1).max(240)
      })
    },
    async ({ path }) => {
      const clean = path.replace(/^\/+/, "");

      if (
        !clean.startsWith(ROOT) ||
        !clean.endsWith(".md") ||
        clean.includes("..") ||
        clean.includes("\\")
      ) {
        return {
          isError: true,
          content: [{
            type: "text",
            text: "Invalid guide path."
          }]
        };
      }

      const url =
        `https://raw.githubusercontent.com/${OWNER}/${REPO}/main/` +
        clean.split("/").map(encodeURIComponent).join("/");

      const response = await fetch(url);

      if (!response.ok) {
        return {
          isError: true,
          content: [{
            type: "text",
            text: `Guide not found: HTTP ${response.status}`
          }]
        };
      }

      const content = await response.text();

      return {
        content: [{
          type: "text",
          text: content.slice(0, 40000)
        }]
      };
    }
  );

  server.registerTool(
    "redz_create_production_brief",
    {
      description: "Create a production brief for a Redz Animation Kit video.",
      inputSchema: z.object({
        topic: z.string().min(3).max(1200),
        style: z.string().default("S07 - 3D cartoon Three.js"),
        aspect_ratio: z.enum(["9:16", "16:9", "1:1"]).default("9:16"),
        duration: z.number().int().min(5).max(180).default(30),
        fps: z.union([
          z.literal(24),
          z.literal(25),
          z.literal(30),
          z.literal(60)
        ]).default(30),
        audio: z.string().default("Indonesian voiceover + SFX")
      })
    },
    async ({ topic, style, aspect_ratio, duration, fps, audio }) => ({
      content: [{
        type: "text",
        text: [
          "REDZ ANIMATION KIT - PRODUCTION BRIEF",
          `Topic: ${topic}`,
          `Style: ${style}`,
          `Format: ${aspect_ratio}`,
          `Duration: ${duration}s`,
          `FPS: ${fps}`,
          `Audio: ${audio}`,
          "",
          "Production pipeline:",
          "1. Review the matching style guide.",
          "2. Create script and storyboard.",
          "3. Build the scene using Three.js or Blender.",
          "4. Render locally using Node.js/Python and FFmpeg.",
          "5. Normalize and verify the final MP4.",
          "",
          "This MCP prepares production plans and retrieves guides. Actual video rendering runs locally."
        ].join("\n")
      }]
    })
  );

  server.registerTool(
    "redz_create_storyboard",
    {
      description: "Create a timed cinematic storyboard with shots, character actions, camera directions, audio cues and continuity notes.",
      inputSchema: z.object({
        topic: z.string().min(3).max(1200),
        style: z.string().default("S07 - 3D cartoon shorts - Three.js"),
        aspect_ratio: z.enum(["9:16", "16:9", "1:1"]).default("9:16"),
        duration: z.number().int().min(5).max(180).default(35),
        fps: z.union([z.literal(24), z.literal(25), z.literal(30), z.literal(60)]).default(30)
      })
    },
    async ({ topic, style, aspect_ratio, duration, fps }) => {
      const beats = [
        ["HOOK", "Open with the most intriguing visual moment.", "Fast cinematic push-in.", "Impact and short whoosh."],
        ["SETUP", "Establish the location, character and goal.", "Wide establishing shot, slow dolly.", "Location ambience."],
        ["INCITING MOMENT", "Introduce the event that changes the situation.", "Medium shot into reaction close-up.", "Synchronized sound accent."],
        ["REACTION", "Show emotion through face, posture and eye direction.", "Expressive close-up.", "Brief ambience dip."],
        ["DEVELOPMENT", "Show an attempt, interaction or discovery.", "Tracking shot with consistent screen direction.", "Movement sounds and music."],
        ["TURNING POINT", "Deliver the key reveal or decision.", "Controlled orbit or low-angle move.", "Musical lift."],
        ["PAYOFF", "Show the consequence and emotional resolution.", "Hero shot with a gentle push-in.", "Resolving musical cue."],
        ["ENDING", "Finish with a memorable image or closing message.", "Stable final composition.", "Clean audio tail."]
      ];

      const count = Math.max(4, Math.min(24, Math.ceil(duration / 4.5)));
      const base = Math.floor(duration / count);
      const remainder = duration % count;
      let time = 0;
      const shots = [];

      for (let i = 0; i < count; i++) {
        const seconds = base + (i < remainder ? 1 : 0);
        const beat = beats[Math.min(7, Math.floor(i * 8 / count))];
        const start = time;
        time += seconds;
        shots.push([
          "SHOT " + String(i + 1).padStart(2, "0") + " — " + beat[0],
          "Time: " + start + "s–" + time + "s (" + seconds + "s)",
          "Action: " + beat[1],
          "Camera: " + beat[2],
          "Audio: " + beat[3],
          "Continuity: Keep character design, clothing, props, lighting direction and screen direction consistent."
        ].join("\n"));
      }

      return {
        content: [{
          type: "text",
          text: [
            "REDZ ANIMATION KIT — CINEMATIC STORYBOARD",
            "Topic: " + topic,
            "Style: " + style,
            "Format: " + aspect_ratio,
            "Duration: " + duration + "s | FPS: " + fps,
            "Shots: " + count,
            "",
            ...shots.flatMap(s => [s, ""])
          ].join("\n")
        }]
      };
    }
  );

  server.registerTool(
    "redz_generate_threejs_scene",
    {
      description: "Generate a runnable Three.js procedural starter scene with lighting, camera, character placeholder and smooth animation. Returns source code, not an MP4.",
      inputSchema: z.object({
        topic: z.string().min(3).max(1200),
        aspect_ratio: z.enum(["9:16", "16:9", "1:1"]).default("9:16"),
        fps: z.union([z.literal(24), z.literal(25), z.literal(30), z.literal(60)]).default(30)
      })
    },
    async ({ topic, aspect_ratio, fps }) => {
      const code = `// REDZ ANIMATION KIT — THREE.JS SCENE
// Topic: ${topic.replace(/[\r\n]+/g, " ").replace(/\*\//g, "* /").slice(0, 240)}
// Format: ${aspect_ratio} | Target FPS: ${fps}
// Starter scene: replace primitive geometry with production character assets.

import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101827);
scene.fog = new THREE.Fog(0x101827, 10, 28);

const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 3.2, 8.5);
camera.lookAt(0, 1.3, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.style.margin = "0";
document.body.style.overflow = "hidden";
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xc8e2ff, 0x263044, 2));
const key = new THREE.DirectionalLight(0xffe2c2, 3);
key.position.set(-4, 8, 5);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
scene.add(key);

const rim = new THREE.PointLight(0x42a5ff, 30, 14);
rim.position.set(3, 4, -3);
scene.add(rim);

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(30, 30),
  new THREE.MeshStandardMaterial({ color: 0x263449, roughness: 0.9 })
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const character = new THREE.Group();
scene.add(character);

const bodyMat = new THREE.MeshStandardMaterial({ color: 0x3979a8, roughness: 0.7 });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x172233 });
const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
const glowMat = new THREE.MeshStandardMaterial({
  color: 0x72d8ff, emissive: 0x164c70
});

function sphere(parent, radius, position, material, scale = [1,1,1]) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 32, 24), material
  );
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

sphere(character, 0.55, [0,1.05,0], bodyMat, [0.78,1,0.52]);
sphere(character, 0.58, [0,2.05,0.02], bodyMat, [1,0.92,0.86]);
sphere(character, 0.19, [-0.38,2.53,0], darkMat, [0.72,1.25,0.55]);
sphere(character, 0.19, [0.38,2.53,0], darkMat, [0.72,1.25,0.55]);
sphere(character, 0.105, [-0.22,2.12,0.72], eyeMat, [0.8,1.1,0.45]);
sphere(character, 0.105, [0.22,2.12,0.72], eyeMat, [0.8,1.1,0.45]);
sphere(character, 0.052, [-0.20,2.11,0.77], darkMat);
sphere(character, 0.052, [0.24,2.11,0.77], darkMat);
sphere(character, 0.09, [0,2.34,0.78], glowMat, [1.1,0.65,0.45]);

const leftArm = sphere(character, 0.16, [-0.65,1.35,0], bodyMat, [0.72,1.8,0.8]);
const rightArm = sphere(character, 0.16, [0.65,1.35,0], bodyMat, [0.72,1.8,0.8]);
const leftLeg = sphere(character, 0.19, [-0.25,0.42,0], darkMat, [0.8,1.5,0.9]);
const rightLeg = sphere(character, 0.19, [0.25,0.42,0], darkMat, [0.8,1.5,0.9]);

const clock = new THREE.Clock();
const cameraStart = camera.position.clone();

function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  character.position.y = 0.045 * Math.sin(t * 2.2);
  character.rotation.y = 0.12 * Math.sin(t * 0.55);
  leftArm.rotation.z = 0.12 * Math.sin(t * 2);
  rightArm.rotation.z = -0.12 * Math.sin(t * 2);
  leftLeg.rotation.x = 0.08 * Math.sin(t * 2);
  rightLeg.rotation.x = -0.08 * Math.sin(t * 2);

  camera.position.x = cameraStart.x + Math.sin(t * 0.18) * 0.35;
  camera.lookAt(0, 1.35, 0);
  renderer.render(scene, camera);
}
animate();

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
});
`;

      return {
        content: [{
          type: "text",
          text: code
        }]
      };
    }
  );

});

export default { fetch: handler };

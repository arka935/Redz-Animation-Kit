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
});

export default { fetch: handler };

import { createMcpHandler } from "mcp-handler";
import { z } from "zod";
import { randomUUID } from "node:crypto";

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

type SceneReport = {
  valid: boolean;
  errors: string[];
  warnings: string[];
};

function inspectScene(html: string): SceneReport {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!/<html[\s>]/i.test(html)) {
    errors.push("Dokumen harus berupa HTML lengkap.");
  }

  if (!/window\s*\.\s*FILM\s*=/.test(html)) {
    errors.push("Scene harus mendefinisikan window.FILM.");
  }

  if (!/window\s*\.\s*renderAt\s*=/.test(html)) {
    errors.push("Scene harus mendefinisikan window.renderAt = function(t) atau arrow function.");
  }

  if (/requestAnimationFrame\s*\(/.test(html)) {
    warnings.push("requestAnimationFrame terdeteksi. Pastikan renderAt(t) mengatur seluruh scene berdasarkan waktu t dan tidak bergantung pada animasi real-time.");
  }

  if (/Math\.random\s*\(/.test(html)) {
    warnings.push("Math.random terdeteksi. Gunakan nilai acak yang dibuat sekali saat inisialisasi, bukan saat render setiap frame.");
  }

  if (html.length < 500) {
    warnings.push("Scene sangat pendek. Periksa apakah semua elemen visual sudah dibuat.");
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}

async function githubUpload(
  path: string,
  bytes: Buffer,
  message: string,
  token: string
): Promise<{ ok: boolean; detail: string }> {
  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  const response = await fetch(
    `https://api.github.com/repos/${OWNER}/${REPO}/contents/${encodedPath}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message,
        content: bytes.toString("base64"),
        branch: "main"
      })
    }
  );

  if (!response.ok) {
    return {
      ok: false,
      detail: `HTTP ${response.status}: ${(await response.text()).slice(0, 1200)}`
    };
  }

  return { ok: true, detail: "uploaded" };
}

const handler = createMcpHandler((server) => {
  server.registerTool(
    "redz_list_styles",
    {
      description: "List all 18 visual styles supported by Redz Animation Kit. The AI chooses a suitable style based on the user's prompt.",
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
      description: "Read a Redz Markdown style guide or production reference. Only use paths inside skills/redz-animation-kit/.",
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
          content: [{ type: "text", text: "Invalid guide path." }]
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
      description: "Package the user's complete free-form prompt and production settings. The AI, not this tool, interprets the story and designs the characters and scenes.",
      inputSchema: z.object({
        topic: z.string().trim().min(1).max(12000),
        style: z.string().default("AI-selected from the original prompt"),
        aspect_ratio: z.enum(["9:16", "16:9", "1:1"]).default("9:16"),
        duration: z.number().int().min(5).max(180).default(30),
        fps: z.union([
          z.literal(24),
          z.literal(25),
          z.literal(30),
          z.literal(60)
        ]).default(30),
        audio: z.string().default("Silent unless an audio track is supplied")
      })
    },
    async ({ topic, style, aspect_ratio, duration, fps, audio }) => ({
      content: [{
        type: "text",
        text: [
          "REDZ PRODUCTION BRIEF",
          "",
          "ORIGINAL USER PROMPT — SOURCE OF TRUTH:",
          topic,
          "",
          `Visual style: ${style}`,
          `Aspect ratio: ${aspect_ratio}`,
          `Duration: ${duration}s`,
          `Frame rate: ${fps}fps`,
          `Audio: ${audio}`,
          "",
          "AI DIRECTOR RESPONSIBILITIES:",
          "Interpret the complete original prompt.",
          "Infer character designs, objects, environments, actions, camera language, pacing and scene transitions.",
          "Preserve all named characters and explicit details.",
          "Fill unspecified details creatively without asking the user to complete character forms.",
          "Create a complete animation scene and implement the deterministic renderAt(t) contract.",
          "",
          "RENDER ENGINE:",
          "Redz validates the HTML scene and renders it to MP4 using Playwright and FFmpeg."
        ].join("\n")
      }]
    })
  );

  server.registerTool(
    "redz_create_storyboard",
    {
      description: "Prepare a timing framework for a storyboard. The AI must interpret the original prompt and write the actual scene content; this tool does not invent or replace the user's story.",
      inputSchema: z.object({
        topic: z.string().trim().min(1).max(12000),
        duration: z.number().int().min(5).max(180).default(30),
        aspect_ratio: z.enum(["9:16", "16:9", "1:1"]).default("9:16"),
        fps: z.union([
          z.literal(24),
          z.literal(25),
          z.literal(30),
          z.literal(60)
        ]).default(30)
      })
    },
    async ({ topic, duration, aspect_ratio, fps }) => {
      const count = Math.max(3, Math.min(18, Math.ceil(duration / 4)));
      const shots = Array.from({ length: count }, (_, i) => {
        const start = (i * duration) / count;
        const end = ((i + 1) * duration) / count;

        return `SHOT ${String(i + 1).padStart(2, "0")}: ${start.toFixed(2)}s–${end.toFixed(2)}s\nAI director: determine the actual event, character performance, setting, camera and transition from the original story.`;
      });

      return {
        content: [{
          type: "text",
          text: [
            "REDZ STORYBOARD TIMELINE",
            `Duration: ${duration}s`,
            `Aspect ratio: ${aspect_ratio}`,
            `FPS: ${fps}`,
            "",
            "COMPLETE ORIGINAL PROMPT:",
            topic,
            "",
            "The AI must write the real visual content for every shot. The timeline below is only a timing framework.",
            "",
            ...shots
          ].join("\n")
        }]
      };
    }
  );

  server.registerTool(
    "redz_validate_scene",
    {
      description: "Validate a complete HTML animation before rendering. Requires window.FILM and deterministic window.renderAt(t).",
      inputSchema: z.object({
        html: z.string().min(100).max(800000)
      })
    },
    async ({ html }) => {
      const report = inspectScene(html);

      return {
        isError: !report.valid,
        content: [{
          type: "text",
          text: [
            report.valid ? "SCENE VALIDATION: PASS" : "SCENE VALIDATION: FAIL",
            "",
            ...(report.errors.length
              ? ["ERRORS:", ...report.errors.map(x => `- ${x}`), ""]
              : []),
            ...(report.warnings.length
              ? ["WARNINGS:", ...report.warnings.map(x => `- ${x}`), ""]
              : ["No warnings.", ""]),
            `HTML size: ${Buffer.byteLength(html, "utf8")} bytes`
          ].join("\n")
        }]
      };
    }
  );

  server.registerTool(
    "redz_render_mp4",
    {
      description: "Render the AI-authored complete HTML animation into a real MP4 using GitHub Actions, Playwright and FFmpeg. The AI must create the full scene itself and pass the HTML here. Optional audio_base64 accepts one audio track in WAV, MP3 or M4A format.",
      inputSchema: z.object({
        html: z.string().min(100).max(800000),
        duration: z.number().int().min(5).max(180).default(10),
        fps: z.union([
          z.literal(24),
          z.literal(25),
          z.literal(30),
          z.literal(60)
        ]).default(30),
        audio_base64: z.string().max(11000000).optional(),
        audio_format: z.enum(["wav", "mp3", "m4a"]).default("wav")
      })
    },
    async ({ html, duration, fps, audio_base64, audio_format }) => {
      const report = inspectScene(html);

      if (!report.valid) {
        return {
          isError: true,
          content: [{
            type: "text",
            text: [
              "Scene belum dapat dirender.",
              ...report.errors.map(x => `- ${x}`),
              "",
              "Perbaiki HTML dan jalankan validasi lagi."
            ].join("\n")
          }]
        };
      }

      const token = process.env.GITHUB_TOKEN;

      if (!token) {
        return {
          isError: true,
          content: [{
            type: "text",
            text: "GITHUB_TOKEN belum tersedia di environment Vercel."
          }]
        };
      }

      const jobId = randomUUID();
      const htmlPath = `renders/jobs/${jobId}.html`;

      const htmlUpload = await githubUpload(
        htmlPath,
        Buffer.from(html, "utf8"),
        `Add Redz animation job ${jobId}`,
        token
      );

      if (!htmlUpload.ok) {
        return {
          isError: true,
          content: [{
            type: "text",
            text: `Upload scene gagal: ${htmlUpload.detail}`
          }]
        };
      }

      let audioPath = "";

      if (audio_base64) {
        const audioBytes = Buffer.from(audio_base64, "base64");

        if (
          audioBytes.length < 100 ||
          audioBytes.length > 8 * 1024 * 1024
        ) {
          return {
            isError: true,
            content: [{
              type: "text",
              text: "Audio harus berukuran antara 100 byte dan 8 MB."
            }]
          };
        }

        audioPath = `renders/jobs/${jobId}-audio.${audio_format}`;

        const audioUpload = await githubUpload(
          audioPath,
          audioBytes,
          `Add Redz audio track ${jobId}`,
          token
        );

        if (!audioUpload.ok) {
          return {
            isError: true,
            content: [{
              type: "text",
              text: `Scene terunggah, tetapi audio gagal diunggah: ${audioUpload.detail}`
            }]
          };
        }
      }

      const dispatch = await fetch(
        `https://api.github.com/repos/${OWNER}/${REPO}/actions/workflows/redz-render-mp4.yml/dispatches`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            ref: "main",
            inputs: {
              html_path: htmlPath,
              duration: String(duration),
              fps: String(fps),
              audio_path: audioPath
            }
          })
        }
      );

      if (!dispatch.ok) {
        return {
          isError: true,
          content: [{
            type: "text",
            text: `Scene terunggah, tetapi GitHub Actions gagal dipicu: HTTP ${dispatch.status}: ${(await dispatch.text()).slice(0, 1200)}`
          }]
        };
      }

      return {
        content: [{
          type: "text",
          text: [
            "REDZ RENDER JOB BERHASIL DIKIRIM",
            `Job ID: ${jobId}`,
            `Duration: ${duration}s`,
            `FPS: ${fps}`,
            `Audio: ${audioPath ? "Included" : "Tidak disertakan"}`,
            `Scene: ${htmlPath}`,
            "",
            `Workflow: https://github.com/${OWNER}/${REPO}/actions/workflows/redz-render-mp4.yml`,
            "",
            "Buka workflow untuk memantau proses. Setelah status berhasil, unduh artifact redz-final-mp4."
          ].join("\n")
        }]
      };
    }
  );
});

export default { fetch: handler };

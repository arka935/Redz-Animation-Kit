import { createMcpHandler } from "mcp-handler";
import { z } from "zod";
import { createPublicKey, randomUUID, verify } from "node:crypto";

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


async function pollinationsImage(
  prompt: string,
  width: number,
  height: number,
  seed?: number
): Promise<{ bytes: Buffer; ext: string; mime: string }> {
  const params = new URLSearchParams({
    width: String(width),
    height: String(height),
    nologo: "true"
  });
  if (seed !== undefined) params.set("seed", String(seed));

  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?${params.toString()}`;
  const response = await fetch(url, {
    signal: AbortSignal.timeout(120000),
    headers: { Accept: "image/*" }
  });

  if (!response.ok) {
    throw new Error(`Pollinations HTTP ${response.status}: ${(await response.text()).slice(0, 500)}`);
  }

  const mime = (response.headers.get("content-type") || "").split(";")[0].toLowerCase();
  const bytes = Buffer.from(await response.arrayBuffer());

  if (!bytes.length || bytes.length > 15 * 1024 * 1024) {
    throw new Error(`Ukuran gambar tidak valid: ${bytes.length} bytes.`);
  }

  let ext = "";
  let actualMime = "";
  if (bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) {
    ext = "jpg"; actualMime = "image/jpeg";
  } else if (bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) {
    ext = "png"; actualMime = "image/png";
  } else if (bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") {
    ext = "webp"; actualMime = "image/webp";
  } else {
    throw new Error(`Respons bukan gambar JPEG/PNG/WebP. Content-Type: ${mime || "unknown"}`);
  }

  return { bytes, ext, mime: actualMime };
}

async function githubGet(path: string, token: string): Promise<any> {
  const response = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28"
    },
    signal: AbortSignal.timeout(30000)
  });
  if (!response.ok) {
    throw new Error(`GitHub API HTTP ${response.status}: ${(await response.text()).slice(0, 700)}`);
  }
  return response.json();
}

function githubRaw(path: string): string {
  return `https://raw.githubusercontent.com/${OWNER}/${REPO}/main/${path.split("/").map(encodeURIComponent).join("/")}`;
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


  // Pollinations public image endpoint — no API key.
  server.registerTool(
    "redz_generate_image",
    {
      description: "Generate an original image directly through the public Pollinations image endpoint without an API key. Automatically detects JPEG, PNG or WebP, stores it in the Redz asset library and returns its URL.",
      inputSchema: z.object({
        prompt: z.string().trim().min(3).max(3000),
        width: z.number().int().min(512).max(2048).default(1024),
        height: z.number().int().min(512).max(2048).default(1024),
        seed: z.number().int().optional()
      })
    },
    async ({ prompt, width, height, seed }) => {
      const token = process.env.GITHUB_TOKEN;
      if (!token) return { isError: true, content: [{ type: "text", text: "GITHUB_TOKEN belum tersedia. Diperlukan untuk menyimpan gambar ke repository." }] };

      try {
        const result = await pollinationsImage(prompt, width, height, seed);
        const id = randomUUID();
        const path = `renders/assets/${id}.${result.ext}`;
        const uploaded = await githubUpload(path, result.bytes, `Add Pollinations image asset ${id}`, token);
        if (!uploaded.ok) throw new Error(uploaded.detail);

        return { content: [{ type: "text", text: JSON.stringify({
          success: true, provider: "Pollinations public image endpoint",
          authentication: "No Pollinations API key used",
          prompt, width, height, format: result.ext, mime: result.mime,
          bytes: result.bytes.length, path, url: githubRaw(path)
        }, null, 2) }] };
      } catch (e) {
        return { isError: true, content: [{ type: "text", text: `Image generation failed: ${e instanceof Error ? e.message : String(e)}` }] };
      }
    }
  );

  // Generate up to four visual assets in one request.
  server.registerTool(
    "redz_generate_image_set",
    {
      description: "Generate a coordinated set of up to four distinct images from prompts using Pollinations without an API key. Saves each image and returns all asset URLs.",
      inputSchema: z.object({
        prompts: z.array(z.string().trim().min(3).max(2500)).min(2).max(4),
        width: z.number().int().min(512).max(2048).default(1024),
        height: z.number().int().min(512).max(2048).default(1024)
      })
    },
    async ({ prompts, width, height }) => {
      const token = process.env.GITHUB_TOKEN;
      if (!token) return { isError: true, content: [{ type: "text", text: "GITHUB_TOKEN belum tersedia." }] };

      const results = [];
      try {
        for (let i = 0; i < prompts.length; i++) {
          const image = await pollinationsImage(prompts[i], width, height);
          const id = randomUUID();
          const path = `renders/assets/${id}.${image.ext}`;
          const uploaded = await githubUpload(path, image.bytes, `Add Pollinations image set asset ${id}`, token);
          if (!uploaded.ok) throw new Error(uploaded.detail);
          results.push({ index: i + 1, prompt: prompts[i], format: image.ext, bytes: image.bytes.length, path, url: githubRaw(path) });
        }
        return { content: [{ type: "text", text: JSON.stringify({ success: true, count: results.length, provider: "Pollinations public endpoint", assets: results }, null, 2) }] };
      } catch (e) {
        return { isError: true, content: [{ type: "text", text: `Image set failed after ${results.length} image(s): ${e instanceof Error ? e.message : String(e)}\n${JSON.stringify(results)}` }] };
      }
    }
  );

  // Persistent character bible for visual continuity across episodes.
  server.registerTool(
    "redz_create_character_bible",
    {
      description: "Save an AI-authored character bible with appearance, personality, proportions, wardrobe, visual invariants and reference image URLs. Returns a permanent repository URL for reuse across scenes and episodes.",
      inputSchema: z.object({
        name: z.string().trim().min(1).max(100),
        description: z.string().trim().min(20).max(12000),
        visual_invariants: z.array(z.string().trim().min(2).max(500)).max(30).default([]),
        reference_image_urls: z.array(z.string().url()).max(8).default([])
      })
    },
    async ({ name, description, visual_invariants, reference_image_urls }) => {
      const token = process.env.GITHUB_TOKEN;
      if (!token) return { isError: true, content: [{ type: "text", text: "GITHUB_TOKEN belum tersedia." }] };

      const id = randomUUID();
      const path = `renders/characters/${id}.json`;
      const bible = {
        schema: "redz-character-bible-v1",
        id, name, description, visual_invariants, reference_image_urls,
        created_at: new Date().toISOString(),
        instruction: "Preserve this character identity and visual invariants in every scene. Do not redesign without explicit user direction."
      };
      const uploaded = await githubUpload(path, Buffer.from(JSON.stringify(bible, null, 2)), `Add character bible ${name}`, token);
      if (!uploaded.ok) return { isError: true, content: [{ type: "text", text: uploaded.detail }] };
      return { content: [{ type: "text", text: JSON.stringify({ success: true, character_bible: bible, path, url: githubRaw(path) }, null, 2) }] };
    }
  );

  // Browse generated image assets.
  server.registerTool(
    "redz_list_image_assets",
    {
      description: "List generated Redz image assets stored in renders/assets, including real file formats, sizes and direct URLs.",
      inputSchema: z.object({ limit: z.number().int().min(1).max(100).default(30) })
    },
    async ({ limit }) => {
      const token = process.env.GITHUB_TOKEN;
      if (!token) return { isError: true, content: [{ type: "text", text: "GITHUB_TOKEN belum tersedia." }] };
      try {
        const data = await githubGet("contents/renders/assets?ref=main", token);
        const assets = (Array.isArray(data) ? data : []).filter((x: any) => x.type === "file").slice(0, limit).map((x: any) => ({
          name: x.name, size: x.size, path: x.path, url: githubRaw(x.path), sha: x.sha
        }));
        return { content: [{ type: "text", text: JSON.stringify({ count: assets.length, assets }, null, 2) }] };
      } catch (e) {
        return { isError: true, content: [{ type: "text", text: e instanceof Error ? e.message : String(e) }] };
      }
    }
  );

  // Static scene quality audit.
  server.registerTool(
    "redz_audit_scene",
    {
      description: "Run an extended static quality audit on an AI-authored HTML scene. Checks render contract, dimensions, deterministic rendering risks, external assets, missing metadata and common timeline hazards. This is a static audit, not a visual render test.",
      inputSchema: z.object({ html: z.string().min(100).max(800000) })
    },
    async ({ html }) => {
      const checks: string[] = [];
      const warnings: string[] = [];
      const errors: string[] = [];
      if (!/<html[\s>]/i.test(html)) errors.push("Missing complete HTML document.");
      if (!/window\s*\.\s*FILM\s*=/.test(html)) errors.push("Missing window.FILM.");
      if (!/window\s*\.\s*renderAt\s*=/.test(html)) errors.push("Missing window.renderAt.");
      if (!/width\s*:\s*(720|1080|1920)/i.test(html) && !/w\s*:\s*(720|1080|1920)/i.test(html)) warnings.push("Could not identify a common output width.");
      if (/requestAnimationFrame\s*\(/.test(html)) warnings.push("requestAnimationFrame found; ensure renderAt(t) remains deterministic.");
      if (/Math\.random\s*\(/.test(html)) warnings.push("Math.random found; generate random values once during initialization.");
      if (/Date\.now\s*\(|performance\.now\s*\(/.test(html)) warnings.push("Wall-clock timing found; use absolute timeline time.");
      if (/setInterval\s*\(|setTimeout\s*\(/.test(html)) warnings.push("Timer-based animation found; it may not render deterministically.");
      if (/https?:\/\/(?!raw\.githubusercontent\.com|images\.unsplash\.com|fonts\.googleapis\.com)/i.test(html)) warnings.push("External network resources detected; verify availability during hosted rendering.");
      if (!/<meta[^>]+name=["']viewport["']/i.test(html)) warnings.push("Missing viewport metadata.");
      if (!/window\.FILM\s*=\s*\{[^}]*duration/s.test(html)) warnings.push("FILM duration metadata may be missing.");
      if (!/window\.FILM\s*=\s*\{[^}]*fps/s.test(html)) warnings.push("FILM FPS metadata may be missing.");
      if (html.length < 1500) warnings.push("Scene source is unusually short; verify that it contains a complete animation.");
      checks.push("HTML document", "FILM/renderAt contract", "timeline determinism heuristics", "external dependency scan", "metadata scan");
      return { content: [{ type: "text", text: JSON.stringify({
        audit: errors.length ? "FAIL" : warnings.length ? "PASS_WITH_WARNINGS" : "PASS",
        checks, errors, warnings, html_bytes: Buffer.byteLength(html, "utf8"),
        note: "Static analysis only. A successful audit does not prove visual quality or guarantee a successful MP4 render."
      }, null, 2) }] };
    }
  );

  // Check latest or a specific render run.
  server.registerTool(
    "redz_get_render_status",
    {
      description: "Check the live GitHub Actions MP4 render status. Pass a run_id for a specific job, or omit it to inspect the latest run.",
      inputSchema: z.object({ run_id: z.number().int().positive().optional() })
    },
    async ({ run_id }) => {
      const token = process.env.GITHUB_TOKEN;
      if (!token) return { isError: true, content: [{ type: "text", text: "GITHUB_TOKEN belum tersedia." }] };
      try {
        const data = run_id
          ? await githubGet(`actions/runs/${run_id}`, token)
          : (await githubGet("actions/workflows/redz-render-mp4.yml/runs?per_page=1", token)).workflow_runs?.[0];
        if (!data) return { content: [{ type: "text", text: "Belum ada render workflow yang ditemukan." }] };
        return { content: [{ type: "text", text: JSON.stringify({
          id: data.id, status: data.status, conclusion: data.conclusion,
          name: data.name, event: data.event, created_at: data.created_at,
          updated_at: data.updated_at, html_url: data.html_url,
          artifacts_url: data.artifacts_url,
          message: data.status === "completed" && data.conclusion === "success" ? "Render completed successfully." : "Render has not completed successfully yet."
        }, null, 2) }] };
      } catch (e) {
        return { isError: true, content: [{ type: "text", text: e instanceof Error ? e.message : String(e) }] };
      }
    }
  );

  // Render history.
  server.registerTool(
    "redz_list_render_jobs",
    {
      description: "List recent Redz MP4 render jobs with status, conclusion, timestamps and workflow links.",
      inputSchema: z.object({ limit: z.number().int().min(1).max(30).default(10) })
    },
    async ({ limit }) => {
      const token = process.env.GITHUB_TOKEN;
      if (!token) return { isError: true, content: [{ type: "text", text: "GITHUB_TOKEN belum tersedia." }] };
      try {
        const data = await githubGet(`actions/workflows/redz-render-mp4.yml/runs?per_page=${limit}`, token);
        const runs = (data.workflow_runs || []).map((r: any) => ({
          id: r.id, status: r.status, conclusion: r.conclusion,
          created_at: r.created_at, updated_at: r.updated_at, url: r.html_url
        }));
        return { content: [{ type: "text", text: JSON.stringify({ total_count: data.total_count, runs }, null, 2) }] };
      } catch (e) {
        return { isError: true, content: [{ type: "text", text: e instanceof Error ? e.message : String(e) }] };
      }
    }
  );

  // Inspect downloadable artifacts for a render run.
  server.registerTool(
    "redz_get_render_artifacts",
    {
      description: "Inspect artifacts produced by a GitHub Actions render run, including redz-final-mp4 and QA contact sheet, expiration and download endpoint.",
      inputSchema: z.object({ run_id: z.number().int().positive() })
    },
    async ({ run_id }) => {
      const token = process.env.GITHUB_TOKEN;
      if (!token) return { isError: true, content: [{ type: "text", text: "GITHUB_TOKEN belum tersedia." }] };
      try {
        const data = await githubGet(`actions/runs/${run_id}/artifacts?per_page=100`, token);
        const artifacts = (data.artifacts || []).map((a: any) => ({
          id: a.id, name: a.name, size_in_bytes: a.size_in_bytes,
          expired: a.expired, created_at: a.created_at,
          expires_at: a.expires_at, archive_download_url: a.archive_download_url
        }));
        return { content: [{ type: "text", text: JSON.stringify({ run_id, total_count: data.total_count, artifacts }, null, 2) }] };
      } catch (e) {
        return { isError: true, content: [{ type: "text", text: e instanceof Error ? e.message : String(e) }] };
      }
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


// Auth0 JWT RS256 gateway with MCP Protected Resource Metadata discovery.
const RESOURCE_METADATA_URL =
  "https://redz-animation-kit-mcp.vercel.app/api/oauth-protected-resource";

let jwksCache: { keys: any[]; expires: number } | null = null;

async function getAuth0Keys(force = false): Promise<any[]> {
  const issuer = process.env.AUTH0_ISSUER?.trim();
  if (!issuer || !/^https:\/\/[^/]+\/$/.test(issuer)) {
    throw new Error("AUTH0_ISSUER is missing or invalid.");
  }

  if (!force && jwksCache && jwksCache.expires > Date.now()) {
    return jwksCache.keys;
  }

  const response = await fetch(`${issuer}.well-known/jwks.json`, {
    signal: AbortSignal.timeout(10000),
    headers: { Accept: "application/json" }
  });

  if (!response.ok) throw new Error(`Auth0 JWKS HTTP ${response.status}`);

  const data = await response.json() as { keys?: any[] };
  if (!Array.isArray(data.keys)) throw new Error("Invalid Auth0 JWKS.");

  jwksCache = { keys: data.keys, expires: Date.now() + 10 * 60 * 1000 };
  return data.keys;
}

async function verifyAuth0Token(token: string): Promise<boolean> {
  try {
    const issuer = process.env.AUTH0_ISSUER?.trim();
    const audience = process.env.AUTH0_AUDIENCE?.trim();
    if (!issuer || !audience || token.length > 20000) return false;

    const parts = token.split(".");
    if (parts.length !== 3) return false;

    const header = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));

    if (header.alg !== "RS256" || typeof header.kid !== "string") return false;

    const now = Math.floor(Date.now() / 1000);
    if (
      payload.iss !== issuer ||
      !(payload.aud === audience || (Array.isArray(payload.aud) && payload.aud.includes(audience))) ||
      typeof payload.exp !== "number" ||
      payload.exp <= now ||
      (typeof payload.nbf === "number" && payload.nbf > now)
    ) return false;

    const tokenScopes = typeof payload.scope === "string"
      ? payload.scope.split(/\s+/)
      : [];
    const permissions = Array.isArray(payload.permissions)
      ? payload.permissions
      : [];

    if (!tokenScopes.includes("redz:access") && !permissions.includes("redz:access")) {
      return false;
    }

    let keys = await getAuth0Keys();
    let jwk = keys.find((key: any) => key.kid === header.kid && key.kty === "RSA");

    if (!jwk) {
      keys = await getAuth0Keys(true);
      jwk = keys.find((key: any) => key.kid === header.kid && key.kty === "RSA");
    }
    if (!jwk) return false;

    const publicKey = createPublicKey({ key: jwk, format: "jwk" });
    return verify(
      "RSA-SHA256",
      Buffer.from(`${parts[0]}.${parts[1]}`),
      publicKey,
      Buffer.from(parts[2], "base64url")
    );
  } catch {
    return false;
  }
}

async function authenticatedFetch(request: Request): Promise<Response> {
  const authorization = request.headers.get("authorization") || "";
  const match = authorization.match(/^Bearer\s+(\S+)$/i);

  if (!match || !(await verifyAuth0Token(match[1]))) {
    return new Response("Unauthorized.", {
      status: 401,
      headers: {
        "Cache-Control": "no-store",
        "Content-Type": "text/plain; charset=utf-8",
        "WWW-Authenticate":
          `Bearer realm="Redz MCP", resource_metadata="${RESOURCE_METADATA_URL}", scope="redz:access"`
      }
    });
  }

  return handler(request);
}

export default { fetch: authenticatedFetch };

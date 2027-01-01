import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..", "..");
const PUBLIC_DIR = path.join(__dirname, "public");
const PROJECTS_DIR = path.join(ROOT_DIR, "projects");
const OUTPUT_DIR = path.join(ROOT_DIR, "output");
const ASSETS_DIR = path.join(ROOT_DIR, "assets");
const REMOTION_DIR = path.join(ROOT_DIR, "apps", "remotion");

const PORT = Number(process.env.PORT || 4173);
const HOST = "127.0.0.1";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".mov": "video/quicktime",
  ".m4v": "video/mp4",
  ".wav": "audio/wav",
  ".mp3": "audio/mpeg",
  ".ttf": "font/ttf",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

const renderState = {
  running: false,
  projectId: null,
  progressPct: 0,
  statusText: "Idle",
  outputPath: null,
  lastError: null,
  logs: [],
  exitCode: null,
};

function pushLog(line) {
  const clean = String(line || "").trim();
  if (!clean) return;
  renderState.logs.push(clean);
  if (renderState.logs.length > 200) {
    renderState.logs.splice(0, renderState.logs.length - 200);
  }
  const m = clean.match(/Rendered\s+(\d+)\/(\d+)/i);
  if (m) {
    const done = Number(m[1]);
    const total = Math.max(1, Number(m[2]));
    renderState.progressPct = Math.min(96, Math.round((done / total) * 95));
    renderState.statusText = `Đang render ${done}/${total} frames (${renderState.progressPct}%)`;
  } else if (/Encoded\s+(\d+)\/(\d+)/i.test(clean)) {
    const em = clean.match(/Encoded\s+(\d+)\/(\d+)/i);
    if (em) {
      const done = Number(em[1]);
      const total = Math.max(1, Number(em[2]));
      renderState.progressPct = Math.min(99, 95 + Math.round((done / total) * 4));
      renderState.statusText = `Đang đóng gói ${done}/${total}...`;
    }
  }
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data, null, 2);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(body);
}

function safeResolve(baseDir, relPath) {
  const normalized = decodeURIComponent(relPath).replace(/^[/\\]+/, "");
  const full = path.resolve(baseDir, normalized);
  const baseWithSep = baseDir.endsWith(path.sep) ? baseDir : baseDir + path.sep;
  if (full !== baseDir && !full.startsWith(baseWithSep)) {
    return null;
  }
  return full;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (c) => {
      size += c.length;
      if (size > 15 * 1024 * 1024) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf-8")));
    req.on("error", reject);
  });
}

function discoverProjects() {
  const list = [];
  function walk(dir, depth) {
    if (depth > 4 || !fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    const hasSpec = entries.some((e) => e.isFile() && e.name === "edit_spec.json");
    if (hasSpec) {
      const rel = path.relative(PROJECTS_DIR, dir).replace(/\\/g, "/");
      const parts = rel.split("/");
      const specPath = path.join(dir, "edit_spec.json");
      let durationSec = 0;
      let sceneCount = 0;
      try {
        const spec = JSON.parse(fs.readFileSync(specPath, "utf-8"));
        durationSec = Number(spec.durationSec || 0);
        sceneCount = Array.isArray(spec.scenes) ? spec.scenes.length : 0;
      } catch {}
      list.push({
        id: rel,
        channel: parts[0] || "me-bau",
        slug: parts.slice(1).join("/") || parts[0],
        durationSec,
        sceneCount,
      });
    }
    for (const e of entries) {
      if (e.isDirectory() && !["clips", "raw", "hooks", "storyboard", "sheets", "thumbnails", "research"].includes(e.name)) {
        walk(path.join(dir, e.name), depth + 1);
      }
    }
  }
  walk(PROJECTS_DIR, 0);
  list.sort((a, b) => a.id.localeCompare(b.id));
  return list;
}

function listFilesSafe(dir, exts) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isFile() && exts.includes(path.extname(e.name).toLowerCase()))
    .map((e) => e.name)
    .sort((a, b) => a.localeCompare(b));
}

function streamFileWithRange(req, res, filePath) {
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }
  const stat = fs.statSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || "application/octet-stream";
  const range = req.headers.range;

  if (range) {
    const match = range.match(/bytes=(\d*)-(\d*)/);
    if (!match) {
      res.writeHead(416, { "Content-Range": `bytes */${stat.size}` });
      res.end();
      return;
    }
    const start = match[1] ? Number(match[1]) : 0;
    const end = match[2] ? Math.min(stat.size - 1, Number(match[2])) : stat.size - 1;
    if (start >= stat.size || start > end) {
      res.writeHead(416, { "Content-Range": `bytes */${stat.size}` });
      res.end();
      return;
    }
    res.writeHead(206, {
      "Content-Range": `bytes ${start}-${end}/${stat.size}`,
      "Accept-Ranges": "bytes",
      "Content-Length": end - start + 1,
      "Content-Type": contentType,
      "Cache-Control": "no-cache",
    });
    fs.createReadStream(filePath, { start, end }).pipe(res);
    return;
  }

  res.writeHead(200, {
    "Content-Length": stat.size,
    "Accept-Ranges": "bytes",
    "Content-Type": contentType,
    "Cache-Control": "no-cache",
  });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  try {
    const parsedUrl = new URL(req.url || "/", `http://${HOST}:${PORT}`);
    const pathname = parsedUrl.pathname;

    // Media streaming endpoint (jailed to ROOT_DIR)
    if (pathname.startsWith("/media/")) {
      const rel = pathname.slice("/media/".length);
      const target = safeResolve(ROOT_DIR, rel);
      if (!target) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
      }
      streamFileWithRange(req, res, target);
      return;
    }

    // API: list projects
    if (pathname === "/api/projects" && req.method === "GET") {
      sendJson(res, 200, { projects: discoverProjects() });
      return;
    }

    // API: load single project
    if (pathname === "/api/project" && req.method === "GET") {
      const id = parsedUrl.searchParams.get("id") || "";
      const projDir = safeResolve(PROJECTS_DIR, id);
      if (!projDir || !fs.existsSync(path.join(projDir, "edit_spec.json"))) {
        sendJson(res, 404, { error: `Không tìm thấy dự án '${id}'` });
        return;
      }
      const spec = JSON.parse(fs.readFileSync(path.join(projDir, "edit_spec.json"), "utf-8"));
      const clipFiles = listFilesSafe(path.join(projDir, "clips"), [".mp4", ".mov", ".m4v"]).map(
        (name) => `projects/${id.replace(/\\/g, "/")}/clips/${name}`
      );
      const sfxList = listFilesSafe(path.join(ASSETS_DIR, "sfx"), [".wav", ".mp3"]);
      const bgmList = listFilesSafe(path.join(ASSETS_DIR, "bgm"), [".mp3", ".wav"]).map(
        (name) => `assets/bgm/${name}`
      );
      const fonts = listFilesSafe(path.join(ASSETS_DIR, "fonts"), [".ttf"]);
      sendJson(res, 200, { id, spec, clips: clipFiles, sfxList, bgmList, fonts });
      return;
    }

    // API: save project spec
    if (pathname === "/api/project/save" && req.method === "POST") {
      const id = parsedUrl.searchParams.get("id") || "";
      const projDir = safeResolve(PROJECTS_DIR, id);
      if (!projDir || !fs.existsSync(projDir)) {
        sendJson(res, 404, { error: `Không tìm thấy thư mục dự án '${id}'` });
        return;
      }
      const raw = await readBody(req);
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.scenes)) {
        sendJson(res, 400, { error: "edit_spec.json không hợp lệ (thiếu scenes[])" });
        return;
      }
      const specPath = path.join(projDir, "edit_spec.json");
      if (fs.existsSync(specPath)) {
        fs.copyFileSync(specPath, specPath + ".bak");
      }
      fs.writeFileSync(specPath, JSON.stringify(parsed, null, 2), "utf-8");
      sendJson(res, 200, { ok: true, savedAt: new Date().toISOString() });
      return;
    }

    // API: validate spec via python scripts/validate_spec.py
    if (pathname === "/api/project/validate" && req.method === "POST") {
      const id = parsedUrl.searchParams.get("id") || "";
      const projDir = safeResolve(PROJECTS_DIR, id);
      const specPath = projDir ? path.join(projDir, "edit_spec.json") : null;
      if (!specPath || !fs.existsSync(specPath)) {
        sendJson(res, 404, { error: "Không tìm thấy edit_spec.json" });
        return;
      }
      const validator = path.join(ROOT_DIR, "scripts", "validate_spec.py");
      const proc = spawn("python", [validator, specPath], {
        cwd: ROOT_DIR,
        env: { ...process.env, PYTHONIOENCODING: "utf-8" },
      });
      let out = "";
      proc.stdout.on("data", (d) => (out += d.toString("utf-8")));
      proc.stderr.on("data", (d) => (out += d.toString("utf-8")));
      proc.on("close", (code) => {
        sendJson(res, 200, { ok: code === 0, exitCode: code, output: out });
      });
      return;
    }

    // API: render project via Remotion
    if (pathname === "/api/project/render" && req.method === "POST") {
      if (renderState.running) {
        sendJson(res, 409, { error: "Đang có tiến trình render khác chạy." });
        return;
      }
      const id = parsedUrl.searchParams.get("id") || "";
      const projDir = safeResolve(PROJECTS_DIR, id);
      const specPath = projDir ? path.join(projDir, "edit_spec.json") : null;
      if (!specPath || !fs.existsSync(specPath)) {
        sendJson(res, 404, { error: "Không tìm thấy edit_spec.json" });
        return;
      }
      const parts = id.replace(/\\/g, "/").split("/");
      const channel = parts[0] || "me-bau";
      const slugName = parts.slice(1).join("-") || "video";
      const outDir = path.join(OUTPUT_DIR, channel);
      fs.mkdirSync(outDir, { recursive: true });
      const outFile = path.join(outDir, `${slugName}.mp4`);

      renderState.running = true;
      renderState.projectId = id;
      renderState.progressPct = 1;
      renderState.statusText = "Đang khởi động Remotion...";
      renderState.outputPath = outFile;
      renderState.lastError = null;
      renderState.exitCode = null;
      renderState.logs = [`Bắt đầu render ${id} -> ${outFile}`];

      const isWin = process.platform === "win32";
      const npxCmd = isWin ? "npx.cmd" : "npx";
      const proc = spawn(
        npxCmd,
        [
          "remotion",
          "render",
          "src/index.ts",
          "TikTokVideo",
          outFile,
          `--props=${specPath}`,
          "--crf=14",
          "--jpeg-quality=95",
          "--concurrency=4",
        ],
        { cwd: REMOTION_DIR, shell: isWin }
      );
      proc.stdout.on("data", (d) => {
        for (const line of d.toString("utf-8").split(/\r?\n/)) pushLog(line);
      });
      proc.stderr.on("data", (d) => {
        for (const line of d.toString("utf-8").split(/\r?\n/)) pushLog(line);
      });
      proc.on("close", (code) => {
        renderState.running = false;
        renderState.exitCode = code;
        if (code === 0) {
          renderState.progressPct = 100;
          renderState.statusText = `Hoàn tất! Đã lưu ${outFile}`;
        } else {
          renderState.lastError = `Render thất bại (exit ${code})`;
          renderState.statusText = renderState.lastError;
        }
      });
      sendJson(res, 200, { ok: true, outputPath: outFile });
      return;
    }

    // API: render status
    if (pathname === "/api/render/status" && req.method === "GET") {
      sendJson(res, 200, {
        running: renderState.running,
        projectId: renderState.projectId,
        progressPct: renderState.progressPct,
        statusText: renderState.statusText,
        outputPath: renderState.outputPath,
        lastError: renderState.lastError,
        exitCode: renderState.exitCode,
        logsTail: renderState.logs.slice(-40),
      });
      return;
    }

    // Static files from public/
    const relStatic = pathname === "/" ? "index.html" : pathname.slice(1);
    const staticFile = safeResolve(PUBLIC_DIR, relStatic);
    if (!staticFile || !fs.existsSync(staticFile) || !fs.statSync(staticFile).isFile()) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    streamFileWithRange(req, res, staticFile);
  } catch (err) {
    sendJson(res, 500, { error: err instanceof Error ? err.message : String(err) });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Studio Web Editor running at http://${HOST}:${PORT}`);
  console.log(`Workspace root: ${ROOT_DIR}`);
});

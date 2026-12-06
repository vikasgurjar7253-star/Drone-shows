import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === "production";

interface TempDownloadEntry {
  buffer: Buffer;
  mime: string;
  filename: string;
  createdAt: number;
}

const TEMP_TTL_MS = 5 * 60 * 1000;
const MAX_TEMP_TOTAL_BYTES = 220 * 1024 * 1024;
const tempDownloads = new Map<string, TempDownloadEntry>();
let totalTempBytes = 0;

function sanitizeDownloadFilename(rawName: unknown): string {
  const base = String(rawName || "drone-show.mp4")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/^\.+/, "");
  if (!base) return "drone-show.mp4";
  return base.slice(0, 120);
}

function sanitizeMediaMime(rawMime: unknown, filename: string): string {
  const lower = String(rawMime || "").split(";")[0].trim().toLowerCase();
  if (lower === "video/mp4" || lower === "video/webm" || lower === "image/png" || lower === "image/jpeg") {
    return lower;
  }
  if (filename.endsWith(".mp4")) return "video/mp4";
  if (filename.endsWith(".webm")) return "video/webm";
  if (filename.endsWith(".png")) return "image/png";
  if (filename.endsWith(".jpg") || filename.endsWith(".jpeg")) return "image/jpeg";
  return "application/octet-stream";
}

function evictExpiredTempDownloads(): void {
  const now = Date.now();
  for (const [id, entry] of tempDownloads.entries()) {
    if (now - entry.createdAt > TEMP_TTL_MS) {
      tempDownloads.delete(id);
      totalTempBytes = Math.max(0, totalTempBytes - entry.buffer.length);
    }
  }
  while (totalTempBytes > MAX_TEMP_TOTAL_BYTES && tempDownloads.size > 0) {
    const oldestKey = tempDownloads.keys().next().value;
    if (!oldestKey) break;
    const oldEntry = tempDownloads.get(oldestKey);
    tempDownloads.delete(oldestKey);
    if (oldEntry) totalTempBytes = Math.max(0, totalTempBytes - oldEntry.buffer.length);
  }
}

setInterval(evictExpiredTempDownloads, 60_000).unref();

async function startServer(): Promise<void> {
  const app = express();

  // Accept binary media uploads (video/mp4, video/webm, image/png) and serve back with
  // standard HTTPS attachment headers so Android WebView / WebIntoApp DownloadManager saves to Gallery.
  app.post(
    "/api/temp-download",
    express.raw({ type: "*/*", limit: "150mb" }),
    (req, res) => {
      if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
        res.status(400).json({ error: "Empty media payload" });
        return;
      }

      evictExpiredTempDownloads();

      const filename = sanitizeDownloadFilename(req.query.filename);
      const mime = sanitizeMediaMime(req.headers["content-type"], filename);
      const id = crypto.randomUUID();

      totalTempBytes += req.body.length;
      tempDownloads.set(id, {
        buffer: req.body,
        mime,
        filename,
        createdAt: Date.now(),
      });
      evictExpiredTempDownloads();

      res.json({
        id,
        filename,
        mime,
        size: req.body.length,
        url: `/api/temp-download/${id}/${encodeURIComponent(filename)}`,
      });
    }
  );

  app.get(["/api/temp-download/:id", "/api/temp-download/:id/:filename"], (req, res) => {
    const entry = tempDownloads.get(req.params.id);
    if (!entry) {
      res.status(404).json({ error: "Download expired or not found" });
      return;
    }

    const total = entry.buffer.length;
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("Content-Type", entry.mime);
    res.setHeader("Content-Disposition", `attachment; filename="${entry.filename}"`);

    const rangeHeader = req.headers.range;
    if (typeof rangeHeader === "string" && rangeHeader.startsWith("bytes=")) {
      const parts = rangeHeader.slice(6).split("-");
      const start = Math.max(0, Number.parseInt(parts[0], 10) || 0);
      const end = parts[1] ? Math.min(total - 1, Number.parseInt(parts[1], 10)) : total - 1;
      if (start <= end && start < total) {
        res.status(206);
        res.setHeader("Content-Range", `bytes ${start}-${end}/${total}`);
        res.setHeader("Content-Length", String(end - start + 1));
        res.end(entry.buffer.subarray(start, end + 1));
        return;
      }
    }

    res.setHeader("Content-Length", String(total));
    res.end(entry.buffer);
  });

  if (!IS_PROD) {
    const { createServer } = await import("vite");
    const vite = await createServer({
      server: { middlewareMode: true, hmr: false },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (req, res) => {
      if (path.extname(req.path)) {
        res.status(404).send("Not found");
        return;
      }
      const indexHtml = path.join(distDir, "index.html");
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send("Build missing");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

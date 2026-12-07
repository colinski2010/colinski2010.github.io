// Tiny local dev server, no packages needed. Start with: npm run dev
// Serves this folder on http://localhost:3000 and reloads the browser when a file changes.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
};

// Live reload: the browser listens on /__reload and refreshes when something changes.
const clients = new Set();
fs.watch(ROOT, { recursive: true }, (_event, file) => {
  if (!file || file.includes("node_modules") || file.startsWith(".git")) return;
  for (const res of clients) res.write("data: reload\n\n");
});
const RELOAD_SNIPPET =
  '<script>new EventSource("/__reload").onmessage=()=>location.reload()</script>';

http
  .createServer((req, res) => {
    const url = decodeURIComponent(req.url.split("?")[0]);
    if (url === "/__reload") {
      res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" });
      clients.add(res);
      req.on("close", () => clients.delete(res));
      return;
    }
    let file = path.join(ROOT, url);
    if (!file.startsWith(ROOT)) return res.writeHead(403).end();
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
    if (!fs.existsSync(file)) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      return res.end("404 – not found");
    }
    const ext = path.extname(file).toLowerCase();
    let body = fs.readFileSync(file);
    if (ext === ".html") body = body.toString().replace("</body>", RELOAD_SNIPPET + "</body>");
    res.writeHead(200, { "Content-Type": TYPES[ext] || "application/octet-stream" });
    res.end(body);
  })
  .listen(PORT, () => console.log(`Website läuft auf http://localhost:${PORT}`));

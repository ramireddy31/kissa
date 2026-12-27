// Serves the web app and the API. No dependencies.
import "./lib/env.js";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { files } from "./lib/files.js";
import { answer } from "./lib/node.js";
import { SECURITY } from "./lib/security.js";
import { usePlace } from "./lib/store.js";

const PUBLIC = fileURLToPath(new URL("./public", import.meta.url));
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".mp3": "audio/mpeg", ".json": "application/json", ".png": "image/png" };
usePlace(files);

const MAX_BODY = 12_000_000;
export const server = createServer(async (req, res) => {
  const send = (status, headers, data) => res.writeHead(status, { ...SECURITY, ...headers }).end(data);
  try {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname.startsWith("/api/")) {
      const { status, headers, data } = await answer(req, req.headers["x-forwarded-for"] ? "" : req.socket.remoteAddress ?? "local", MAX_BODY);
      return send(status, headers, data);
    }
    const name = url.pathname === "/lab" ? "/lab.html" : url.pathname === "/" || /^\/s\/[\w-]+$/.test(url.pathname) ? "/index.html" : decodeURIComponent(url.pathname);
    const file = path.join(PUBLIC, name);
    if (!file.startsWith(PUBLIC + path.sep)) return send(404, {}, "Not found");
    const data = await readFile(file).catch(() => null);
    if (!data) return send(404, { "content-type": "text/plain" }, "Not found");
    send(200, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" }, data);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) send(500, {}, "Server error");
  }
});

const port = Number(process.env.PORT ?? 3000);
server.listen(port, () => console.log(`Kissa is running at http://localhost:${server.address().port}`));

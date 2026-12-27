// Serves the web app and the API. No dependencies.
import "./lib/env.js";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { files } from "./lib/files.js";
import { handle } from "./lib/routes.js";
import { usePlace } from "./lib/store.js";

const PUBLIC = fileURLToPath(new URL("./public", import.meta.url));
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".mp3": "audio/mpeg", ".json": "application/json", ".png": "image/png" };
usePlace(files);

const MAX_BODY = 12_000_000;
const HEADERS = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "content-security-policy": "default-src 'self'; script-src 'self' blob:; connect-src 'self' https://apps.sarvam.ai wss://apps.sarvam.ai; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; media-src 'self' blob: data:; img-src 'self' data:; frame-ancestors 'none'",
};

async function body(req) {
  const parts = [];
  let size = 0;
  for await (const part of req) {
    if ((size += part.length) > MAX_BODY) return null;
    parts.push(part);
  }
  return Buffer.concat(parts);
}

export const server = createServer(async (req, res) => {
  const send = (status, headers, data) => res.writeHead(status, { ...HEADERS, ...headers }).end(data);
  try {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname.startsWith("/api/")) {
      const data = req.method === "GET" ? undefined : await body(req);
      if (data === null) return send(413, { "content-type": "application/json", connection: "close" }, '{"error":"That file is too large."}');
      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) if (typeof v === "string") headers.set(k, v);
      if (!headers.has("x-forwarded-for")) headers.set("x-forwarded-for", req.socket.remoteAddress ?? "local");
      const reply = await handle(new Request(url, { method: req.method, headers, body: data }));
      return send(reply.status, Object.fromEntries(reply.headers), Buffer.from(await reply.arrayBuffer()));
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

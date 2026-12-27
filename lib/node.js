// Lets a plain Node server use Kissa's API, which speaks in web Requests and Responses.
import { handle } from "./routes.js";

export async function body(req, most) {
  const parts = [];
  let size = 0;
  for await (const part of req) {
    size += part.length;
    if (size > 2 * most) return null;
    if (size <= most) parts.push(part); // A little too large: read to the end, so the visitor gets an answer.
  }
  return size > most ? null : Buffer.concat(parts);
}

export async function answer(req, visitor, most) {
  const data = req.method === "GET" || req.method === "HEAD" ? undefined : await body(req, most);
  if (data === null) return { status: 413, headers: { "content-type": "application/json", connection: "close" }, data: Buffer.from('{"error":"That file is too large."}') };
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) if (typeof v === "string") headers.set(k, v);
  if (visitor) headers.set("x-forwarded-for", visitor);
  const reply = await handle(new Request(new URL(req.url, "http://localhost"), { method: req.method, headers, body: data }));
  return { status: reply.status, headers: Object.fromEntries(reply.headers), data: Buffer.from(await reply.arrayBuffer()) };
}

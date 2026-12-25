// Shared request handling: JSON replies, size limits, rate limits, safe errors.
import { AppError } from "./sarvam.js";

export const json = (body, status = 200) =>
  Response.json(body, { status, headers: { "cache-control": "no-store" } });

const hits = new Map();
function rateLimit(request, name, perMinute) {
  const ip = (request.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  const key = `${name}:${ip}`;
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= perMinute) throw new AppError(429, "Too many requests. Please wait a minute.");
  hits.set(key, [...recent, now]);
}

export function route(name, perMinute, fn) {
  return async (request) => {
    try {
      rateLimit(request, name, perMinute);
      return json(await fn(request));
    } catch (e) {
      if (e instanceof AppError) return json({ error: e.message }, e.status);
      if (e instanceof SyntaxError) return json({ error: "The request was not valid JSON." }, 400);
      console.error(e);
      return json({ error: "Something went wrong. Please try again." }, 500);
    }
  };
}

export function need(condition, message) {
  if (!condition) throw new AppError(400, message);
}

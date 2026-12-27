// Sarvam's Managed Agents: agents that run on Sarvam and finish a longer piece of work on their own.
import { AppError } from "./sarvam.js";

export async function agents(path, { json, method = json ? "POST" : "GET" } = {}) {
  const res = await fetch((process.env.AGENTS_BASE_URL || "https://chat.sarvamclaw.sarvam.ai") + path, {
    method,
    headers: { authorization: `Bearer ${process.env.SARVAM_API_KEY}`, "x-panja-origin": "managed_agents", ...(json && { "content-type": "application/json" }) },
    body: json && JSON.stringify(json), signal: AbortSignal.timeout(30_000),
  }).catch(() => null);
  if (res?.ok) return res.json();
  console.error(`[agents] ${path.replace(/[\w-]{20,}/g, "id")} ${res?.status ?? "no answer"} ${(await res?.text())?.slice(0, 300) ?? ""}`);
  throw new AppError(res?.status === 429 ? 429 : 502, "The storybook could not be made right now. Please try again in a minute.");
}

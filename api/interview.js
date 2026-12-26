// Lets a visitor talk to Kissa's interviewer, a Sarvam Voice Agent that asks gentle questions about one memory.
// The browser gets a short-lived address for one call. The key stays here.
import { COST, spend } from "../lib/budget.js";
import { route } from "../lib/http.js";
import { AppError } from "../lib/sarvam.js";

export const hasInterviewer = () => Boolean(process.env.VOICE_AGENTS_KEY && process.env.VOICE_AGENT);

export const GET = route("interview", 4, async (request) => {
  if (!hasInterviewer()) throw new AppError(503, "Talking to Kissa is not set up on this site.");
  await spend(request, COST.interview);
  const [org, workspace, app] = process.env.VOICE_AGENT.split("/");
  const url = new URL(`orgs/${org}/workspaces/${workspace}/apps/${app}/url`, process.env.VOICE_AGENTS_URL || "https://apps.sarvam.ai/api/app-runtime/");
  url.search = new URLSearchParams({ interaction_type: "call", user_identifier: "kissa-visitor", user_identifier_type: "custom" });
  const res = await fetch(url, { headers: { "X-API-Key": process.env.VOICE_AGENTS_KEY }, signal: AbortSignal.timeout(15_000) }).catch(() => null);
  const session = res?.ok ? await res.json() : null;
  if (!session?.url || !session.reference_id) {
    console.error(`[voice agents] ${res?.status ?? "no answer"}`);
    throw new AppError(502, "Kissa cannot talk right now. You can record or type the memory instead.");
  }
  return session;
});

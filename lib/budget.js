// Keeps visitors from using up the Sarvam credits. Each request that costs credits adds its own
// entry before it runs, then the day's entries are added up for the whole site and for this visitor.
// Requests made at the same moment see each other's entries, so together they cannot pass the limit.
import { createHmac } from "node:crypto";
import { AppError } from "./sarvam.js";
import { keys, newId, remove, write } from "./store.js";

// Sarvam's list prices in credits, rounded up.
export const COST = {
  dub: (seconds) => Math.ceil(seconds) * (40 / 60),
  book: 2,
  interview: 10.5, // About three minutes at 3.50 a minute.
  script: 0.5, hearing: 0.25, letter: 0.5,
  speech: (text) => text.length * 0.002,
  retelling: (text) => 0.5 + text.length * 0.002,
};
const GRACE = 10; // Credits kept for finishing a story that was started before the limit was reached.

const limit = (name) => Number(process.env[name] || 0);
const sum = (entries) => entries.reduce((n, key) => n + Number(key.split("~")[1]), 0) / 1000;

export function visitorOf(request) {
  const ip = (request.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  return ip.split(":").length > 4 ? ip.split(":").slice(0, 4).join(":") : ip; // One home shares the first half of an IPv6 address.
}

export async function spend(request, cost, { finishing = false } = {}) {
  const site = limit("DAILY_CREDITS");
  if (!site) return; // No limit is set, as on your own computer.
  const extra = finishing ? GRACE : 0;
  const day = new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10); // Days change at midnight in India.
  // The address itself is never saved, only a scrambled form that is different every day.
  const who = createHmac("sha256", process.env.SARVAM_API_KEY ?? "").update(`${day} ${visitorOf(request)}`).digest("hex").slice(0, 16);
  const mine = `usage/${day}/${who}~`;
  const entry = `${mine}${Math.ceil(cost * 1000)}~${newId()}`;
  await write(entry, 1);
  const all = await keys(`usage/${day}`);
  const refuse = async (message) => { await remove(entry); throw new AppError(429, message); };
  if (sum(all) > site + extra) await refuse("Kissa has performed all it can for today. Shared stories still play, and new ones open again after midnight in India.");
  if (sum(all.filter((key) => key.startsWith(mine))) > (limit("VISITOR_CREDITS") || site) + extra) await refuse("You have made many stories today. Shared stories still play, and you can make more after midnight in India.");
}

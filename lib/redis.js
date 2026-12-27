// Keeps stories, replies and daily counts in a small Redis database (Upstash), for hosts without their own storage.
// Each folder also has a set with the names in it, so listing a folder is one quick question.
const URL_ = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
export const hasRedis = () => Boolean(URL_() && TOKEN());

// Sends commands together. They run in order, all or none.
async function ask(...commands) {
  const res = await fetch(`${URL_().replace(/\/$/, "")}/multi-exec`, {
    method: "POST", headers: { authorization: `Bearer ${TOKEN()}`, "content-type": "application/json" },
    body: JSON.stringify(commands), signal: AbortSignal.timeout(15_000),
  });
  const out = await res.json().catch(() => null);
  const failed = !Array.isArray(out) || out.find((r) => r.error);
  if (!res.ok || failed) throw new Error(`The database did not answer well (${res.status}).`); // Its message could hold family text, so it is left out.
  return out.map((r) => r.result);
}
const folderOf = (key) => `in:${key.slice(0, key.lastIndexOf("/"))}`;
const DAYS = 24 * 3600;

export const redis = {
  read: async (key) => JSON.parse((await ask(["GET", key]))[0] ?? "null"),
  async write(key, value) {
    const folder = folderOf(key), counted = key.startsWith("usage/"); // Daily counts are not needed after two days.
    await ask(["SET", key, JSON.stringify(value), ...(counted ? ["EX", 2 * DAYS] : [])], ["SADD", folder, key], ...(counted ? [["EXPIRE", folder, 2 * DAYS]] : []));
  },
  remove: async (key) => { await ask(["DEL", key], ["SREM", folderOf(key), key]); },
  keys: async (folder) => (await ask(["SMEMBERS", `in:${folder}`]))[0],
};

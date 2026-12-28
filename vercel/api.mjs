// The live site's API on Vercel. Stories are kept in Redis, and daily limits protect the Sarvam credits.
import { answer } from "../lib/node.js";
import { hasRedis, redis } from "../lib/redis.js";
import { usePlace } from "../lib/store.js";

process.env.DAILY_CREDITS ||= "200";
process.env.VISITOR_CREDITS ||= "60";
usePlace(redis);

export default async function api(req, res) {
  if (!hasRedis()) return res.writeHead(503, { "content-type": "application/json" }).end('{"error":"Setup needed: connect a Redis database to this project."}');
  const visitor = String(req.headers["x-real-ip"] ?? "unknown"); // Set by Vercel. Visitors cannot choose this address themselves.
  const { status, headers, data } = await answer(req, visitor, 4_500_000).catch((e) => {
    console.error(e);
    return { status: 500, headers: { "content-type": "application/json" }, data: Buffer.from('{"error":"Something went wrong. Please try again."}') };
  });
  res.writeHead(status, headers);
  for (let i = 0; i < data.length; i += 262_144) res.write(data.subarray(i, i + 262_144)); // In pieces, because a whole answer can be 4.5 MB at most.
  res.end();
}

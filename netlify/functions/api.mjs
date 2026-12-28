// The live site's API. Stories are kept in Netlify Blobs, and daily limits protect the Sarvam credits.
import { getStore } from "@netlify/blobs";
import { handle } from "../../lib/routes.js";
import { blobs, usePlace } from "../../lib/store.js";

process.env.DAILY_CREDITS ||= "200";
process.env.VISITOR_CREDITS ||= "60";

export default async (request, context) => {
  usePlace(blobs(getStore({ name: "kissa", consistency: "strong" })));
  const headers = new Headers(request.headers);
  headers.set("x-forwarded-for", context.ip || "unknown"); // Visitors cannot choose this address themselves.
  return handle(new Request(request, { headers }));
};

export const config = {
  path: "/api/*",
  rateLimit: { windowSize: 60, windowLimit: 150, aggregateBy: ["ip", "domain"] },
};

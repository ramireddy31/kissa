// Every address under /api, used by both the local server and the live site.
import * as book from "../api/book.js";
import * as dub from "../api/dub.js";
import * as health from "../api/health.js";
import * as interview from "../api/interview.js";
import * as lab from "../api/lab.js";
import * as letter from "../api/letter.js";
import * as parts from "../api/parts.js";
import * as replies from "../api/replies.js";
import * as script from "../api/script.js";
import * as speak from "../api/speak.js";
import * as stories from "../api/stories.js";
import * as transcribe from "../api/transcribe.js";
import * as translate from "../api/translate.js";
import { json } from "./http.js";

const routes = new Map(Object.entries({ book, dub, health, interview, lab, letter, parts, replies, script, speak, stories, transcribe, translate }));

export async function handle(request) {
  const name = new URL(request.url).pathname.replace(/^\/api\//, "").replace(/^interview\/.*/, "interview"); // The voice agent library adds its own path.
  const handler = ["GET", "POST", "DELETE"].includes(request.method) ? routes.get(name)?.[request.method] : null;
  return handler ? handler(request) : json({ error: "Not found." }, 404);
}

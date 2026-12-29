// Records the long Hindi whisper through the live site, for the "after" clip on the home page.
import { writeFileSync } from "node:fs";
import { LONG } from "./lab-lines.mjs";

const site = "https://kissa-family.vercel.app";
const response = await fetch(`${site}/api/speak`, {
  method: "POST",
  headers: { "content-type": "application/json", origin: site },
  body: JSON.stringify({ voice: "simran_hi_conversation", language: "hi-IN", line: { text: LONG["hi-IN"], emotion: "whisper", sound: "none" } }),
});
const clip = await response.json();
if (!response.ok || !clip.acted) throw new Error(`No acted clip: ${response.status} ${clip.error || ""}`);
writeFileSync("public/lab-clips/whisper-after.mp3", Buffer.from(clip.audio, "base64"));

// Reads the lines in bug-lines.mjs through the live site, exactly as written, and lets Saaras write down what it hears.
// Every request ID is kept. The clips and hunt.json go into the folder "hunt".
import { mkdirSync, writeFileSync } from "node:fs";
import { mp3Seconds } from "../lib/perform.js";
import { LINES } from "./bug-lines.mjs";

const site = "https://kissa-family.vercel.app", wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function ask(path, options) {
  for (let i = 0; ; i++) {
    const r = await fetch(`${site}/api/${path}`, options()).catch(() => null), out = await r?.json().catch(() => null);
    if (r?.ok) return out;
    if (i === 4) return { error: `${r?.status} ${out?.error ?? ""}` };
    await wait(r?.status === 429 ? 30_000 : 4000);
  }
}
mkdirSync("hunt", { recursive: true });
const jobs = LINES.flatMap(([name, language, text, takes = 1, voice = "simran_hi_conversation"]) => Array.from({ length: takes }, (_, i) => ({ name, language, text, voice, take: i + 1 })));
const results = [], todo = [...jobs];
await Promise.all([0, 1].map(async () => {
  while (todo.length) {
    const job = todo.shift(), started = Date.now();
    const said = await ask("speak", () => ({ method: "POST", headers: { "content-type": "application/json", origin: site }, body: JSON.stringify({ voice: job.voice, language: job.language, line: { text: job.text, raw: true } }) }));
    if (said.audio) {
      const mp3 = Buffer.from(said.audio, "base64"), file = `${job.name}-${job.take}.mp3`;
      writeFileSync(`hunt/${file}`, mp3);
      const heard = await ask("transcribe", () => { const f = new FormData(); f.append("audio", new Blob([mp3], { type: "audio/mpeg" }), file); f.append("language", job.language); f.append("mode", "verbatim"); return { method: "POST", headers: { origin: site }, body: f }; });
      results.push({ ...job, file, seconds: +mp3Seconds(mp3).toFixed(2), request: said.id, warnings: said.warnings, heard: heard.transcript, heardRequest: heard.id, error: heard.error });
    } else results.push({ ...job, error: said.error });
    await wait(Math.max(0, 6500 - (Date.now() - started))); // The site lets a visitor send 20 recordings a minute.
  }
}));
writeFileSync("hunt/hunt.json", JSON.stringify(results.sort((a, b) => a.name.localeCompare(b.name) || a.take - b.take), null, 1));
console.log(results.length, "readings,", results.filter((r) => r.error).length, "errors");

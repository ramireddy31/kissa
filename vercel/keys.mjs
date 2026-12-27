// Copies the secret settings from .env to your own Vercel project: node vercel/keys.mjs
// It shows their names only, never their values.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const NEEDED = ["SARVAM_API_KEY", "TTS_MODEL", "VOICE_AGENT", "VOICE_AGENTS_KEY", "BOOK_AGENT"];
const root = fileURLToPath(new URL("../", import.meta.url));
const saved = Object.fromEntries(readFileSync(process.argv[2] ?? `${root}.env`, "utf8").split(/\r?\n/).map((l) => l.match(/^([A-Z_]+)=(.*)$/)).filter(Boolean).map(([, k, v]) => [k, v.trim().replace(/^(["'])(.*)\1$/, "$2")]));
let missing = 0;
for (const name of NEEDED) {
  if (!saved[name]) { console.log(`${name}: not in .env, skipped`); continue; }
  const { status } = spawnSync(`npx --yes vercel@latest env add ${name} production --force`, { cwd: root, input: saved[name], shell: true, stdio: ["pipe", "ignore", "ignore"], timeout: 60_000 });
  console.log(`${name}: ${status === 0 ? "added" : "NOT added"}`);
  if (status !== 0) missing++;
}
console.log(missing ? "Some settings were not added." : "All done. You can close this.");

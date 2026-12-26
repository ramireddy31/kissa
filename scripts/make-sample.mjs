// Makes the finished story that plays from the home page, in every language, so visitors can hear
// Kissa in one tap without using any credits. Costs about 25 credits.
//   node scripts/make-sample.mjs            languages that are missing
//   node scripts/make-sample.mjs te-IN      one language again
// Corrections from proofreading are in scripts/sample-fixes.json. Only corrected lines are recorded again.
// The story to tell is scripts/sample-story.json, made and proofread with Kissa itself.
import "../lib/env.js";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { LANGUAGES } from "../lib/languages.js";
import { speak } from "../lib/sarvam.js";
import { retell } from "../lib/script.js";
import { performanceText } from "../lib/voices.js";

const at = (f) => new URL(f, import.meta.url);
const source = JSON.parse(readFileSync(at("./sample-story.json"), "utf8"));
const fixes = JSON.parse(readFileSync(at("./sample-fixes.json"), "utf8"));
const asked = process.argv.slice(2);
const todo = asked.length ? asked : Object.keys(LANGUAGES).filter((l) => !existsSync(at(`../public/sample/${l}.json`)) || fixes[l]);
const model = process.env.TTS_MODEL || "bulbul:v4-flash";
const expressive = process.env.TTS_EXPRESSIVE === "1";
mkdirSync(at("../public/sample/"), { recursive: true });

async function again(work, times = 3) {
  for (let i = 1; ; i++) try { return await work(); } catch (e) { if (i === times) throw e; await new Promise((r) => setTimeout(r, 2000 * i)); }
}
async function make(language) {
  const file = at(`../public/sample/${language}.json`);
  const story = !asked.length && existsSync(file) ? JSON.parse(readFileSync(file, "utf8"))
    : language === source.language ? structuredClone(source) : { ...source, ...(await again(() => retell(source, language))) };
  const { title, names = [], lines = {} } = fixes[language] ?? {};
  if (title) story.title = title;
  names.forEach((name, i) => { story.characters[i].name = name; });
  for (const [i, text] of Object.entries(lines)) if (story.lines[i].text !== text) { story.lines[i].text = text; delete story.lines[i].audio; }
  for (const line of story.lines.filter((l) => !l.audio)) {
    const voice = story.characters.find((c) => c.id === line.character).voice;
    line.audio = (await again(() => speak({ text: performanceText(line, expressive), voice, language, model }))).audio;
    line.acted = expressive;
  }
  writeFileSync(file, JSON.stringify(story));
  console.log(language, story.title, `${story.lines.length} lines`);
}
const work = async () => { while (todo.length) { const l = todo.shift(); await make(l).catch((e) => { console.error(l, "failed:", e.message); process.exitCode = 1; }); } };
await Promise.all([work(), work(), work(), work()]);

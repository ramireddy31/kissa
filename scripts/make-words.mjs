// Writes the page's own words in every language, into public/i18n. Costs a few credits.
//   node scripts/make-words.mjs          texts that are missing
//   node scripts/make-words.mjs te-IN    one language again
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { LANGUAGES, inScript } from "../lib/languages.js";
import { FIXES } from "./word-fixes.mjs";

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
// Messages from the server that a visitor can really meet.
const SERVER = ["Kissa cannot talk right now. You can record or type the memory instead.", "Please tell a little more. One or two sentences is enough.", "That memory is too long. Try one moment from it.", "Sarvam took too long to answer. Please try again.", "Sarvam is busy right now. Please try again in a minute.", "Sarvam returned an error.", "The photo is too large.", "This page could not be read. Try a brighter, straighter photo.", "The recording is empty.", "Replies can be up to 30 seconds.", "This story already has 30 replies.", "This play already has 80 recordings.", "This recording was not found.", "One line can be up to 28 seconds.", "This story does not exist, or the family removed it.", "Only the person who made this story can delete it.", "The script came back empty. Please try again.", "The script came back incomplete. Please try again.", "Sarvam could not translate this reply.", "This story is too long.",
  "Kissa has performed all it can for today. Shared stories still play, and new ones open again after midnight in India.", "You have made many stories today. Shared stories still play, and you can make more after midnight in India."];
const EMOTIONS = ["neutral", "happy", "sad", "angry", "fear", "confused", "whisper", "shout"];

// Every text on the page, found in the page itself so that none is forgotten.
export function allWords() {
  const html = ["index", "lab"].map((page) => read(`public/${page}.html`).match(/<body>[\s\S]*<\/body>/)[0]).join("\n").replace(/<section[^>]*data-same[\s\S]*?<\/section>/g, "").replace(/<script[\s\S]*?<\/script>/g, "").replace(/<(\w+)[^>]*data-same[^>]*>[^<]*/g, "<$1>");
  const app = `${read("public/app.js")}\n${read("public/book.js")}\n${read("public/film.js")}\n${read("public/cast.js")}\n${read("public/lab.js")}`;
  const found = [
    ...[...html.matchAll(/>([^<]+)</g)].map((m) => m[1]), ...[...html.matchAll(/(?:placeholder|aria-label)="([^"]+)"/g)].map((m) => m[1]),
    ...app.split("\n").filter((l) => /\bput\(|\bt\(|\bsay\(|Error\(|\bbusy\(|^    : |checkNote/.test(l) && !l.includes("SARVAM_API_KEY")).flatMap((l) => [...l.matchAll(/"((?:[A-Z]|\{)[^"\\]*)"/g)].map((m) => m[1])),
  ];
  return [...new Set([...found, ...SERVER, ...EMOTIONS].map((s) => s.trim()).filter((s) => /[a-z]{2}/.test(s) && !/^[A-Z_]+$|^\w+Error$/.test(s)))];
}
// Short texts need to say where they stand.
const HINTS = {
  "Their memory, performed for the whole family": "the big headline. Natural and warm, never passive or bookish. It may be freer, like: Grandparents' memories, as a play for the family",
  "Hear it in": "a label in front of a language menu: the language to listen in", "Perform it in": "a label in front of a language menu: the language of the play",
  "She speaks": "a label in front of a language menu: the language Kissa talks in", "It is written in": "a label in front of a language menu: the language of the letter",
  "Type": "a choice: write it with the keyboard", "Record": "a choice: record a voice", "Old letter": "a choice: use an old family letter", "Play": "a button that starts the story", "Finish": "a button that ends the talk with Kissa",
  "Perform it": "a button: let the puppets act the story now", "Write the drama": "a button: write the play from the memory", "Stage": "the puppet stage", "Narrator": "the one who tells the story", "Family": "someone in the family",
  "Listen": "a button that plays a voice reply", "Translate": "a button", "Copied": "shown after a link was copied", "Close": "a button", "Ammamma, Dadaji, Nani...": "examples of what the family calls the teller, in this language",
  neutral: "a mood in a menu: calm, ordinary", happy: "a mood in a menu", sad: "a mood in a menu", angry: "a mood in a menu", fear: "a mood in a menu: afraid", confused: "a mood in a menu", whisper: "a way of speaking, in a menu", shout: "a way of speaking, in a menu",
};
HINTS["Tell them what this story meant to you. Up to 30 seconds."] = "say how the story made you feel, not whether you understood it";
HINTS["Kissa means story. Built with Sarvam AI for the Sarvam Year-End Hackathon."] = "Kissa is a word for story. Sarvam Year-End Hackathon is a contest; write it in this language's script";
// The logo is in English letters, so the name is too.
const NAME = /కిస్సా|கிஸ்ஸா|ಕಿಸ್ಸಾ|കിസ്സ|ਕਿੱਸਾ|କିସା|କିସ୍ସା|কিস্সা|কিসসা|કિસ્સા/g;
const neat = (e, s = "") => { const one = s.replace(/\s*\[[^\]]*\]/g, "").replace(NAME, "Kissa").trim(); return /[.!?]$/.test(e) ? one : one.replace(/[.।:]$/, ""); }; // A button has no full stop.
const hinted = (e) => (HINTS[e] ? `${e}   [${HINTS[e]}]` : e);
const marks = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join();
export const good = (english, text, language) => Boolean(text) && marks(english) === marks(text) && inScript(text.replace(/\{\w+\}/g, ""), language)
  && !/[[\]]/.test(text) && !/[a-z]{2}/i.test(text.replace(/\{\w+\}|Kissa|Sarvam AI|Sarvam|JPG|PNG|AI/g, "")); // No English words in between.

async function make(language) {
  const { PLANNER, writeJson } = await import("../lib/sarvam.js");
  const file = new URL(`../public/i18n/${language}.json`, import.meta.url), name = LANGUAGES[language];
  const old = existsSync(file) && !process.argv[2] ? JSON.parse(readFileSync(file, "utf8")) : {};
  const all = allWords(), kept = (e) => FIXES[language][e] ?? neat(e, old[e]);
  const done = Object.fromEntries(all.filter((e) => good(e, kept(e), language)).map((e) => [e, kept(e)]));
  const object = (properties) => ({ type: "object", additionalProperties: false, required: Object.keys(properties), properties });
  const system = `You write the buttons and messages of Kissa, a website where grandparents tell a memory and shadow puppets perform it for the family. Write them in ${name}, the way a ${name}-speaking family really talks: warm, simple, polite and short, so a grandmother understands at once.
- Buttons are short commands. Use the polite form when speaking to the reader.
- Use everyday words. Keep common borrowed words (photo, link, button) when people say them that way, but always write them in the ${name} script, never in English letters.
- Words in [square brackets] only explain where a text stands. Do not translate them.
- Keep "Kissa" and "Sarvam AI" in English letters. Kissa is a she.
- Keep every {mark} in braces exactly as it is.
- "Record" means recording a voice. "Perform" means the puppets act the story aloud. "The teller" is the person whose memory it is.
- Return every number once, with only the ${name} text.`;
  for (let round = 0; round < 4; round++) {
    const todo = all.filter((e) => !done[e]), parts = [];
    for (let i = 0; i < todo.length; i += 28) parts.push(todo.slice(i, i + 28));
    for (const part of parts) { // One at a time: the live site shares the same rate limit.
      const schema = object({ texts: { type: "array", minItems: part.length, maxItems: part.length, items: object({ number: { type: "integer" }, text: { type: "string" } }) } });
      const list = (rows) => rows.map((e, i) => `${i + 1}. ${hinted(e)}`).join("\n");
      try {
        const first = await writeJson({ name: "words", schema, system, user: list(part) });
        const draft = part.map((_, i) => neat(part[i], first.texts.find((x) => x.number === i + 1)?.text));
        const proof = await writeJson({ name: "words", schema, engine: { ...PLANNER, temperature: 0 }, user: part.map((e, i) => `${i + 1}. ${draft[i]}\n   (English: ${hinted(e)})`).join("\n"), system: `${system}\n\nThese texts are already written in ${name}. Check each one against its English. Correct wrong meaning, wrong grammar, stiff or bookish words, and spelling. Leave a good text unchanged.` }).catch(() => null);
        part.forEach((e, i) => { const best = [neat(e, proof?.texts.find((x) => x.number === i + 1)?.text), draft[i]].find((s) => good(e, s, language)); if (best) done[e] = best; });
      } catch (e) { console.error(language, e.message); await new Promise((r) => setTimeout(r, 15_000)); }
    }
  }
  writeFileSync(file, JSON.stringify(Object.fromEntries(all.filter((e) => done[e]).map((e) => [e, done[e]])), null, 1) + "\n");
  console.log(language, `${Object.keys(done).length} of ${all.length}`, all.filter((e) => !done[e]).join(" / "));
}
if (process.argv[1]?.endsWith("make-words.mjs")) {
  await import("../lib/env.js");
  mkdirSync(new URL("../public/i18n/", import.meta.url), { recursive: true });
  const todo = process.argv[2] ? [process.argv[2]] : Object.keys(LANGUAGES).filter((l) => l !== "en-IN");
  await Promise.all([0, 1].map(async () => { while (todo.length) await make(todo.shift()); }));
}

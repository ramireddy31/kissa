// The Voice Lab's recordings and measurements, in all 11 languages. Costs about 30 credits.
//   node scripts/voice-tests.mjs            records what is missing, then measures everything
//   node scripts/voice-tests.mjs measure    only measures again
// One voice says one everyday sentence in eight feelings, twice. The second take shows how much
// two readings differ by chance, so a feeling only counts when it changes the voice more than that.
import "../lib/env.js";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { MPEGDecoder } from "mpg123-decoder";
import { LANGUAGES } from "../lib/languages.js";
import { closeness } from "../lib/match.js";
import { measure } from "../lib/measure.js";
import { perform } from "../lib/perform.js";
import { speak, transcribe } from "../lib/sarvam.js";
import { EMOTIONS, performanceText } from "../lib/voices.js";
import { LONG, SAME } from "./lab-lines.mjs";

const VOICE = "simran_hi_conversation"; // One woman's voice everywhere, so only the language and the feeling change.
const at = (path) => new URL(`../${path}`, import.meta.url);
const HEARD = at("voice-lab-out/lab/heard.json"); // Working notes and second takes stay out of the repository.
mkdirSync(at("voice-lab-out/lab/"), { recursive: true }); mkdirSync(at("public/lab-clips/"), { recursive: true });
const heard = existsSync(HEARD) ? JSON.parse(readFileSync(HEARD, "utf8")) : {};

const jobs = Object.keys(LANGUAGES).flatMap((language) => [
  ...EMOTIONS.flatMap((emotion) => [1, 2].map((take) => ({ language, emotion, take, text: SAME[language], name: `${language}-${emotion}${take > 1 ? "-2" : ""}` }))),
  ...["neutral", "whisper"].map((emotion) => ({ language, emotion, take: 1, long: true, text: LONG[language], name: `${language}-long-${emotion}` })),
  { language, emotion: "whisper", take: 1, long: true, fixed: true, text: LONG[language], name: `${language}-long-fixed` }, // Sentence by sentence, as Kissa does it.
]);
const place = (job) => at(job.take > 1 || (job.long && !["te-IN", "hi-IN"].includes(job.language)) ? `voice-lab-out/lab/${job.name}.mp3` : `public/lab-clips/${job.name}.mp3`);

if (process.argv[2] !== "measure") {
  if (process.env.TTS_EXPRESSIVE !== "1") { console.error("These tests need a voice model that can act. Set TTS_MODEL and TTS_EXPRESSIVE."); process.exit(1); }
  const todo = jobs.filter((j) => !existsSync(place(j)) || heard[j.name] === undefined);
  await Promise.all([0, 1].map(async () => {
    while (todo.length) {
      const job = todo.shift();
      try {
        if (!existsSync(place(job))) {
          const how = { voice: VOICE, language: job.language, model: process.env.TTS_MODEL };
          const audio = job.fixed ? await perform(job, { ...how, expressive: true }) : (await speak({ text: performanceText(job, true), ...how })).audio;
          writeFileSync(place(job), Buffer.from(audio, "base64"));
        }
        heard[job.name] = (await transcribe(new Blob([readFileSync(place(job))], { type: "audio/mpeg" }), job.language)).transcript;
        writeFileSync(HEARD, JSON.stringify(heard, null, 1));
      } catch (e) { console.error(job.name, e.message); }
    }
  }));
}

const decoder = new MPEGDecoder(); await decoder.ready;
const rows = {};
for (const job of jobs) {
  if (!existsSync(place(job))) { console.error("missing", job.name); continue; }
  await decoder.reset();
  const { channelData, sampleRate } = decoder.decode(readFileSync(place(job)));
  rows[job.name] = { ...measure(channelData[0], sampleRate), words: +closeness(heard[job.name] ?? "", job.text).toFixed(2) };
}

// How far two readings are apart. Each measure is divided by how much it changes between two takes of the same feeling.
const NOTE = { pitch: (r) => 12 * Math.log2(r.pitch / 100), range: (r) => r.range, loud: (r) => r.loud, pace: (r) => 10 * Math.log2(r.seconds), voiced: (r) => r.voiced * 10 };
const languages = Object.keys(LANGUAGES), pairs = languages.flatMap((l) => EMOTIONS.map((e) => [rows[`${l}-${e}`], rows[`${l}-${e}-2`]])).filter(([a, b]) => a && b);
const chance = Object.fromEntries(Object.entries(NOTE).map(([k, f]) => [k, Math.sqrt(pairs.reduce((n, [a, b]) => n + (f(a) - f(b)) ** 2, 0) / pairs.length)]));
const apart = (a, b) => Math.sqrt(Object.entries(NOTE).reduce((n, [k, f]) => n + ((f(a) - f(b)) / chance[k]) ** 2, 0) / Object.keys(NOTE).length);
const result = { made: new Date().toISOString().slice(0, 10), clips: Object.keys(rows).length, languages: {} };
for (const l of languages) {
  result.languages[l] = { line: SAME[l], long: LONG[l], feelings: {} };
  const plain = [rows[`${l}-neutral`], rows[`${l}-neutral-2`]];
  for (const e of EMOTIONS) {
    const takes = [rows[`${l}-${e}`], rows[`${l}-${e}-2`]];
    const gaps = e === "neutral" ? [apart(...plain)] : takes.flatMap((t) => plain.map((p) => apart(t, p)));
    result.languages[l].feelings[e] = { ...takes[0], words2: takes[1].words, change: +(gaps.reduce((a, b) => a + b) / gaps.length).toFixed(1), least: +Math.min(...gaps).toFixed(1), again: +apart(...takes).toFixed(1) };
  }
  result.languages[l].longWhisper = rows[`${l}-long-whisper`]; result.languages[l].longPlain = rows[`${l}-long-neutral`]; result.languages[l].longFixed = rows[`${l}-long-fixed`];
}
writeFileSync(at("public/lab-clips/results.json"), JSON.stringify(result) + "\n");
console.log("measured", Object.keys(rows).length, "clips. By chance:", JSON.stringify(chance));
for (const l of languages) console.log(l, EMOTIONS.map((e) => { const f = result.languages[l].feelings[e]; return `${e} ${f.change}/${f.least} w${f.words},${f.words2}`; }).join(" | "), "| long whisper", rows[`${l}-long-whisper`]?.voicedStart, rows[`${l}-long-whisper`]?.voicedEnd, "plain", rows[`${l}-long-neutral`]?.voiced);

// The Feeling Check on the command line. It needs no key, and it exits with 1 when a feeling is lost, so it can stop a build.
//   npm install                                                    once, for the MP3 reader
//   node scripts/feeling-check.mjs whisper clip.mp3 [more.mp3]     does the whisper last to the end?
//   node scripts/feeling-check.mjs feeling sad.mp3 plain.mp3       does the feeling change the voice?
//   node scripts/feeling-check.mjs sound cry.mp3 "The words"       does the crying stop soon after the words?
import { readFileSync } from "node:fs";
import { MPEGDecoder } from "mpg123-decoder";
import { feelingShows, measure, soundStops, whisperHolds } from "../public/feeling-check.js";

const [kind, ...rest] = process.argv.slice(2);
const decoder = new MPEGDecoder(); await decoder.ready;
const load = async (file) => { await decoder.reset(); const { channelData, sampleRate } = decoder.decode(readFileSync(file)); return [channelData[0], sampleRate]; };
const say = (ok, name, text) => { console.log(`${ok ? "OK  " : "LOST"} ${name}: ${text}`); if (!ok) process.exitCode = 1; };

if (kind === "whisper" && rest.length) {
  for (const file of rest) { const r = whisperHolds(...await load(file)); say(r.ok, file, `normal voice in ${Math.round(r.voiced * 100)}% of the speech${r.breaksAt === null ? "" : `, first at ${r.breaksAt.toFixed(1)} s`}`); }
} else if (kind === "feeling" && rest.length === 2) {
  const r = feelingShows(measure(...await load(rest[0])), measure(...await load(rest[1]))); say(r.ok, rest[0], `moved ${r.change}, needs ${r.needed}, most in ${r.most}`);
} else if (kind === "sound" && rest.length === 2) {
  const [samples, rate] = await load(rest[0]), r = soundStops(samples.length / rate, rest[1]); say(r.ok, rest[0], `${r.seconds} s, at most ${r.most} s for these words`);
} else { console.error("Use: node scripts/feeling-check.mjs whisper <clips> | feeling <clip> <plain clip> | sound <clip> <words>"); process.exitCode = 2; }

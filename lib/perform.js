// Acts one line. The Voice Lab showed that a long whisper turns back into a normal voice in all 11 languages,
// so whispered sentences are recorded one by one, where each starts fresh, and then joined. A long sentence with only
// commas in it fades too (20 of 22 readings, with two voices), so it is also cut at its commas.
// It also showed that tears sometimes run on for seconds after the words (3 of 22 readings), so a line with
// tears is recorded twice and the shorter reading is used. If both ran on, it is recorded twice more.
import { readable } from "./readable.js";
import { speak } from "./sarvam.js";
import { cleanText, performanceText } from "./voices.js";

// Sentences, with very short ones kept beside their neighbour ("Listen. Come here.").
export function sentences(text, least = 18) {
  const parts = [];
  for (const s of cleanText(text).split(/(?<=[.।!?…])\s+/)) {
    if (parts.length && (s.length < least || parts.at(-1).length < least)) parts[parts.length - 1] += ` ${s}`;
    else parts.push(s);
  }
  return parts;
}

// Pieces short enough for a whisper to last: sentences, and the parts between commas when a sentence is long.
export function breaths(text, most = 60) {
  return sentences(text).flatMap((s) => {
    if (s.length <= most) return [s];
    const parts = [];
    for (const p of s.split(/(?<=[,;،])\s+/)) {
      if (parts.length && (parts.at(-1).length + p.length < most || p.length < 12)) parts[parts.length - 1] += ` ${p}`;
      else parts.push(p);
    }
    return parts;
  });
}

// How long an MP3 lasts, counted from its frames, because the sizes of the frames differ.
export function mp3Seconds(bytes) {
  const RATES = [[8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160], [32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320]];
  let seconds = 0, i = bytes.toString("latin1", 0, 3) === "ID3" ? 10 + ((bytes[6] << 21) | (bytes[7] << 14) | (bytes[8] << 7) | bytes[9]) : 0;
  while (i + 4 <= bytes.length) {
    const version = (bytes[i + 1] >> 3) & 3, rate = RATES[version === 3 ? 1 : 0][(bytes[i + 2] >> 4) - 1], step = (bytes[i + 2] >> 2) & 3;
    if (bytes[i] !== 0xff || (bytes[i + 1] & 0xe6) !== 0xe2 || version === 1 || !rate || step === 3) { i++; continue; }
    const hz = [44100, 48000, 32000][step] / { 3: 1, 2: 2, 0: 4 }[version], samples = version === 3 ? 1152 : 576;
    seconds += samples / hz; i += Math.floor((samples * rate * 125) / hz) + ((bytes[i + 2] >> 1) & 1);
  }
  return seconds;
}
// True for every reading in the Voice Lab where the crying ran on, and for a few slow ones, where another try does no harm.
export const ranOn = (seconds, text) => seconds > 2 + cleanText(text).length * 0.12;

export async function perform(line, { voice, language, model, expressive }) {
  line = { ...line, text: readable(line.text, language) };
  const once = () => speak({ text: performanceText(line, expressive), voice, language, model });
  if (expressive && line.sound === "cry" && line.emotion !== "whisper") {
    const takes = [];
    for (let round = 0; round < 2 && !(takes[0] && !ranOn(takes[0].seconds, line.text)); round++) {
      const more = (await Promise.allSettled([once(), once()])).filter((t) => t.value).map((t) => t.value.audio);
      takes.push(...more.map((audio) => ({ audio, seconds: mp3Seconds(Buffer.from(audio, "base64")) })));
      takes.sort((a, b) => a.seconds - b.seconds);
    }
    if (takes.length) return takes[0].audio;
  }
  const parts = expressive && line.emotion === "whisper" ? breaths(line.text) : [];
  if (parts.length < 2) return (await once()).audio;
  const early = ["sigh", "cough"].includes(line.sound); // These come before the words, the others after them.
  const clips = await Promise.all(parts.map((text, i) => speak({
    text: performanceText({ text, emotion: "whisper", sound: i === (early ? 0 : parts.length - 1) ? line.sound : "none" }, true), voice, language, model,
  })));
  return Buffer.concat(clips.map((c) => Buffer.from(c.audio, "base64"))).toString("base64");
}

// Acts one line. The Voice Lab showed that a long whisper turns back into a normal voice in all 11 languages,
// so whispered sentences are recorded one by one, where each starts fresh, and then joined.
// It also showed that tears sometimes run on for seconds after the words (3 of 22 readings), so a line with
// tears is recorded twice and the shorter reading is used. In every language, one of the two ended in time.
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

export async function perform(line, { voice, language, model, expressive }) {
  const once = () => speak({ text: performanceText(line, expressive), voice, language, model });
  if (expressive && line.sound === "cry" && line.emotion !== "whisper") {
    const takes = (await Promise.allSettled([once(), once()])).filter((t) => t.value).map((t) => t.value.audio);
    if (takes.length) return takes.sort((a, b) => a.length - b.length)[0];
  }
  const parts = expressive && line.emotion === "whisper" ? sentences(line.text) : [];
  if (parts.length < 2) return (await once()).audio;
  const early = ["sigh", "cough"].includes(line.sound); // These come before the words, the others after them.
  const clips = await Promise.all(parts.map((text, i) => speak({
    text: performanceText({ text, emotion: "whisper", sound: i === (early ? 0 : parts.length - 1) ? line.sound : "none" }, true), voice, language, model,
  })));
  return Buffer.concat(clips.map((c) => Buffer.from(c.audio, "base64"))).toString("base64");
}

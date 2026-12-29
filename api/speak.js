import { COST, spend } from "../lib/budget.js";
import { need, route } from "../lib/http.js";
import { isLanguage } from "../lib/languages.js";
import { perform } from "../lib/perform.js";
import { speak } from "../lib/sarvam.js";
import { ALL_VOICES } from "../lib/voices.js";

const PUBLIC_MODEL = "bulbul:v4-flash";

export const POST = route("speak", 60, async (request) => {
  const { line, voice, language } = await request.json();
  need(typeof line?.text === "string" && line.text.trim() && line.text.length <= 450, "This line is empty or too long.");
  need(ALL_VOICES.has(voice), "That voice is not in the cast.");
  need(isLanguage(language), "That language is not supported.");

  const model = process.env.TTS_MODEL || PUBLIC_MODEL;
  const expressive = process.env.TTS_EXPRESSIVE === "1";
  if (line.raw === true) { // The bug hunt sends a text exactly as it is, and keeps the request ID so that Sarvam can look it up.
    await spend(request, COST.speech(line.text));
    return speak({ text: line.text, voice, language, model });
  }
  const takes = expressive && line.sound === "cry" && line.emotion !== "whisper" ? 2 : 1; // A line with tears is recorded twice.
  await spend(request, takes * COST.speech(line.text), { finishing: true });
  try {
    return { audio: await perform(line, { voice, language, model, expressive }), acted: expressive };
  } catch (e) {
    // Early access can end or be missing. The story should still play, without the acting.
    if (!expressive || e.upstream !== 422) throw e;
    return { audio: await perform(line, { voice, language, model: PUBLIC_MODEL, expressive: false }), acted: false };
  }
});

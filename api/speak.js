import { COST, spend } from "../lib/budget.js";
import { need, route } from "../lib/http.js";
import { isLanguage } from "../lib/languages.js";
import { speak } from "../lib/sarvam.js";
import { ALL_VOICES, performanceText } from "../lib/voices.js";

const PUBLIC_MODEL = "bulbul:v4-flash";

export const POST = route("speak", 60, async (request) => {
  const { line, voice, language } = await request.json();
  need(typeof line?.text === "string" && line.text.trim() && line.text.length <= 450, "This line is empty or too long.");
  need(ALL_VOICES.has(voice), "That voice is not in the cast.");
  need(isLanguage(language), "That language is not supported.");

  await spend(request, COST.speech(line.text), { finishing: true });
  const model = process.env.TTS_MODEL || PUBLIC_MODEL;
  const expressive = process.env.TTS_EXPRESSIVE === "1";
  try {
    const out = await speak({ text: performanceText(line, expressive), voice, language, model });
    return { audio: out.audio, acted: expressive };
  } catch (e) {
    // Early access can end or be missing. The story should still play, without the acting.
    if (!expressive || e.upstream !== 422) throw e;
    const out = await speak({ text: performanceText(line, false), voice, language, model: PUBLIC_MODEL });
    return { audio: out.audio, acted: false };
  }
});

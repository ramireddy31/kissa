import { COST, spend } from "../lib/budget.js";
import { need, route } from "../lib/http.js";
import { isLanguage } from "../lib/languages.js";
import { dictate, transcribe } from "../lib/sarvam.js";

export const POST = route("transcribe", 20, async (request) => {
  const form = await request.formData();
  const audio = form.get("audio");
  const language = form.get("language") || "unknown";
  need(audio instanceof Blob && audio.size > 1000, "The recording is empty.");
  need(audio.size < 1_500_000, "Each part of the recording must be 30 seconds or shorter.");
  need(language === "unknown" || isLanguage(language), "That language is not supported.");
  await spend(request, COST.hearing);
  if (language !== "unknown") return transcribe(audio, language, form.get("mode") === "verbatim" ? "verbatim" : "transcribe"); // The bug hunt wants every word as it was said.
  try {
    return await dictate(audio);
  } catch (e) {
    if ([402, 403, 429].includes(e.upstream) || e.status === 503) throw e;
    return transcribe(audio); // The memory matters more than tidy text.
  }
});

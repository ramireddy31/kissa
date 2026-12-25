import { COST, spend } from "../lib/budget.js";
import { need, route } from "../lib/http.js";
import { isLanguage } from "../lib/languages.js";
import { readLetter, letterText } from "../lib/sarvam.js";

// Send a photo of a letter or diary page. Reading takes a while, so this returns a job id.
export const POST = route("letter", 10, async (request) => {
  const form = await request.formData();
  const photo = form.get("photo");
  const language = form.get("language") || "indic";
  need(photo instanceof Blob && photo.size > 1000, "The photo is empty.");
  need(photo.size < 4_000_000, "The photo is too large.");
  need(photo.type === "image/jpeg", "Please use a photo.");
  need(language === "indic" || isLanguage(language), "That language is not supported.");
  await spend(request, COST.letter);
  return { id: await readLetter(photo, language) };
});

// Ask whether the letter has been read yet.
export const GET = route("letter-status", 60, async (request) => {
  const id = new URL(request.url).searchParams.get("id") ?? "";
  need(/^[\w-]{8,80}$/.test(id), "That letter was not found.");
  return letterText(id);
});

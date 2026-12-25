import { need, route } from "../lib/http.js";
import { isLanguage } from "../lib/languages.js";
import { retell } from "../lib/script.js";

// Lets a relative open the same story in their own language.
export const POST = route("translate", 6, async (request) => {
  const { story, to } = await request.json();
  need(isLanguage(to) && isLanguage(story?.language), "That language is not supported.");
  need(to !== story.language, "The story is already in that language.");
  need(Array.isArray(story.lines) && story.lines.length <= 16 && Array.isArray(story.characters) && story.characters.length <= 6, "This story is too long.");
  need(story.lines.every((l) => typeof l?.text === "string" && l.text.trim()), "This story has an empty line.");
  return retell(story, to);
});

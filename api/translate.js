import { need, route } from "../lib/http.js";
import { isLanguage } from "../lib/languages.js";
import { translate } from "../lib/sarvam.js";
import { castVoices, cleanText } from "../lib/voices.js";

// Lets a relative open the same story in their own language.
export const POST = route("translate", 6, async (request) => {
  const { story, to } = await request.json();
  need(isLanguage(to) && isLanguage(story?.language), "That language is not supported.");
  need(to !== story.language, "The story is already in that language.");
  need(Array.isArray(story.lines) && story.lines.length <= 16 && Array.isArray(story.characters) && story.characters.length <= 6, "This story is too long.");
  const tr = async (text) => (text ? cleanText(await translate(String(text).slice(0, 450), story.language, to)).slice(0, 440) : "");
  const [title, setting, names, texts] = await Promise.all([
    tr(story.title), tr(story.setting),
    Promise.all(story.characters.map((c) => tr(c.name))),
    Promise.all(story.lines.map((l) => tr(l.text))),
  ]);
  return {
    title, setting, language: to, checked: story.checked,
    characters: castVoices(story.characters.map((c, i) => ({ id: c.id, role: c.role, name: names[i] })), to),
    lines: story.lines.map(({ character, emotion, sound, faithful, check }, i) => ({ character, emotion, sound, faithful, check, text: texts[i] })),
  };
});

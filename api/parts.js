// Relatives act in the play. Each recording is one line of the script, in the relative's own voice.
import { timingSafeEqual } from "node:crypto";
import { COST, spend } from "../lib/budget.js";
import { need, route } from "../lib/http.js";
import { isLanguage } from "../lib/languages.js";
import { closeness } from "../lib/match.js";
import { AppError, transcribe } from "../lib/sarvam.js";
import { keys, newId, read, remove, validId, write } from "../lib/store.js";

const LIMIT = 80;
const gone = () => new AppError(404, "This story does not exist, or the family removed it.");
const find = async (id) => (validId(id) ? read(`stories/${id}`) : null);

export const GET = route("part-sound", 120, async (request) => {
  const { story, id } = Object.fromEntries(new URL(request.url).searchParams);
  const sound = validId(story) && validId(id) ? await read(`takes/${story}/${id}`) : null;
  if (!sound) throw new AppError(404, "This recording was not found.");
  return sound;
});

// Without a story id the words are only checked and nothing is kept, as for the finished story on the front page.
export const POST = route("part", 20, async (request) => {
  const form = await request.formData();
  const audio = form.get("audio"), id = form.get("id"), line = Number(form.get("line"));
  need(audio instanceof Blob && audio.size > 1000, "The recording is empty.");
  need(audio.size < 1_500_000, "One line can be up to 28 seconds.");
  const story = id ? await find(id) : null;
  if (id && !story) throw gone();
  if (story) need(Number.isInteger(line) && line >= 0 && line < story.lines.length, "This line is not in the play.");
  const text = story ? story.lines[line].text : String(form.get("text") ?? "").slice(0, 450);
  const language = story ? story.language : form.get("language");
  need(text && isLanguage(language), "This line is not in the play.");

  // The actor may say it their own way, so other words are only pointed out. "sure" means they want to keep it.
  let match = null;
  if (form.get("sure") !== "yes") {
    const heard = await spend(request, COST.hearing, { finishing: true }).then(() => transcribe(audio, language)).catch(() => null);
    if (heard) {
      need(heard.transcript.trim(), "Kissa could not hear any words. Try again, closer to the microphone.");
      match = closeness(heard.transcript, text);
      if (match < 0.45) return { kept: false, heard: heard.transcript };
    }
  }
  if (!story) return { kept: true, match };

  need((await keys(`parts/${id}`)).length < LIMIT, "This play already has 80 recordings.");
  const part = { id: newId(), line, by: String(form.get("by") ?? "").trim().slice(0, 40), createdAt: new Date().toISOString() }, key = newId();
  await write(`takes/${id}/${part.id}`, { audio: Buffer.from(await audio.arrayBuffer()).toString("base64") });
  await write(`parts/${id}/${part.id}`, { ...part, key });
  if (await find(id)) return { kept: true, match, part: { ...part, key } };
  // The family deleted the story while this was being sent.
  await Promise.all([remove(`takes/${id}/${part.id}`), remove(`parts/${id}/${part.id}`)]);
  throw gone();
});

// Only the person who recorded a line can take it out again.
export const DELETE = route("part-delete", 30, async (request) => {
  const { story, id, key } = await request.json();
  const part = validId(story) && validId(id) ? await read(`parts/${story}/${id}`) : null;
  if (!part) throw new AppError(404, "This recording was not found.");
  const a = Buffer.from(String(key ?? "")), b = Buffer.from(part.key);
  if (a.length !== b.length || !timingSafeEqual(a, b)) throw new AppError(403, "Only the person who recorded this can remove it.");
  await Promise.all([remove(`parts/${story}/${id}`), remove(`takes/${story}/${id}`)]);
  return { deleted: true };
});

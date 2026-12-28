import { timingSafeEqual } from "node:crypto";
import { need, route } from "../lib/http.js";
import { isLanguage } from "../lib/languages.js";
import { AppError } from "../lib/sarvam.js";
import { keys, newId, read, remove, validId, write } from "../lib/store.js";

const text = (v, max) => String(v ?? "").slice(0, max);
const isAudio = (v) => typeof v === "string" && v.length > 0 && v.length < 1_500_000 && /^[A-Za-z0-9+/]+=*$/.test(v);

export const GET = route("read", 60, async (request) => {
  const id = new URL(request.url).searchParams.get("id");
  const story = validId(id) ? await read(`stories/${id}`) : null;
  if (!story) throw new AppError(404, "This story does not exist, or the family removed it.");
  const { ownerKey, ...shared } = story;
  const replies = await Promise.all((await keys(`replies/${id}`)).map(read));
  const parts = await Promise.all((await keys(`parts/${id}`)).map(read));
  const inOrder = (list) => list.filter(Boolean).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return { ...shared, replies: inOrder(replies), parts: inOrder(parts).map(({ key, ...part }) => part) };
});

export const POST = route("save", 6, async (request) => {
  const s = await request.json();
  need(isLanguage(s.language), "That language is not supported.");
  need(Array.isArray(s.lines) && s.lines.length > 0 && s.lines.length <= 16, "This story has no lines.");
  need(Array.isArray(s.characters) && s.characters.length <= 6, "This story has too many characters.");
  need(s.lines.every((l) => isAudio(l?.audio)), "Finish making the audio before you share.");
  need(s.lines.reduce((n, l) => n + l.audio.length, 0) < 4_200_000, "This story is too long to share. Remove a few lines and perform it again.");
  const story = {
    id: newId(), ownerKey: newId(), createdAt: new Date().toISOString(),
    title: text(s.title, 120), setting: text(s.setting, 200), teller: text(s.teller, 60),
    language: s.language, checked: s.checked === true,
    plain: { title: text(s.plain?.title, 120), setting: text(s.plain?.setting, 200) },
    questions: (Array.isArray(s.questions) ? s.questions : []).slice(0, 3).map((q) => ({ text: text(q?.text, 240), plain: text(q?.plain, 240) })),
    characters: s.characters.map((c) => ({ id: text(c.id, 40), name: text(c.name, 60), role: text(c.role, 20), voice: text(c.voice, 60) })),
    lines: s.lines.map((l) => ({ character: text(l.character, 40), text: text(l.text, 450), emotion: text(l.emotion, 20), sound: text(l.sound, 20), place: text(l.place, 20), time: text(l.time, 20), weather: text(l.weather, 20), plain: text(l.plain, 450), audio: l.audio })),
  };
  await write(`stories/${story.id}`, story);
  return { id: story.id, ownerKey: story.ownerKey };
});

export const DELETE = route("delete", 10, async (request) => {
  const { id, ownerKey } = await request.json();
  const story = validId(id) ? await read(`stories/${id}`) : null;
  if (!story) throw new AppError(404, "This story is already gone.");
  const a = Buffer.from(String(ownerKey ?? "")), b = Buffer.from(story.ownerKey);
  if (a.length !== b.length || !timingSafeEqual(a, b)) throw new AppError(403, "Only the person who made this story can delete it.");
  await remove(`stories/${id}`); // First, so no new reply or recording can be added.
  const replies = [...(await keys(`replies/${id}`)), ...(await keys(`sounds/${id}`)), ...(await keys(`dubs/${id}`)), ...(await keys(`parts/${id}`)), ...(await keys(`takes/${id}`))];
  await Promise.all(replies.map(remove));
  return { deleted: true };
});

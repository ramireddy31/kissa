// Turns a performed story into a small printed storybook in two languages. A Sarvam agent divides the
// story into pages, writes them, picks words to learn, and finds questions to ask next time.
import { randomUUID } from "node:crypto";
import { agents } from "../lib/agents.js";
import { COST, spend } from "../lib/budget.js";
import { need, route } from "../lib/http.js";
import { LANGUAGES, isLanguage } from "../lib/languages.js";
import { AppError } from "../lib/sarvam.js";
import { PLACES, cleanText } from "../lib/voices.js";

export const hasBookmaker = () => Boolean(process.env.SARVAM_API_KEY && process.env.BOOK_AGENT);
const id = (v) => /^[0-9A-Z]{26}$/.test(v ?? "");

export const POST = route("book", 4, async (request) => {
  if (!hasBookmaker()) throw new AppError(503, "Storybooks are not set up on this site.");
  const { story, second } = await request.json();
  need(isLanguage(story?.language) && isLanguage(second), "That language is not supported.");
  need(Array.isArray(story.lines) && story.lines.length > 0 && story.lines.length <= 16 && Array.isArray(story.characters) && story.characters.length <= 6, "This story is too long.");
  need(story.lines.every((l) => typeof l?.text === "string" && l.text.trim() && l.text.length <= 450), "This story has a line that is empty or too long.");
  await spend(request, COST.book, { finishing: true });
  const names = new Map(story.characters.map((c) => [c.id, cleanText(String(c.name ?? "")).slice(0, 60)]));
  const lines = story.lines.map((l, i) => `${i + 1}. ${PLACES.includes(l.place) ? `[${l.place}] ` : ""}${names.get(l.character) || "Narrator"}: ${cleanText(l.text)}${l.plain ? ` (${cleanText(String(l.plain)).slice(0, 450)})` : ""}`);
  const text = `Family's language: ${LANGUAGES[story.language]}\nSecond language: ${LANGUAGES[second]}\nTitle: ${cleanText(String(story.title ?? "")).slice(0, 120)}\nTeller: ${cleanText(String(story.teller ?? "")).slice(0, 60) || "unknown"}\n<lines>\n${lines.join("\n")}\n</lines>`;
  const session = await agents("/v1/conversations", { json: { agentId: process.env.BOOK_AGENT } });
  const turn = await agents("/v1/responses", { json: { id: session.id, stream: false, message: { id: randomUUID(), role: "user", parts: [{ type: "text", text }] } } });
  return { session: session.id, turn: turn.responseId };
});

export const GET = route("book-status", 60, async (request) => {
  const { session, turn, lines } = Object.fromEntries(new URL(request.url).searchParams);
  need(id(session) && id(turn), "This storybook was not found.");
  const { status } = await agents(`/v1/conversations/${session}/responses/${turn}/status`);
  if (status === "in_progress") return { done: false };
  const book = status === "completed" ? tidyBook((await agents(`/v1/conversations/${session}/responses/${turn}`)).structuredOutput, Number(lines)) : null;
  if (!book) throw new AppError(502, "The storybook could not be made right now. Please try again in a minute.");
  return { done: true, book };
});

// The pages must tell every line once and in order, or a part of the memory would be missing.
export function tidyBook(book, count) {
  const pages = book?.pages ?? [];
  let next = 1;
  for (const p of pages) { if (p.first !== next || p.last < p.first) return null; next = p.last + 1; }
  if (!pages.length || next !== count + 1) return null;
  const t = (v, max) => cleanText(String(v ?? "")).slice(0, max);
  return {
    dedication: t(book.dedication, 160), dedicationSecond: t(book.dedication_second, 160),
    pages: pages.map((p) => ({ first: p.first, last: p.last, words: t(p.words, 420), second: t(p.second, 420) })),
    treasure: (book.treasure ?? []).slice(0, 6).map((w) => ({ word: t(w.word, 40), say: t(w.say, 40), meaning: t(w.meaning, 80) })),
    questions: (book.questions ?? []).slice(0, 4).map((q) => ({ words: t(q.words, 140), second: t(q.second, 140) })),
  };
}

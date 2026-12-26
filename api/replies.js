import { COST, spend } from "../lib/budget.js";
import { need, route } from "../lib/http.js";
import { AppError, transcribe } from "../lib/sarvam.js";
import { keys, newId, read, remove, validId, write } from "../lib/store.js";

const exists = async (story) => validId(story) && Boolean(await read(`stories/${story}`));
const gone = () => new AppError(404, "This story does not exist, or the family removed it.");

// The sound of one reply. Opening a story only lists its replies, so a long list still opens quickly.
export const GET = route("reply-sound", 60, async (request) => {
  const { story, id } = Object.fromEntries(new URL(request.url).searchParams);
  const sound = validId(story) && validId(id) ? await read(`sounds/${story}/${id}`) : null;
  if (!sound) throw new AppError(404, "This reply was not found.");
  return sound;
});

// A grandchild answers the story in their own voice.
export const POST = route("reply", 6, async (request) => {
  const form = await request.formData();
  const story = form.get("id");
  const audio = form.get("audio");
  const from = String(form.get("from") ?? "").trim().slice(0, 60);
  need(audio instanceof Blob && audio.size > 1000, "The recording is empty.");
  need(audio.size < 1_500_000, "Replies can be up to 30 seconds.");
  if (!(await exists(story))) throw gone();
  need((await keys(`replies/${story}`)).length < 30, "This story already has 30 replies.");
  // The voice matters more than its words, so a reply is kept even when it cannot be written down.
  const words = await spend(request, COST.hearing, { finishing: true }).then(() => transcribe(audio)).catch(() => ({ transcript: "" }));
  const reply = { id: newId(), from, transcript: words.transcript, language: words.language ?? null, dub: form.get("dub") === "yes", createdAt: new Date().toISOString() };
  await write(`sounds/${story}/${reply.id}`, { audio: Buffer.from(await audio.arrayBuffer()).toString("base64") });
  await write(`replies/${story}/${reply.id}`, reply);
  if (await exists(story)) return reply;
  // The family deleted the story while this reply was being sent.
  await Promise.all([remove(`sounds/${story}/${reply.id}`), remove(`replies/${story}/${reply.id}`)]);
  throw gone();
});

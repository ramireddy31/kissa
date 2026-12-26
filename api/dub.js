// Lets a grandparent hear a grandchild's reply in their own language, still in the grandchild's voice.
// Uses the Dubbing API behind Sarvam's Content Studio, and only for replies whose sender agreed.
import { COST, spend } from "../lib/budget.js";
import { need, route } from "../lib/http.js";
import { isLanguage } from "../lib/languages.js";
import { AppError, dubbed, startDub } from "../lib/sarvam.js";
import { read, remove, validId, write } from "../lib/store.js";
import { smallWav } from "../lib/wav.js";

const keyOf = (story, id, to) => `dubs/${story}/${id}~${to}`;
function check(story, id, to) {
  need(validId(story) && validId(id), "This reply was not found.");
  need(isLanguage(to), "That language is not supported.");
}

export const POST = route("dub", 6, async (request) => {
  const { story, id, to } = await request.json();
  check(story, id, to);
  const [reply, sound] = await Promise.all([read(`replies/${story}/${id}`), read(`sounds/${story}/${id}`)]);
  if (!reply || !sound) throw new AppError(404, "This reply was not found.");
  need(reply.dub, "The person who sent this reply did not ask for it to be translated.");
  const key = keyOf(story, id, to);
  if ((await read(key)) || (await read(`${key}~job`))) return { started: true }; // Each dub is made and paid for once.
  const audio = Buffer.from(sound.audio, "base64");
  need(audio.subarray(0, 4).toString() === "RIFF", "This recording cannot be translated."); // Its size then gives its true length, and so its cost.
  await spend(request, COST.dub((audio.length - 44) / 32000));
  await write(`${key}~job`, { job: await startDub(audio, to) });
  return { started: true };
});

export const GET = route("dub-status", 60, async (request) => {
  const { story, id, to } = Object.fromEntries(new URL(request.url).searchParams);
  check(story, id, to);
  const key = keyOf(story, id, to);
  const ready = await read(key);
  if (ready) return { done: true, audio: ready.audio };
  const started = await read(`${key}~job`);
  if (!started) throw new AppError(404, "This translation was not started.");
  try {
    const file = await dubbed(started.job);
    if (!file) return { done: false };
    const audio = smallWav(file).toString("base64");
    if (await read(`stories/${story}`)) await write(key, { audio }); // The family may have deleted the story meanwhile.
    return { done: true, audio };
  } catch (e) {
    if (e.failed) await remove(`${key}~job`); // So it can be tried again.
    throw e;
  }
});

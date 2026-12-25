import { need, route } from "../lib/http.js";
import { AppError, transcribe } from "../lib/sarvam.js";
import { readStory, updateStory } from "../lib/store.js";

// A grandchild answers the story in their own voice.
export const POST = route("reply", 6, async (request) => {
  const form = await request.formData();
  const id = form.get("id");
  const audio = form.get("audio");
  const from = String(form.get("from") ?? "").trim().slice(0, 60);
  need(audio instanceof Blob && audio.size > 1000, "The recording is empty.");
  need(audio.size < 1_500_000, "Replies can be up to 30 seconds.");
  if (!(await readStory(id))) throw new AppError(404, "This story does not exist, or the family removed it.");
  const words = await transcribe(audio).catch(() => ({ transcript: "" }));
  const reply = {
    from, transcript: words.transcript, createdAt: new Date().toISOString(),
    audio: Buffer.from(await audio.arrayBuffer()).toString("base64"),
  };
  const saved = await updateStory(id, (story) => {
    if (story.replies.length >= 30) throw new AppError(400, "This story already has 30 replies.");
    story.replies.push(reply);
    return true;
  });
  if (!saved) throw new AppError(404, "This story does not exist, or the family removed it.");
  return reply;
});

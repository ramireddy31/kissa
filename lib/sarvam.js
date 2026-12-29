// A small client for the Sarvam APIs that Kissa uses.

const BASE = () => process.env.SARVAM_BASE_URL || "https://api.sarvam.ai";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const FRIENDLY = {
  402: "The Sarvam credits have run out.",
  403: "Sarvam did not accept the API key.",
  422: "Sarvam could not use this request, or this model is not enabled for the account.",
  429: "Sarvam is busy right now. Please try again in a minute.",
};

async function call(path, { json, form, method = "POST", timeout = 45_000, retries = 2 }) {
  const key = process.env.SARVAM_API_KEY;
  if (!key) throw new AppError(503, "SARVAM_API_KEY is not set. Add it to the .env file, or to the live site's settings.");
  for (let attempt = 0; ; attempt++) {
    let res;
    try {
      res = await fetch(BASE() + path, {
        method,
        headers: { "api-subscription-key": key, ...(json && { "content-type": "application/json" }) },
        body: json ? JSON.stringify(json) : form,
        signal: AbortSignal.timeout(timeout),
      });
    } catch (e) {
      console.error(`[sarvam] ${path} ${e.name}`);
      throw new AppError(504, "Sarvam took too long to answer. Please try again.");
    }
    if (res.ok) return res.json();
    const detail = (await res.text()).slice(0, 400);
    if ([429, 503, 504].includes(res.status) && attempt < retries) {
      const after = Number(res.headers.get("retry-after"));
      await wait(Math.min(after > 0 ? after * 1000 : 1200 * 2 ** attempt, 8000));
      continue;
    }
    console.error(`[sarvam] ${path} ${res.status} ${detail}`);
    const err = new AppError(res.status === 429 ? 429 : 502, FRIENDLY[res.status] ?? "Sarvam returned an error.");
    err.upstream = res.status;
    throw err;
  }
}

// Saaras: speech to text. Clips must be 30 seconds or shorter.
export async function transcribe(blob, language = "unknown", mode = "transcribe") {
  const form = new FormData();
  form.append("file", blob, "memory.wav");
  form.append("model", "saaras:v4");
  form.append("mode", mode);
  form.append("language_code", language);
  const out = await call("/speech-to-text", { form });
  return { transcript: out.transcript ?? "", language: out.language_code ?? null, id: out.request_id };
}

// Dictate: hears a memory and tidies it. "I was seven, no no, eight" becomes "I was eight".
// It also returns the exact words, so the family can choose those instead.
export async function dictate(blob) {
  const form = new FormData();
  form.append("file", blob, "memory.wav");
  form.append("context", JSON.stringify({ text: "A grandparent is telling their family a true memory from their life." }));
  const out = await call("/v2/dictate", { form });
  return { transcript: out.text ?? "", spoken: out.transcript ?? "", language: out.language_code === "or-IN" ? "od-IN" : out.language_code ?? null };
}

// Dubbing, from Content Studio: says a recording again in another language, in the same person's voice.
export async function startDub(wav, to) {
  const { data } = await call("/dubbing/jobs", { json: { src_lang: "auto", target_langs: [to === "od-IN" ? "or-IN" : to], export_options: ["audio"], voice_cloning: true, num_speakers: 1, job_name: "kissa-reply" } });
  const sent = await fetch(data.upload_url, { method: "PUT", headers: { "content-type": "audio/wav", "x-ms-blob-type": "BlockBlob" }, body: wav, signal: AbortSignal.timeout(30_000) }).catch(() => null);
  if (!sent?.ok) throw new AppError(502, "The reply could not be sent for translation. Please try again.");
  await call(`/dubbing/jobs/${data.job_id}/start`, {});
  return data.job_id;
}
// The dubbed sound, or null while it is still being made.
export async function dubbed(job) {
  const { data } = await call(`/dubbing/jobs/${job}/export-status`, { method: "GET" });
  const ready = data?.exports?.find((e) => e.status === "completed" && e.download_url);
  if (ready) {
    const file = await fetch(ready.download_url, { signal: AbortSignal.timeout(30_000) }).catch(() => null);
    if (!file?.ok) throw new AppError(502, "The translated reply could not be opened. Please try again.");
    return Buffer.from(await file.arrayBuffer());
  }
  const live = await call(`/dubbing/jobs/${job}/live-status`, { method: "GET" });
  if (live.data?.status === "failed" || data?.exports?.some((e) => e.status === "failed")) throw Object.assign(new AppError(502, "Sarvam could not translate this reply."), { failed: true });
  return null;
}

// Document AI: reads a photo of a letter or diary page. It works in the background.
export async function readLetter(photo, language) {
  const form = new FormData();
  form.append("file", photo, "letter.jpg");
  form.append("language", language);
  form.append("content_type", "mixed");
  const out = await call("/doc-ai/v1/job/parse", { form });
  return out.job_id;
}

export async function letterText(id) {
  const { status } = await call(`/doc-ai/v1/job/${id}/status`, { method: "GET" });
  if (["failed", "rejected"].includes(status)) throw new AppError(502, "This page could not be read. Try a brighter, straighter photo.");
  if (!["completed", "partially_completed"].includes(status)) return { done: false };
  const out = await call(`/doc-ai/v1/job/${id}/results`, { method: "GET" });
  const blocks = (out.documents ?? []).flatMap((d) => d.pages ?? [])
    .flatMap((p) => [...(p.blocks ?? [])].sort((a, b) => a.reading_order - b.reading_order));
  const text = blocks.map((b) => (b.text ?? "").replace(/<[^>]+>/g, " ").replace(/[ \t]+/g, " ").trim()).filter(Boolean).join("\n");
  return { done: true, text: text.slice(0, 6000) };
}

// Long thinking in Indian languages can use up the whole answer, so neither model thinks first.
// The conversational 105B wrote cleaner spoken lines than the standard one when we compared them.
export const WRITER = { model: "sarvam-105b-conversations", temperature: 0.3 };
export const PLANNER = { model: "deepseekv4.1-flash-1214", reasoning_effort: "none", temperature: 0.5 }; // From Sarvam's Token Factory.

// Returns JSON that follows the schema. A broken answer is asked for once more.
export async function writeJson({ system, user, name, schema, maxTokens = 4000, engine = WRITER }) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const out = await call("/v2/chat/completions", {
      json: {
        ...engine,
        messages: [{ role: "system", content: system }, { role: "user", content: user }],
        max_tokens: maxTokens,
        response_format: { type: "json_schema", json_schema: { name, strict: true, schema } },
      },
    });
    try {
      return JSON.parse(out.choices[0].message.content);
    } catch {
      console.error(`[sarvam] ${name}: incomplete answer (${out.choices?.[0]?.finish_reason})`);
    }
  }
  throw new AppError(502, "The script came back incomplete. Please try again.");
}

// Sarvam Prism: yes/no questions, answered with a probability.
export async function decide(state, questions) {
  const out = await call("/v2/systemone", { json: { model: "sarvam-prism", state, questions } });
  return out.answers;
}

// Sarvam Translate.
export async function translate(text, from, to) {
  const out = await call("/translate", {
    json: {
      input: text, source_language_code: from, target_language_code: to,
      model: "sarvam-translate:v1", mode: "formal",
    },
  });
  return out.translated_text;
}

// Bulbul: text to speech. Returns base64 mp3.
export async function speak({ text, language, voice, pace = 1, model }) {
  const out = await call("/text-to-speech", {
    retries: 4, // Only a few voice requests may run at once, so lines sometimes wait their turn.
    json: { text, language_code: language, speaker: voice, pace, model, output_audio_codec: "mp3", speech_sample_rate: 24000 },
  });
  if (!out.audios?.[0]) throw new AppError(502, "No audio came back for this line.");
  return { audio: out.audios[0], warnings: out.warnings ?? [], id: out.request_id };
}

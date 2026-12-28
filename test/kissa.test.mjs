import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, beforeEach, test } from "node:test";
import { split, toWav } from "../public/audio.js";
import { ALL_VOICES, castVoices } from "../lib/voices.js";
import { startFake } from "./fake-sarvam.mjs";

let fake, server, base;
const dir = mkdtempSync(path.join(tmpdir(), "kissa-"));
let visitor = 0;
const call = (url, options = {}) => fetch(base + url, { ...options, headers: { "x-forwarded-for": `t${visitor}`, ...options.headers } });
const post = (url, body, method = "POST") => call(url, { method, body: body instanceof FormData ? body : JSON.stringify(body) });
const MEMORY = "My father worked at the railway station. One night it rained and he came home late.";

before(async () => {
  fake = await startFake();
  Object.assign(process.env, { KISSA_SKIP_DOTENV: "1", SARVAM_API_KEY: "test-key", SARVAM_BASE_URL: fake.url, DATA_DIR: dir, PORT: "0" });
  ({ server } = await import("../server.mjs"));
  if (!server.listening) await new Promise((r) => server.once("listening", r));
  base = `http://localhost:${server.address().port}`;
});
beforeEach(() => { visitor++; fake.seen.length = 0; Object.assign(process.env, { TTS_MODEL: "secret-model", TTS_EXPRESSIVE: "1" }); fake.state.failExpressive = false; });
after(() => { server.close(); server.closeAllConnections(); fake.close(); rmSync(dir, { recursive: true, force: true }); });

test("a story ends with questions for a call home", async () => {
  const s = await (await post("/api/script", { memory: MEMORY, language: "te-IN" })).json();
  assert.deepEqual(s.questions, [{ text: "ఆఖరి రైలు పేరు ఏమిటి?", plain: "What was the last train called?" }], "a question in the wrong language, or one the memory answers, is left out");
  const hindi = await (await post("/api/translate", { story: s, to: "hi-IN" })).json();
  assert.equal(hindi.questions[0].text, "hi-IN What was the last train called?");
  const { nextSunday, questionsFor, reminder } = await import("../public/call.js");
  const { LANGUAGES, inScript } = await import("../lib/languages.js");
  for (const language of Object.keys(LANGUAGES)) assert.ok(questionsFor({ language }).length === 3 && questionsFor({ language }).every((q) => inScript(q.text, language)), language);
  assert.equal(nextSunday(new Date(2026, 11, 28)), "20270103T18");
  assert.equal(nextSunday(new Date(2027, 0, 3)), "20270110T18", "on a Sunday, the next one");
  assert.match(reminder("Call home", s.questions, false), /RRULE%3AFREQ%3DWEEKLY%3BBYDAY%3DSU/);
  assert.match(decodeURIComponent(reminder("Call, home", s.questions, true)), /SUMMARY:Call\\, home\r\n/);
});

test("a memory becomes a cast, checked script", async () => {
  const s = await (await post("/api/script", { memory: MEMORY, language: "te-IN", teller: "Ammamma" })).json();
  assert.equal(s.lines.length, 5);
  assert.equal(s.checked, true);
  assert.deepEqual(s.lines.map((l) => l.check), [false, false, true, false, false]);
  assert.equal(s.lines[1].text, "నాన్నా! ఎక్కడున్నారు?", "stray markup is removed");
  assert.equal(s.lines[4].character, "narrator", "a line with an unknown speaker goes to the narrator");
assert.equal(s.lines[0].sound, "none", "the narrator does not laugh for someone else");
  assert.deepEqual(s.characters.map((c) => `${c.name}/${c.role}`), ["Ammamma/elder_woman", "లక్ష్మి/girl", "అమ్మ/woman", "నాన్న/man"]);
  assert.equal(new Set(s.characters.map((c) => c.voice)).size, 4, "everyone sounds different");
  assert.equal(s.characters[0].voice, "kavitha_te_narration");
});

test("lines are acted with tags, one emotion and one sound", async () => {
  const say = (line) => post("/api/speak", { line, voice: "simran_hi_conversation", language: "te-IN" });
  assert.equal((await (await say({ text: "Come here", emotion: "happy", sound: "laugh" })).json()).acted, true);
  await say({ text: "Go", emotion: "sad", sound: "sigh" });
  assert.equal(fake.seen[0].body.text, "<happy>Come here [LAUGH]");
  assert.equal(fake.seen[0].body.model, "secret-model");
  assert.equal(fake.seen[1].body.text, "<sad>[SIGH] Go");
});

test("without early access, the story still plays and tags are not read aloud", async () => {
  fake.state.failExpressive = true;
  const out = await (await post("/api/speak", { line: { text: "Hello", emotion: "happy", sound: "laugh" }, voice: "simran_hi_conversation", language: "en-IN" })).json();
  assert.equal(out.acted, false);
  assert.equal(fake.seen.at(-1).body.text, "Hello");
  assert.equal(fake.seen.at(-1).body.model, "bulbul:v4-flash");
});

test("a busy answer is retried", async () => {
  fake.state.busyOnce = true;
  assert.equal((await post("/api/speak", { line: { text: "Hello" }, voice: "simran_hi_conversation", language: "en-IN" })).status, 200);
});

test("the model name and the key never reach the browser", async () => {
  const health = await (await call("/api/health")).text();
  assert.ok(!health.includes("secret-model") && !health.includes("test-key"));
  for (const f of ["/.env", "/../.env", "/%2e%2e/.env", "/..%2f.env"]) assert.equal((await call(f)).status, 404);
});

test("bad input is refused before any credits are spent", async () => {
  assert.equal((await post("/api/script", { memory: "short", language: "te-IN" })).status, 400);
  assert.equal((await post("/api/script", { memory: MEMORY, language: "xx" })).status, 400);
  assert.equal((await post("/api/speak", { line: { text: "x".repeat(451) }, voice: "simran_hi_conversation", language: "te-IN" })).status, 400);
  assert.equal((await call("/api/script", { method: "POST", body: "{" })).status, 400);
  assert.equal(fake.seen.length, 0);
});

test("a story can be shared, answered, and deleted only by its owner", async () => {
  const story = { title: "T", language: "te-IN", characters: [{ id: "n", name: "N", role: "narrator" }], lines: [{ character: "n", text: "hi", emotion: "neutral", sound: "none", audio: "QUJD" }] };
  const { id, ownerKey } = await (await post("/api/stories", story)).json();
  const reply = () => { const f = new FormData(); f.append("id", id); f.append("from", "Ravi"); f.append("audio", toWav(new Float32Array(16000)), "r.wav"); return post("/api/replies", f); };
  await Promise.all([reply(), reply()]);
  const read = await (await call(`/api/stories?id=${id}`)).json();
  assert.equal(read.replies.length, 2);
  assert.equal(read.ownerKey, undefined);
  assert.equal((await post("/api/stories", { id, ownerKey: "wrong" }, "DELETE")).status, 403);
  assert.equal((await post("/api/stories", { id, ownerKey }, "DELETE")).status, 200);
  assert.equal((await call(`/api/stories?id=${id}`)).status, 404);
  assert.equal((await call("/api/stories?id=../../package")).status, 404);
});

test("another language keeps the acting, the facts and the family's own edits", async () => {
  const s = await (await post("/api/script", { memory: MEMORY, language: "en-IN" })).json();
  s.lines[3].text = "I was right here!"; delete s.lines[3].plain;
  fake.seen.length = 0;
  fake.state.badLine = 1;
  const t = await (await post("/api/translate", { story: s, to: "te-IN" })).json();
  fake.state.badLine = undefined;
  assert.equal(t.language, "te-IN");
  assert.equal(t.characters[0].voice, "kavitha_te_narration");
  assert.deepEqual(t.lines.map((l) => l.emotion), s.lines.map((l) => l.emotion));
  const asked = fake.seen.find((r) => r.path === "/v2/chat/completions").body.messages[1].content;
  assert.match(asked, /1\. .*The rain did not stop/, "written from the original scene");
  assert.match(asked, /4\. .*I was right here/, "a line the family changed uses their words");
  assert.match(t.lines[1].text, /^te-IN Father/, "a line that changed the meaning is replaced");
  assert.ok(!t.lines[0].text.startsWith("te-IN"));
});

test("a grandfather and a grandmother do not get the same voice, and nobody shares one", () => {
  for (const language of ["te-IN", "ta-IN", "pa-IN", "od-IN", "en-IN"]) {
    const roles = ["man", "man", "woman", "woman", "boy"].map((role, i) => ({ id: `c${i}`, role }));
    const cast = (role) => castVoices([...roles, { id: "narrator", role }], language).map((c) => c.voice);
    assert.notEqual(cast("elder_woman").at(-1), cast("elder_man").at(-1));
    assert.equal(new Set(cast("elder_man")).size, 6, language);
    assert.ok([...cast("elder_man"), ...cast("elder_woman")].every((v) => ALL_VOICES.has(v)));
  }
});

test("long recordings are cut at a pause, with nothing lost", () => {
  const rate = 1000, samples = new Float32Array(70 * rate).fill(0.5);
  samples.fill(0, 25 * rate, 25.2 * rate);
  const clips = split(samples, rate);
  assert.ok(clips.every((c) => c.length <= 28 * rate));
  assert.equal(clips.reduce((n, c) => n + c.length, 0), samples.length);
  assert.ok(Math.abs(clips[0].length - 25.1 * rate) <= 0.15 * rate);
});

test("an old letter is read in the right order", async () => {
  const send = (type = "image/jpeg") => { const f = new FormData(); f.append("photo", new Blob([new Uint8Array(2000)], { type }), "l.jpg"); f.append("language", "te-IN"); return post("/api/letter", f); };
  const { id } = await (await send()).json();
  assert.match(fake.seen[0].body, /name="language"\r\n\r\nte-IN/);
  assert.deepEqual(await (await call(`/api/letter?id=${id}`)).json(), { done: false });
  assert.deepEqual(await (await call(`/api/letter?id=${id}`)).json(), { done: true, text: "ప్రియమైన లక్ష్మి,\nనాన్న" });
  fake.state.letter = "failed";
  assert.equal((await call(`/api/letter?id=${id}`)).status, 502);
  fake.state.letter = undefined;
  const before = fake.seen.length;
  assert.equal((await send("text/html")).status, 400);
  assert.equal((await call("/api/letter?id=../../v2/models")).status, 400);
  assert.equal(fake.seen.length, before, "bad requests never reach Sarvam");
});

test("broken or incomplete scripts are repaired", async () => {
  const ask = async () => (await post("/api/script", { memory: MEMORY, language: "te-IN" })).json();
  fake.state.brokenOnce = true;
  assert.equal((await ask()).lines.length, 5, "a broken answer is asked for again");
  fake.state.shortScene = true;
  const s = await ask();
  fake.state.shortScene = false;
  assert.equal(s.lines.length, 5, "a scene with missing lines is translated instead");
  assert.match(s.lines[1].text, /^te-IN Father!/);
});

test("the narrator cannot tell something that is not in the memory", async () => {
  fake.state.invented = 4;
  const s = await (await post("/api/script", { memory: MEMORY, language: "te-IN" })).json();
  fake.state.invented = undefined;
  assert.equal(s.lines.length, 4);
  assert.equal(s.lines[2].check, true, "a doubtful line by a character stays, marked for the family");
});

test("a line or title that lost its meaning is written again", async () => {
  const ask = async (language = "te-IN") => (await post("/api/script", { memory: MEMORY, language })).json();
  try {
    fake.state.badLine = 3;
    const s = await ask();
    assert.equal(s.lines[3].text, "te-IN Here, look!", "the weak line is replaced");
    assert.equal(s.lines[1].text, "నాన్నా! ఎక్కడున్నారు?", "the good lines stay as they were written");
    assert.equal(s.lines[3].check, false);
    fake.state.badLine = 5;
    assert.equal((await ask()).title, "te-IN Station", "the title is compared too");
    fake.seen.length = 0;
    await ask("en-IN");
    assert.equal(fake.seen.filter((r) => r.path === "/v2/systemone" && !r.body.questions.open_0).length, 1, "English lines need only the check against the memory");
  } finally { fake.state.badLine = undefined; }
});

test("the check against the memory knows who is speaking", async () => {
  await post("/api/script", { memory: MEMORY, language: "te-IN", teller: "Ammamma" });
  const asked = Object.values(fake.seen.filter((r) => r.path === "/v2/systemone" && r.body.questions.line_0 && !r.body.questions.open_0).at(-1).body.questions).map((q) => q.instructions);
  assert.match(asked[0], /spoken by the teller, looking back:/);
  assert.match(asked[3], /spoken by నాన్న:/);
});

test("the script is proofread, and a bad proofreading is ignored", async () => {
  const first = async () => (await (await post("/api/script", { memory: MEMORY, language: "te-IN" })).json()).lines[0].text;
  assert.equal(await first(), "ఆ రాత్రి వర్షం ఆగనే లేదు.");
  fake.state.badProof = true;
  assert.equal(await first(), "ఆ రాత్రి వర్షం ఆగలేదు.");
  fake.state.badProof = false;
});

test("a spoken memory is tidied, and its exact words are kept", async () => {
  const send = () => { const f = new FormData(); f.append("audio", toWav(new Float32Array(16000)), "m.wav"); return post("/api/transcribe", f); };
  const heard = await (await send()).json();
  assert.equal(heard.transcript, "అప్పుడు నాకు తొమ్మిదేళ్ళు.");
  assert.match(heard.spoken, /కాదు కాదు/);
  assert.equal(heard.language, "od-IN", "Odia uses the same code everywhere in Kissa");
  fake.state.noDictate = true;
  try {
    const plain = await (await send()).json();
    assert.match(plain.transcript, /నాన్న/, "Saaras steps in, so the memory is not lost");
    assert.deepEqual(fake.seen.map((r) => r.path), ["/v2/dictate", "/v2/dictate", "/speech-to-text"]);
  } finally { fake.state.noDictate = false; }
});

test("a reply is dubbed only when its sender agreed, and only once", async () => {
  // A second of a stereo tone at 48,000 samples a second, as the Dubbing API returns it.
  const big = Buffer.alloc(44 + 48000 * 4); Buffer.from(await toWav(new Float32Array(0), 48000).arrayBuffer()).copy(big); big.writeUInt16LE(2, 22); big.writeUInt32LE(48000 * 4, 40);
  for (let i = 0; i < 48000; i++) for (const c of [0, 2]) big.writeInt16LE(Math.round(Math.sin(i / 20) * 8000), 44 + i * 4 + c);
  fake.state.dubWav = big;
  const line = { character: "n", text: "hi", emotion: "neutral", sound: "none", audio: "QUJD" };
  const { id, ownerKey } = await (await post("/api/stories", { title: "T", language: "te-IN", characters: [{ id: "n", name: "N", role: "narrator" }], lines: [line] })).json();
  const reply = async (dub) => { const f = new FormData(); f.append("id", id); f.append("from", "Ravi"); f.append("dub", dub); f.append("audio", toWav(new Float32Array(16000)), "r.wav"); return (await post("/api/replies", f)).json(); };
  const [no, yes] = [await reply("no"), await reply("yes")];
  assert.equal((await post("/api/dub", { story: id, id: no.id, to: "te-IN" })).status, 400);
  const ask = { story: id, id: yes.id, to: "od-IN" }, status = async () => (await call(`/api/dub?story=${id}&id=${yes.id}&to=od-IN`)).json();
  assert.equal((await status()).error, "This translation was not started.");
  assert.equal((await post("/api/dub", ask)).status, 200);
  assert.equal((await post("/api/dub", ask)).status, 200);
  const jobs = fake.seen.filter((r) => r.path === "/dubbing/jobs");
  assert.equal(jobs.length, 1, "asking twice does not pay twice");
  assert.deepEqual(jobs[0].body.target_langs, ["or-IN"]);
  assert.deepEqual(await status(), { done: false });
  const out = await status(), wav = Buffer.from(out.audio, "base64");
  assert.deepEqual([wav.readUInt16LE(22), wav.readUInt32LE(24), wav.length], [1, 16000, 44 + 32000], "the sound is made small");
  assert.ok(Math.max(...new Int16Array(wav.buffer.slice(wav.byteOffset + 44, wav.byteOffset + wav.length))) > 7000);
  await post("/api/stories", { id, ownerKey }, "DELETE");
  assert.equal((await status()).error, "This translation was not started.", "deleting the story deletes its dubs");
});

test("a talk with Kissa opens without showing the key", async () => {
  assert.equal((await (await call("/api/health")).json()).interviewer, false);
  assert.equal((await call("/api/interview/orgs/kissa/workspaces/kissa/apps/kissa/url")).status, 503);
  Object.assign(process.env, { VOICE_AGENTS_KEY: "agent-key", VOICE_AGENT: "o1/w1/a1", VOICE_AGENTS_URL: `${fake.url}/` });
  try {
    const res = await call("/api/interview/orgs/kissa/workspaces/kissa/apps/kissa/url?interaction_type=call"), text = await res.text();
    assert.deepEqual(JSON.parse(text), { url: "wss://apps.sarvam.ai/call?signed=1", reference_id: "r1" });
    assert.ok(!text.includes("agent-key"));
    assert.match(fake.seen.at(-1).path, /^\/orgs\/o1\/workspaces\/w1\/apps\/a1\/url\?/);
  } finally { for (const name of ["VOICE_AGENTS_KEY", "VOICE_AGENT", "VOICE_AGENTS_URL"]) delete process.env[name]; }
});

test("short answers keep their question, so the memory makes sense", async () => {
  const { toMemory } = await import("../public/memory.js");
  assert.equal(toMemory([
    { role: "bot", text: "Hello! Tell me one memory." },
    { role: "user", text: "My father worked at the railway station." },
    { role: "bot", text: "How lovely. When was it?" },
    { role: "user", text: "1962" },
    { role: "user", text: "In the monsoon." },
  ]), "My father worked at the railway station. (When was it?) 1962 In the monsoon.");
  assert.equal(toMemory([{ role: "user", text: "I was." }, { role: "bot", text: "I see." }, { role: "user", text: "I was ten." }, { role: "user", text: "I was ten. We lived near the sea." }]), "I was ten. We lived near the sea.");
});

test("the stage shows only places the memory names", async () => {
  const { tidy } = await import("../lib/script.js");
  const line = (more) => ({ who: "N", speaker: "narrator", words: "Hello.", emotion: "neutral", sound: "none", ...more });
  const { lines } = tidy({ title: "T", setting: "S", teller: "unknown", lines: [line({ place: "station", time: "night", weather: "rain" }), line({ place: "other", time: "unknown", weather: "unknown" }), line({ place: "<b>moon</b>" })] });
  assert.deepEqual(lines.map((l) => [l.place, l.time, l.weather]), [["station", "night", "rain"], ["", "day", "clear"], ["", "day", "clear"]]);
});

test("the page has every one of its words in every language", async () => {
  const { allWords, good } = await import("../scripts/make-words.mjs");
  const { LANGUAGES } = await import("../lib/languages.js");
  const { readFileSync } = await import("node:fs");
  const all = allWords();
  assert.ok(all.length > 100 && all.includes("Start talking") && all.includes("Stop and send ({seconds}s)"));
  for (const language of Object.keys(LANGUAGES).filter((l) => l !== "en-IN")) {
    const words = JSON.parse(readFileSync(new URL(`../public/i18n/${language}.json`, import.meta.url), "utf8"));
    assert.deepEqual(all.filter((e) => !good(e, words[e], language)), [], language);
  }
});

test("listeners' answers are counted, without anything about them", async () => {
  const feelings = ["neutral", "happy", "sad", "angry", "fear", "confused", "whisper", "shout"];
  assert.equal((await (await call("/api/lab")).json()).listeners, 0);
  assert.equal((await post("/api/lab", { language: "te-IN", speaks: true, guesses: feelings })).status, 200);
  assert.equal((await post("/api/lab", { language: "te-IN", speaks: false, guesses: feelings.with(2, "neutral") })).status, 200);
  const got = await (await call("/api/lab")).json();
  assert.deepEqual([got.listeners, got.speakers, got.languages["te-IN"][1][1], got.languages["te-IN"][2][2], got.languages["te-IN"][2][0]], [2, 1, 2, 1, 1]);
  for (const bad of [{ language: "xx", guesses: feelings }, { language: "te-IN", guesses: ["happy"] }, { language: "te-IN", guesses: feelings.with(0, "bored") }]) assert.equal((await post("/api/lab", bad)).status, 400);
  assert.equal(fake.seen.length, 0);
});

test("a long whisper is acted sentence by sentence, so it does not wear off", async () => {
  const line = { text: "Come and sit here with me. This house was full of people. I remember it all.", emotion: "whisper", sound: "sigh" };
  const { audio } = await (await post("/api/speak", { line, voice: "simran_hi_conversation", language: "en-IN" })).json();
  assert.deepEqual(fake.seen.map((s) => s.body.text).sort(), ["<whisper>I remember it all.", "<whisper>This house was full of people.", "<whisper>[SIGH] Come and sit here with me."].sort());
  assert.equal(Buffer.from(audio, "base64").toString(), "fake-mp3".repeat(3));
  fake.seen.length = 0;
  await post("/api/speak", { line: { ...line, emotion: "sad", sound: "none" }, voice: "simran_hi_conversation", language: "en-IN" });
  assert.equal(fake.seen.length, 1);
});

test("what the Voice Lab page claims is true of its measurements", async () => {
  const { readFileSync } = await import("node:fs");
  const all = Object.values(JSON.parse(readFileSync(new URL("../public/lab-clips/results.json", import.meta.url), "utf8")).languages), mean = (f) => all.reduce((n, l) => n + f(l), 0) / all.length;
  assert.equal(all.length, 11);
  for (const l of all) {
    assert.ok(["whisper", "shout", "angry"].every((f) => l.feelings[f].least > 1) && l.feelings.sad.least <= 1);
    assert.ok(l.longWhisper.voicedEnd > l.longWhisper.voicedStart && l.longFixed.voicedEnd < l.longWhisper.voicedEnd);
    assert.ok(Object.values(l.feelings).every((f) => f.words >= 0.94 && f.words2 >= 0.94));
  }
  const steps = (f) => mean((l) => 12 * Math.log2(l.feelings[f].pitch / l.feelings.neutral.pitch));
  assert.ok(Math.round(steps("shout")) === 11 && Math.abs(steps("sad")) < 0.5);
  assert.ok(Math.abs(mean((l) => l.feelings.sad.seconds / l.feelings.neutral.seconds) - 1.25) < 0.05);
  assert.ok(Math.abs(mean((l) => l.longWhisper.voicedEnd) - mean((l) => l.longPlain.voicedEnd)) < 0.03);
});

test("a storybook tells every line once, or is not shown", async () => {
  const line = (text, place) => ({ character: "n", text, plain: text, place });
  const story = { title: "T", teller: "Ammamma", language: "te-IN", characters: [{ id: "n", name: "Ammamma" }], lines: [line("One", "station"), line("Two <script>", "<i>moon</i>")] };
  assert.equal((await post("/api/book", { story, second: "en-IN" })).status, 503);
  Object.assign(process.env, { BOOK_AGENT: "agent", AGENTS_BASE_URL: fake.url });
  try {
    const { session, turn } = await (await post("/api/book", { story, second: "en-IN" })).json();
    const sent = fake.seen.find((r) => r.path === "/v1/responses").body.message.parts[0].text;
    assert.match(sent, /1\. \[station\] Ammamma: One \(One\)\n2\. Ammamma: Two \(Two\)/);
    const status = async () => call(`/api/book?session=${session}&turn=${turn}&lines=2`);
    assert.deepEqual(await (await status()).json(), { done: false });
    const { book } = await (await status()).json();
    assert.deepEqual(book.pages.map((p) => [p.first, p.last, p.words]), [[1, 1, "a"], [2, 2, "c"]]);
    fake.state.badBook = true;
    assert.equal((await status()).status, 502, "a book with a missing line is refused");
    assert.equal((await call("/api/book?session=../x&turn=y&lines=2")).status, 400);
  } finally { delete process.env.BOOK_AGENT; delete process.env.AGENTS_BASE_URL; fake.state.badBook = false; }
});

test("relatives act in the play, in their own voices", async () => {
  const HEARD = "నాన్న రైల్వే స్టేషన్ లో పని చేసేవారు"; // What the stand-in always hears.
  const story = { title: "T", language: "te-IN", characters: [{ id: "n", name: "N", role: "narrator" }], lines: [HEARD.replace("లో ", "లో, ") + "!", "పూర్తిగా వేరే మాటలు ఇవి కదా"].map((text) => ({ character: "n", text, emotion: "sad", sound: "none", audio: "QUJD" })) };
  const { id, ownerKey } = await (await post("/api/stories", story)).json();
  const act = (fields) => { const f = new FormData(); for (const [k, v] of Object.entries({ by: "Ravi", audio: toWav(new Float32Array(16000)), ...fields })) f.append(k, v); return post("/api/parts", f); };
  const good = await (await act({ id, line: 0 })).json();
  assert.equal(good.kept, true); assert.equal(good.match, 1, "punctuation and spaces do not count");
  const other = await (await act({ id, line: 1 })).json();
  assert.deepEqual([other.kept, other.heard], [false, HEARD], "other words are pointed out, not kept");
  const asked = fake.seen.length, sure = await (await act({ id, line: 1, by: "Priya", sure: "yes" })).json();
  assert.equal(sure.kept, true); assert.equal(fake.seen.length, asked, "words are not checked twice");
  assert.equal((await act({ id, line: 2 })).status, 400);
  assert.equal((await act({ id: "A".repeat(22), line: 0 })).status, 404);

  const read = async () => (await (await call(`/api/stories?id=${id}`)).json()).parts;
  assert.deepEqual((await read()).map((p) => [p.line, p.by, p.key]), [[0, "Ravi", undefined], [1, "Priya", undefined]]);
  const sound = () => call(`/api/parts?story=${id}&id=${good.part.id}`);
  assert.ok((await (await sound()).json()).audio.startsWith("UklGR"));
  assert.equal((await post("/api/parts", { story: id, id: good.part.id, key: sure.part.key }, "DELETE")).status, 403, "only the actor removes a line");
  assert.equal((await post("/api/parts", { story: id, id: sure.part.id, key: sure.part.key }, "DELETE")).status, 200);
  assert.equal((await read()).length, 1);
  await post("/api/stories", { id, ownerKey }, "DELETE");
  assert.equal((await sound()).status, 404, "deleting the story deletes the voices");
});

test("acting in the example story keeps nothing", async () => {
  const f = new FormData(); for (const [k, v] of [["text", "నాన్న రైల్వే స్టేషన్ లో పని చేసేవారు"], ["language", "te-IN"], ["line", "0"], ["audio", toWav(new Float32Array(16000))]]) f.append(k, v);
  const out = await (await post("/api/parts", f)).json();
  assert.deepEqual([out.kept, out.part], [true, undefined]);
});

test("a recording loses its silence and gets a steady loudness", async () => {
  const { tidyVoice } = await import("../public/cast.js");
  const quiet = Float32Array.from({ length: 48000 }, (_, i) => (i > 16000 && i < 32000 ? 0.03 * Math.sin(i / 8) : 0));
  const out = tidyVoice(quiet);
  assert.ok(out.length > 16000 && out.length < 23000, `${out.length} samples`);
  assert.ok(Math.abs(Math.max(...out) - 0.155) < 0.03, `peak ${Math.max(...out)}`);
  assert.equal(tidyVoice(new Float32Array(16000)), null);
});

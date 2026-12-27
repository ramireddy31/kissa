// The Vercel version, with a stand-in for its Redis database.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, before, test } from "node:test";
import { startFake } from "./fake-sarvam.mjs";

const data = new Map(), sets = new Map();
const COMMANDS = {
  GET: (k) => data.get(k) ?? null, SET: (k, v) => { data.set(k, v); return "OK"; }, DEL: (k) => Number(data.delete(k)), EXPIRE: () => 1,
  SADD: (k, v) => { sets.set(k, (sets.get(k) ?? new Set()).add(v)); return 1; }, SREM: (k, v) => Number(sets.get(k)?.delete(v) ?? 0), SMEMBERS: (k) => [...(sets.get(k) ?? [])],
};
const listen = (handler) => new Promise((ok) => { const s = createServer(handler).listen(0, () => ok(s)); });
const at = (s) => `http://localhost:${s.address().port}`;
let fake, database, site;
const call = (path, options = {}) => fetch(at(site) + path, { ...options, headers: { "x-real-ip": "1.2.3.4", "x-forwarded-for": "9.9.9.9", ...options.headers } });
const post = (path, body, method = "POST") => call(path, { method, body: JSON.stringify(body) });

before(async () => {
  fake = await startFake();
  database = await listen(async (req, res) => {
    let raw = ""; for await (const p of req) raw += p;
    if (req.headers.authorization !== "Bearer db-token" || req.url !== "/multi-exec") return res.writeHead(401).end('{"error":"no"}');
    res.end(JSON.stringify(JSON.parse(raw).map(([name, ...args]) => ({ result: COMMANDS[name](...args) }))));
  });
  Object.assign(process.env, { KISSA_SKIP_DOTENV: "1", SARVAM_API_KEY: "test-key", SARVAM_BASE_URL: fake.url, KV_REST_API_URL: at(database), KV_REST_API_TOKEN: "db-token", TTS_MODEL: "secret-model", TTS_EXPRESSIVE: "1", DAILY_CREDITS: "80", VISITOR_CREDITS: "1" });
  site = await listen((await import("../vercel/api.mjs")).default);
});
after(() => { for (const s of [site, database]) { s.close(); s.closeAllConnections(); } fake.close(); });

const audio = "A".repeat(1_000_000);
const story = { language: "te-IN", title: "స్టేషన్", characters: [{ id: "a", name: "Amma", role: "woman", voice: "v" }], lines: Array.from({ length: 4 }, () => ({ character: "a", text: "నాన్నా!", audio })) };

test("a long story is saved, opened by the family, and deleted with nothing left behind", async () => {
  const saved = await (await post("/api/stories", story)).json();
  assert.ok(saved.id && saved.ownerKey);
  const opened = await (await call(`/api/stories?id=${saved.id}`)).json();
  assert.equal(opened.title, "స్టేషన్"); assert.equal(opened.lines[3].audio.length, 1_000_000); assert.equal(opened.ownerKey, undefined);
  assert.equal((await post("/api/stories", { id: saved.id, ownerKey: "wrong" }, "DELETE")).status, 403);
  assert.equal((await post("/api/stories", saved, "DELETE")).status, 200);
  assert.equal((await call(`/api/stories?id=${saved.id}`)).status, 404);
  assert.ok(![...data.keys()].some((k) => k.includes(saved.id)) && ![...sets.values()].some((s) => [...s].some((k) => k.includes(saved.id))));
});

test("listeners are counted, and the visitor's real address keeps the daily limit", async () => {
  const guesses = ["neutral", "happy", "sad", "angry", "fear", "confused", "whisper", "shout"];
  await post("/api/lab", { language: "hi-IN", speaks: true, guesses });
  assert.equal((await (await call("/api/lab")).json()).listeners, 1);
  const line = { text: "ఆ రాత్రి వర్షం ఆగలేదు.".repeat(18), emotion: "sad", sound: "none" }, say = () => post("/api/speak", { line, voice: "simran_hi_conversation", language: "te-IN" });
  const answers = []; for (let i = 0; i < 16; i++) answers.push((await say()).status);
  assert.equal(answers[0], 200); assert.equal(answers.at(-1), 429);
  assert.ok(![...data.keys()].some((k) => k.includes("1.2.3.4")));
});

test("too large a story is refused, and a database problem shows no private text", async () => {
  assert.equal((await post("/api/stories", { ...story, lines: [...story.lines, ...story.lines] })).status, 413);
  process.env.KV_REST_API_TOKEN = "wrong";
  const res = await call("/api/lab"); assert.equal(res.status, 500); assert.match((await res.json()).error, /Something went wrong/);
  process.env.KV_REST_API_TOKEN = "db-token";
});

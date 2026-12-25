// Runs the live site's API against Netlify's own local copy of Blobs. Needs "npm install".
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, beforeEach, mock, test } from "node:test";
import { toWav } from "../public/audio.js";
import { startFake } from "./fake-sarvam.mjs";

const installed = await import("@netlify/blobs/server").catch(() => null);
const MEMORY = "My father worked at the railway station. One night it rained and he came home late.";
const LINE = { line: { text: "x".repeat(400), emotion: "neutral", sound: "none" }, voice: "simran_hi_conversation", language: "en-IN" }; // Counts as 0.8 credits.
const STORY = { title: "T", language: "te-IN", characters: [{ id: "n", name: "N", role: "narrator" }], lines: [{ character: "n", text: "hi", emotion: "neutral", sound: "none", audio: "QUJD" }] };
const dir = mkdtempSync(path.join(tmpdir(), "kissa-live-"));
let fake, blobs, api, store, visitor = 0;

const call = (url, { method = "GET", body, ip = `10.0.0.${visitor}`, headers } = {}) =>
  api(new Request(`https://kissa.example/api/${url}`, { method, headers, body: body && !(body instanceof FormData) ? JSON.stringify(body) : body }), { ip });
const post = (url, body, more) => call(url, { method: "POST", body, ...more });
const usage = async () => (await store.list({ prefix: "usage/" })).blobs.map((b) => b.key);

if (!installed) test("the live site", { skip: "run npm install first" }, () => {});
else {
  before(async () => {
    fake = await startFake();
    blobs = new installed.BlobsServer({ directory: dir, token: "t" });
    const { port } = await blobs.start();
    const { getStore, setEnvironmentContext } = await import("@netlify/blobs");
    setEnvironmentContext({ siteID: "kissa", token: "t", edgeURL: `http://localhost:${port}`, uncachedEdgeURL: `http://localhost:${port}` });
    Object.assign(process.env, { KISSA_SKIP_DOTENV: "1", SARVAM_API_KEY: "test-key", SARVAM_BASE_URL: fake.url, TTS_MODEL: "bulbul:v4-flash", TTS_EXPRESSIVE: "0" });
    api = (await import("../netlify/functions/api.mjs")).default;
    store = getStore({ name: "kissa", consistency: "strong" });
  });
  beforeEach(async () => { visitor++; fake.seen.length = 0; for (const key of await usage()) await store.delete(key); Object.assign(process.env, { DAILY_CREDITS: "80", VISITOR_CREDITS: "25" }); });
  after(async () => { fake.close(); await blobs.stop(); rmSync(dir, { recursive: true, force: true }); });

  test("a shared story, its replies and its removal all reach the saved copy", async () => {
    const { id, ownerKey } = await (await post("stories", STORY)).json();
    const reply = (from) => { const f = new FormData(); f.append("id", id); f.append("from", from); f.append("audio", toWav(new Float32Array(16000)), "r.wav"); return post("replies", f); };
    const sent = await Promise.all(["Ravi", "Sita", "Anu", "Kiran"].map(reply));
    assert.deepEqual(sent.map((r) => r.status), [200, 200, 200, 200]);
    const story = await (await call(`stories?id=${id}`)).json();
    assert.deepEqual(story.replies.map((r) => r.from).sort(), ["Anu", "Kiran", "Ravi", "Sita"], "replies sent together are all kept");
    assert.ok(!JSON.stringify(story).includes(ownerKey) && !("audio" in story.replies[0]));
    const sound = await (await call(`replies?story=${id}&id=${story.replies[0].id}`)).json();
    assert.equal(Buffer.from(sound.audio, "base64").subarray(0, 4).toString(), "RIFF");
    assert.equal((await call("stories", { method: "DELETE", body: { id, ownerKey: "wrong" } })).status, 403);
    assert.equal((await call("stories", { method: "DELETE", body: { id, ownerKey } })).status, 200);
    assert.equal((await call(`stories?id=${id}`)).status, 404);
    assert.equal((await store.list()).blobs.filter((b) => b.key.includes(id)).length, 0, "nothing is left behind");
    assert.equal((await reply("Late")).status, 404);
  });

  test("one visitor cannot use up the day, and changing the address header does not help", async () => {
    process.env.VISITOR_CREDITS = "1";
    const write = (ip, headers) => post("script", { memory: MEMORY, language: "te-IN" }, { ip, headers });
    assert.equal((await write("1.1.1.1")).status, 200);
    assert.equal((await write("1.1.1.1")).status, 200);
    fake.seen.length = 0;
    const refused = await write("1.1.1.1", { "x-forwarded-for": "9.9.9.9" });
    assert.equal(refused.status, 429);
    assert.match((await refused.json()).error, /many stories today/);
    assert.equal(fake.seen.length, 0, "no credits are spent");
    assert.equal((await post("speak", LINE, { ip: "1.1.1.1" })).status, 200, "a story that was started can be finished");
    assert.equal((await write("2.2.2.2")).status, 200, "other visitors are not affected");
    assert.equal((await write("2401:4900:1c:1::5")).status, 200);
    assert.equal((await write("2401:4900:1c:1::6")).status, 200);
    assert.equal((await write("2401:4900:1c:1::7")).status, 429, "one home counts as one visitor");
    assert.ok(!(await usage()).join().includes("1.1.1.1"), "addresses are not kept");
  });

  test("requests sent together cannot pass the day's limit", async () => {
    Object.assign(process.env, { DAILY_CREDITS: "1", VISITOR_CREDITS: "1000" });
    const all = await Promise.all(Array.from({ length: 18 }, (_, i) => post("speak", LINE, { ip: `3.3.3.${i}` })));
    const spent = fake.seen.filter((r) => r.path === "/text-to-speech").length;
    assert.equal(all.filter((r) => r.status === 200).length, spent);
    assert.ok(spent * 0.8 <= 11, `${spent} lines were spoken`);
    assert.equal((await usage()).length, spent, "refused requests are not counted");
    let more = 0;
    while (more < 20 && (await post("speak", LINE, { ip: `4.4.4.${more}` })).status === 200) more++;
    assert.equal(spent + more, 13, "one at a time, the whole limit can be used and no more");
    const next = await post("script", { memory: MEMORY, language: "te-IN" }, { ip: "5.5.5.5" });
    assert.match((await next.json()).error, /all it can for today/);
  });

  test("the count starts again at midnight in India", async () => {
    process.env.VISITOR_CREDITS = "0.5";
    const write = () => post("script", { memory: MEMORY, language: "te-IN" });
    mock.timers.enable({ apis: ["Date"], now: Date.parse("2026-12-26T18:29:00Z") }); // 11:59 PM
    try {
      assert.deepEqual([(await write()).status, (await write()).status], [200, 429]);
      mock.timers.setTime(Date.parse("2026-12-26T18:31:00Z")); // 12:01 AM
      assert.equal((await write()).status, 200);
    } finally { mock.timers.reset(); }
  });

  test("costly requests are refused before any credits are spent", async () => {
    const story = { ...STORY, plain: { title: "x".repeat(50_000) } };
    assert.equal((await post("translate", { story, to: "hi-IN" })).status, 400);
    assert.equal((await post("stories", { ...STORY, lines: Array(5).fill({ ...STORY.lines[0], audio: "A".repeat(1_200_000) }) })).status, 400);
    assert.equal((await call("nothing")).status, 404);
    assert.equal((await call("constructor")).status, 404);
    assert.equal(fake.seen.length, 0);
    assert.equal((await usage()).length, 0);
  });
}

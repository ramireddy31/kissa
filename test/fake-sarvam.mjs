// A stand-in for the Sarvam API, so tests need no key and cost nothing.
import { createServer } from "node:http";

export async function startFake() {
  const seen = [];
  const state = { failExpressive: false, busyOnce: false };
  const server = createServer(async (req, res) => {
    const parts = [];
    for await (const p of req) parts.push(p);
    const raw = Buffer.concat(parts);
    const body = req.headers["content-type"]?.includes("json") ? JSON.parse(raw) : raw.toString("latin1");
    seen.push({ path: req.url, body, key: req.headers["api-subscription-key"] });
    const send = (status, data) => res.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(data));
    if (state.busyOnce) { state.busyOnce = false; return send(429, { error: "busy" }); }
    if (req.url === "/speech-to-text") return send(200, { transcript: "నాన్న రైల్వే స్టేషన్ లో పని చేసేవారు", language_code: "te-IN" });
    if (req.url === "/doc-ai/v1/job/parse") { state.polls = 0; return send(201, { job_id: "job-12345678", status: "pending", run_id: "r" }); }
    if (req.url === "/doc-ai/v1/job/job-12345678/status") return send(200, { job_id: "job-12345678", status: state.letter ?? (state.polls++ ? "completed" : "running") });
    if (req.url === "/doc-ai/v1/job/job-12345678/results") return send(200, { documents: [{ pages: [{ blocks: [{ text: "నాన్న", reading_order: 2 }, { text: "<b>ప్రియమైన</b> లక్ష్మి,", reading_order: 1 }] }] }] });
    if (req.url === "/translate") return send(200, { translated_text: `[${body.target_language_code}] ${body.input}`.replace(/[[\]]/g, "") });
    if (req.url === "/v2/systemone") {
      return send(200, { answers: Object.fromEntries(Object.keys(body.questions).map((k, i) => [k, { type: "noul", noul: i === 2 ? 0.1 : 0.9 }])) });
    }
    if (req.url === "/v2/chat/completions") {
      return send(200, { choices: [{ message: { content: JSON.stringify({
        title: "స్టేషన్", setting: "వర్షం కురిసే రాత్రి",
        characters: [{ id: "narrator", name: "కథకుడు", role: "narrator" }, { id: "g", name: "లక్ష్మి", role: "girl" }, { id: "m", name: "అమ్మ", role: "woman" }, { id: "f", name: "నాన్న", role: "man" }, { id: "x", name: "ఎవరూ", role: "boy" }],
        lines: [
          { character: "narrator", text: "ఆ రాత్రి వర్షం ఆగలేదు.", emotion: "neutral", sound: "none" },
          { character: "g", text: "నాన్నా! <b>ఎక్కడున్నారు?</b> [YAWN]", emotion: "shout", sound: "cry" },
          { character: "m", text: "లోపలే ఉండు...", emotion: "fear", sound: "sigh" },
          { character: "f", text: "ఇదిగో, చూడు!", emotion: "happy", sound: "laugh" },
          { character: "ghost", text: "దాని పేరు స్టేషన్.", emotion: "neutral", sound: "none" },
        ] }) } }] });
    }
    if (req.url === "/text-to-speech") {
      if (state.failExpressive && body.model !== "bulbul:v4-flash") return send(422, { error: "not enabled" });
      return send(200, { audios: [state.audio ?? Buffer.from("fake-mp3").toString("base64")] });
    }
    send(404, {});
  });
  await new Promise((r) => server.listen(0, r));
  return { url: `http://localhost:${server.address().port}`, seen, state, close: () => server.close() };
}

// A stand-in for the Sarvam API, so tests need no key and cost nothing.
import { createServer } from "node:http";

export async function startFake() {
  const seen = [];
  const state = { failExpressive: false, busyOnce: false, brokenOnce: false, shortScene: false };
  const server = createServer(async (req, res) => {
    const parts = [];
    for await (const p of req) parts.push(p);
    const raw = Buffer.concat(parts);
    const body = req.headers["content-type"]?.includes("json") ? JSON.parse(raw) : raw.toString("latin1");
    seen.push({ path: req.url, body, key: req.headers["api-subscription-key"] });
    const send = (status, data) => res.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(data));
    if (state.busyOnce) { state.busyOnce = false; return send(429, { error: "busy" }); }
    if (req.url === "/speech-to-text") return send(200, { transcript: "నాన్న రైల్వే స్టేషన్ లో పని చేసేవారు", language_code: "te-IN" });
    if (req.url === "/dubbing/jobs") return send(200, { data: { job_id: "dub-1", upload_url: `http://${req.headers.host}/upload` } });
    if (req.url === "/upload") return send(201, {});
    if (req.url === "/dubbing/jobs/dub-1/start") { state.dubPolls = 0; return send(200, { status: "success" }); }
    if (req.url === "/dubbing/jobs/dub-1/export-status") return send(200, { data: { exports: state.dubPolls++ ? [{ status: "completed", export_type: "audio", download_url: `http://${req.headers.host}/dubbed.wav` }] : [] } });
    if (req.url === "/dubbing/jobs/dub-1/live-status") return send(200, { data: { status: state.dubFails ? "failed" : "in_progress" } });
    if (req.url === "/dubbed.wav") return res.writeHead(200).end(state.dubWav);
    if (req.url.startsWith("/orgs/")) return req.headers["x-api-key"] === "agent-key" ? send(200, { url: "wss://apps.sarvam.ai/call?signed=1", reference_id: "r1" }) : send(401, {});
    if (req.url === "/v1/conversations") return send(200, { id: "01MASPMWVB1N7NE99HXHH7TNJ3" });
    if (req.url === "/v1/responses") { state.bookPolls = 0; return send(202, { responseId: "01MASPMX614JMP3WSMY18G4KSV" }); }
    if (req.url.endsWith("/status") && req.url.startsWith("/v1/conversations/")) return send(200, { status: state.bookPolls++ ? "completed" : "in_progress" });
    if (req.url.startsWith("/v1/conversations/")) return send(200, { structuredOutput: { dedication: "D", dedication_second: "D2", pages: state.badBook ? [{ first: 1, last: 1, words: "a", second: "b" }] : [{ first: 1, last: 1, words: "<b>a</b>", second: "b" }, { first: 2, last: 2, words: "c", second: "d" }], treasure: [{ word: "w", say: "s", meaning: "m" }], questions: [{ words: "q", second: "r" }] } });
    if (req.url === "/v2/dictate") return state.noDictate ? send(500, { error: "down" }) : send(200, { text: "అప్పుడు నాకు తొమ్మిదేళ్ళు.", transcript: "అప్పుడు నాకు ఎనిమిది కాదు కాదు తొమ్మిదేళ్ళు.", language_code: "or-IN", degraded: null });
    if (req.url === "/doc-ai/v1/job/parse") { state.polls = 0; return send(201, { job_id: "job-12345678", status: "pending", run_id: "r" }); }
    if (req.url === "/doc-ai/v1/job/job-12345678/status") return send(200, { job_id: "job-12345678", status: state.letter ?? (state.polls++ ? "completed" : "running") });
    if (req.url === "/doc-ai/v1/job/job-12345678/results") return send(200, { documents: [{ pages: [{ blocks: [{ text: "నాన్న", reading_order: 2 }, { text: "<b>ప్రియమైన</b> లక్ష్మి,", reading_order: 1 }] }] }] });
    if (req.url === "/translate") return send(200, { translated_text: `[${body.target_language_code}] ${body.input}`.replace(/[[\]]/g, "") });
    if (req.url === "/v2/systemone") {
      return send(200, { answers: Object.fromEntries(Object.keys(body.questions).map((k, i) => [k, { type: "noul", noul: k.startsWith("open_") ? (k === "open_1" ? 0.1 : 0.9) : k.startsWith("written_") ? (k === `written_${state.badLine}` ? 0.1 : 0.9) : k.startsWith("translated_") ? 0.8 : state.invented === i ? 0.05 : i === 2 ? 0.1 : 0.9 }])) });
    }
    if (req.url === "/v2/chat/completions") {
      const answer = (o) => send(200, { choices: [{ finish_reason: "stop", message: { content: typeof o === "string" ? o : JSON.stringify(o) } }] });
      if (body.response_format?.json_schema.name === "questions") return answer({ questions: [{ english: "What was the last train called?", words: "ఆఖరి రైలు పేరు <b>ఏమిటి?</b>" }, { english: "Who waited with you?", words: "Who waited?" }, { english: "Did it rain?", words: "వర్షం పడిందా?" }] });
      if (state.brokenOnce) { state.brokenOnce = false; return answer('{"title": "Sta'); }
      if (body.response_format.json_schema.name === "scene_plan") {
        return answer({ teller: "elder_woman", title: "Station", setting: "A rainy night", lines: [
          { who: "Ammamma", speaker: "narrator", words: "The rain did not stop that night.", emotion: "neutral", sound: "laugh" },
          { who: "Lakshmi", speaker: "girl", words: "Father! Where are you?", emotion: "shout", sound: "cry" },
          { who: "Mother", speaker: "woman", words: "Stay inside...", emotion: "fear", sound: "sigh" },
          { who: "Father", speaker: "man", words: "Here, look!", emotion: "happy", sound: "laugh" },
          { who: "Ghost", speaker: "ghost", words: "We called him Station.", emotion: "neutral", sound: "none" },
        ] });
      }
      if (body.response_format.json_schema.name === "proof") {
        if (state.badProof) return answer({ lines: [{ number: 1, words: "Only one line" }] });
        const lines = body.messages[1].content.split("\n").filter((l) => /^\d+\. /.test(l));
        return answer({ lines: lines.map((l, i) => ({ number: i + 1, words: l.replace(/^\d+\. /, "").replace("ఆగలేదు", "ఆగనే లేదు") })) });
      }
      return answer({ title: "స్టేషన్", setting: "వర్షం కురిసే రాత్రి", lines: [
        { name: "కథకుడు", words: "ఆ రాత్రి వర్షం ఆగలేదు." },
        { name: "లక్ష్మి", words: "నాన్నా! <b>ఎక్కడున్నారు?</b> [YAWN]" },
        { name: "అమ్మ", words: "లోపలే ఉండు..." },
        { name: "నాన్న", words: "ఇదిగో, చూడు!" },
        { name: "కథకుడు", words: "దాని పేరు స్టేషన్." },
      ].slice(0, state.shortScene ? 4 : 5).map((l, i) => ({ number: i + 1, ...l })) });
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

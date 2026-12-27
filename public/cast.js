// The family acts in the play: choose a puppet, hear how Kissa acts a line, then say it in your own voice.
import { startRecording, toSamples, toWav } from "./audio.js";
import { drawPuppet } from "./puppets.js";
import { put, t } from "./i18n.js";

const RATE = 16000;
const $ = (id) => document.getElementById(id);
const make = (tag, className, text = "") => { const el = document.createElement(tag); el.className = className; el.textContent = text; return el; };
const nameOf = (c) => (c.role === "narrator" ? c.name || t("Narrator") : c.name);
export const partFor = (story, line) => story.parts?.findLast((p) => p.line === line); // The newest recording is the one on stage.
export const actors = (story) => [...new Set(story.lines.map((_, i) => partFor(story, i)?.by).filter(Boolean))];

// Leaves out the silence around the words, and makes quiet phones as loud as the other voices.
export function tidyVoice(samples) {
  const size = RATE / 50, loud = [];
  for (let at = 0; at + size <= samples.length; at += size) { let sum = 0; for (let i = at; i < at + size; i++) sum += samples[i] ** 2; loud.push(Math.sqrt(sum / size)); }
  const top = loud.reduce((a, b) => Math.max(a, b), 0), spoken = (v) => v > Math.max(0.006, top * 0.08);
  if (top < 0.008) return null;
  const first = loud.findIndex(spoken), last = loud.findLastIndex(spoken), heard = loud.filter(spoken);
  const cut = samples.slice(Math.max(0, (first - 7) * size), Math.min(samples.length, (last + 11) * size));
  const level = Math.sqrt(heard.reduce((n, v) => n + v * v, 0) / heard.length), peak = cut.reduce((a, b) => Math.max(a, Math.abs(b)), 0);
  const gain = Math.min(0.11 / level, 0.95 / peak, 12);
  return cut.map((v, i) => v * gain * Math.min(1, i / 160, (cut.length - i) / 480)); // Soft edges, so nothing clicks.
}
const toBase64 = (blob) => new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result.split(",")[1]); r.readAsDataURL(blob); });

// The recordings of a shared story are opened when they are first needed.
export const openParts = (story, api) => Promise.all(story.lines.map(async (_, i) => {
  const part = partFor(story, i);
  if (part && !part.audio) part.audio = (await api(`parts?story=${story.id}&id=${part.id}`, null, "GET").catch(() => ({}))).audio;
}));
const mine = () => JSON.parse(localStorage.getItem("kissa-parts") || "{}");
export async function sendPart(story, part, api) {
  const form = new FormData();
  form.append("id", story.id); form.append("line", part.line); form.append("by", part.by); form.append("sure", "yes"); form.append("audio", part.blob, "line.wav");
  const saved = (await api("parts", form)).part;
  part.id = saved.id; localStorage.setItem("kissa-parts", JSON.stringify({ ...mine(), [saved.id]: saved.key }));
}

let stopNow = null; // Only one line is recorded at a time.
export function showCast(story, { api, hush, changed }) {
  stopNow?.(); const coach = new Audio(); let chosen = null;
  story.parts ??= [];
  const cast = () => story.characters.filter((c) => story.lines.some((l) => l.character === c.id));
  const pick = (id) => { stopNow?.(); coach.pause(); chosen = id; puppets(); $("partLines").replaceChildren(...story.lines.flatMap((l, i) => (l.character === id ? [row(l, i)] : []))); };

  function puppets() {
    $("castPuppets").replaceChildren(...cast().map((c) => {
      const b = make("button", "part"), art = make("span", "art"); art.innerHTML = drawPuppet(c.role); // Only our own drawing.
      const who = [...new Set(story.lines.flatMap((l, i) => (l.character === c.id ? [partFor(story, i)?.by] : [])).filter(Boolean))];
      b.append(art, make("b", "", nameOf(c)), make("small", "", who.join(", ")));
      b.setAttribute("aria-pressed", String(c.id === chosen)); b.onclick = () => { pick(c.id); $("partLines").scrollIntoView({ behavior: "smooth", block: "nearest" }); };
      return b;
    }));
    $("playOurs").hidden = !story.parts.length;
  }

  function row(line, index) {
    const li = document.createElement("li"), words = make("p", "say", line.text); words.lang = story.language;
    const mood = make("small", "mood"); put(mood, line.emotion || "neutral");
    const hear = make("button", ""), record = make("button", "main"), own = make("button", ""), out = make("button", "quiet"), keep = make("button", ""), state = make("p", "state"); state.setAttribute("role", "status");
    const buttons = make("div", "row"); buttons.append(hear, record, keep, own, out);
    li.append(mood, words); if (story.language !== "en-IN" && line.plain) li.append(make("p", "fine", line.plain)); li.append(buttons, state);
    const play = (type, audio) => { hush(); stopNow?.(); coach.src = `data:audio/${type};base64,${audio}`; coach.play().catch(() => {}); };
    const refresh = () => {
      const part = partFor(story, index); li.classList.toggle("done", Boolean(part));
      put(record, part ? "Say it again" : "Say it"); own.hidden = !part; keep.hidden = true;
      if (part) put(own, part.by ? "Hear {name}'s voice" : "Hear your voice", { name: part.by });
      out.hidden = !part || Boolean(part.id && !mine()[part.id]);
    };
    put(hear, "Hear Kissa act it"); hear.onclick = () => play("mpeg", line.audio);
    own.onclick = async () => { const part = partFor(story, index); await openParts(story, api); if (part?.audio) play("wav", part.audio); };
    put(out, "Take it out"); out.onclick = async () => {
      const part = partFor(story, index); out.disabled = true;
      try { if (part.id) await api("parts", { story: story.id, id: part.id, key: mine()[part.id] }, "DELETE"); story.parts.splice(story.parts.indexOf(part), 1); put(state); refresh(); puppets(); changed(); } catch (e) { put(state, e.message); } finally { out.disabled = false; }
    };
    async function send(blob, sure) {
      const by = $("actorName").value.trim(), form = new FormData();
      if (story.id) form.append("id", story.id); else { form.append("text", line.text); form.append("language", story.language); }
      form.append("line", index); form.append("by", by); form.append("sure", sure ? "yes" : "no"); form.append("audio", blob, "line.wav");
      record.disabled = true; put(state, "Checking the words...");
      try {
        const out = await api("parts", form);
        if (!out.kept) { put(state, "Kissa heard: {words}", { words: out.heard }); put(keep, "Keep it anyway"); keep.hidden = false; keep.onclick = () => send(blob, true); return; }
        const part = { line: index, by, ...out.part, blob, audio: await toBase64(blob) };
        if (part.key) { localStorage.setItem("kissa-parts", JSON.stringify({ ...mine(), [part.id]: part.key })); delete part.key; }
        story.parts.push(part); refresh(); puppets(); changed();
        put(state, out.match > 0.85 ? "Every word right! Your voice is in the play." : "Your voice is in the play.");
      } catch (e) { put(state, e.message); } finally { record.disabled = false; }
    }
    record.onclick = async () => {
      if (li.classList.contains("live")) return stopNow?.();
      hush(); coach.pause(); stopNow?.(); keep.hidden = true; record.disabled = true;
      try {
        const stop = await startRecording({
          limit: 26,
          onTick: (s) => { if (li.classList.contains("live")) put(record, "Stop ({seconds}s)", { seconds: s }); },
          onDone: async (blob) => {
            li.classList.remove("live"); record.classList.remove("live"); if (stopNow === stop) stopNow = null; refresh();
            if (!li.isConnected) return;
            const voice = await toSamples(blob).then(tidyVoice).catch(() => null);
            if (!voice) return put(state, "Kissa could not hear any words. Try again, closer to the microphone.");
            send(toWav(voice), false);
          },
        });
        stopNow = stop; li.classList.add("live"); record.classList.add("live"); put(record, "Stop ({seconds}s)", { seconds: 0 }); put(state, "Now you! Say it with feeling.");
      } catch { put(state, "Kissa cannot use the microphone. Allow it in your browser and try again."); } finally { record.disabled = false; }
    };
    refresh(); return li;
  }
  puppets(); $("partLines").replaceChildren();
}

import { showPuppets, spotlight } from "./puppets.js";
import { learnPage, put, t, useLanguage } from "./i18n.js";
import { askSadder, getClips } from "./sadder.js";

const $ = (id) => document.getElementById(id);
const NATIVE = { "te-IN": "తెలుగు", "hi-IN": "हिन्दी", "ta-IN": "தமிழ்", "kn-IN": "ಕನ್ನಡ", "ml-IN": "മലയാളം", "mr-IN": "मराठी", "bn-IN": "বাংলা", "gu-IN": "ગુજરાતી", "pa-IN": "ਪੰਜਾਬੀ", "od-IN": "ଓଡ଼ିଆ", "en-IN": "English" };
const ENGLISH = { "te-IN": "Telugu", "hi-IN": "Hindi", "ta-IN": "Tamil", "kn-IN": "Kannada", "ml-IN": "Malayalam", "mr-IN": "Marathi", "bn-IN": "Bengali", "gu-IN": "Gujarati", "pa-IN": "Punjabi", "od-IN": "Odia", "en-IN": "English" };
const FEELINGS = ["neutral", "happy", "sad", "angry", "fear", "confused", "whisper", "shout"];
const make = (tag, className = "", text = "") => { const el = document.createElement(tag); el.className = className; el.textContent = text; return el; };
const say = (text = "") => { put($("notice"), text); $("notice").hidden = !text; };

/* One player for the whole page */
const player = new Audio();
const file = (language, name) => `/lab-clips/${language}-${name}.mp3`;
const hear = (language, name) => play(file(language, name));
function play(source, onend) {
  player.src = source;
  spotlight($("puppets"), "voice"); // The puppet never shows the feeling: that would give it away.
  player.onpause = () => { spotlight($("puppets"), null); };
  player.onended = () => { spotlight($("puppets"), null); onend?.(); };
  player.play().catch(() => spotlight($("puppets"), null));
}

/* 1. The listening test */
let test = null; // { language, order, guesses }
const shuffle = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const show = (id) => { for (const part of ["intro", "round", "last", "done"]) $(part).hidden = part !== id; };

$("start").onclick = () => { say(); test = { language: $("language").value, order: shuffle(FEELINGS), guesses: {} }; show("round"); next(); getClips(); };
function next() {
  const number = Object.keys(test.guesses).length;
  if (number === FEELINGS.length) return last();
  put($("count"), "Voice {number} of 8", { number: number + 1 });
  hear(test.language, test.order[number]);
}
$("again").onclick = () => hear(test.language, test.order[Object.keys(test.guesses).length]);
$("choices").append(...FEELINGS.map((feeling) => {
  const b = make("button"); put(b, feeling);
  b.onclick = () => { test.guesses[test.order[Object.keys(test.guesses).length]] = feeling; b.blur(); next(); };
  return b;
}));
async function last() {
  player.pause(); $("last").replaceChildren(); show("last");
  test.sadder = await askSadder($("last"), test.language, $("ui").value, play, () => player.pause());
  finish();
}
function finish() {
  player.pause(); show("done"); $("join").hidden = false;
  put($("score"), "You heard {count} of 8", { count: FEELINGS.filter((f) => test.guesses[f] === f).length });
  $("answers").replaceChildren(...test.order.map((feeling) => {
    const li = make("li"), listen = make("button", "hear"), words = make("div"), name = make("b", "feeling"), note = make("small");
    put(name, feeling);
    if (test.guesses[feeling] === feeling) put(note, "You heard it");
    else { note.textContent = t("You chose: {feeling}", { feeling: t(test.guesses[feeling]) }); }
    listen.setAttribute("aria-label", t("Hear it again")); const language = test.language; listen.onclick = () => hear(language, feeling);
    words.append(name, note); li.append(listen, words); return li;
  }));
  $("stage").scrollIntoView({ behavior: "smooth", block: "start" });
}
for (const b of $("join").querySelectorAll("button")) b.onclick = async () => {
  const both = [...$("join").querySelectorAll("button")]; both.forEach((x) => { x.disabled = true; });
  try {
    const res = await fetch("/api/lab", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ language: test.language, speaks: b.dataset.speaks === "1", guesses: FEELINGS.map((f) => test.guesses[f]), sadder: test.sadder }) });
    if (!res.ok) throw new Error();
    $("join").hidden = true; say("Thank you. Your answers are in the results."); await people();
  } catch { say("Your answers could not be saved. Please try again."); } finally { both.forEach((x) => { x.disabled = false; }); }
};
$("another").onclick = () => { player.pause(); say(); show("intro"); $("language").focus(); };
$("share").onclick = async () => {
  const url = `${location.origin}/lab`;
  if (navigator.share) return navigator.share({ title: t("Can you hear the feeling?"), url }).catch(() => {});
  await navigator.clipboard?.writeText(url); put($("share"), "Copied");
};

/* 2. What people heard */
let results; // Not known until the answer is here.
async function people() {
  results = await fetch("/api/lab").then((r) => (r.ok ? r.json() : null)).catch(() => null);
  drawPeople();
}
function drawPeople() {
  $("ears").replaceChildren();
  if (results === undefined) return put($("people"));
  if (!results) return put($("people"), "The results could not be opened. Please try again.");
  if (!results.listeners) return put($("people"), "Nobody has added their answers yet. Be the first.");
  put($("people"), results.listeners === 1 ? "One listener so far. The line shows how often each feeling was heard correctly." : "{count} listeners so far. The line shows how often each feeling was heard correctly.", { count: results.listeners });
  const votes = Object.values(results.sadder ?? {}), count = (pick) => votes.reduce((n, v) => n + v[pick], 0), asked = count("sad") + count("tears") + count("same");
  if (asked) $("votes").textContent = `${asked === 1 ? "One listener has" : `${asked} listeners have`} compared the two so far. Sadder with tears: ${count("tears")}. Sadder without: ${count("sad")}. No difference: ${count("same")}.`;
  const all = Object.values(results.languages);
  $("ears").replaceChildren(...results.feelings.map((feeling, i) => {
    const heard = results.feelings.map((_, j) => all.reduce((n, l) => n + l[i][j], 0)), total = heard.reduce((a, b) => a + b, 0), share = Math.round((100 * heard[i]) / total);
    const row = make("div", "ear"), bar = make("i"), name = make("span", "feeling"); put(name, feeling);
    bar.style.setProperty("--share", `${share}%`);
    row.append(name, bar, make("b", "", `${share}%`));
    const other = heard.map((n, j) => [n, j]).filter(([n, j]) => n && j !== i).sort((a, b) => b[0] - a[0])[0];
    if (other && total > 2 && other[0] >= heard[i]) row.append(make("small", "", t("Often heard as: {feeling}", { feeling: t(results.feelings[other[1]]) })));
    return row;
  }));
}

/* 3. The measurements (in English) */
// One green, from light to dark. The number is always written in the cell too.
const LIGHT = [238, 245, 241], DARK = [10, 79, 68];
const shade = (change) => { const k = Math.min(1, Math.max(0, (change - 1) / 4.5)); return [`rgb(${LIGHT.map((c, i) => Math.round(c + (DARK[i] - c) * k))})`, k > 0.6 ? "#fff" : "#2a0a14"]; };
async function measurements() {
  const data = await fetch("/lab-clips/results.json").then((r) => r.json()), head = make("tr"), body = make("tbody"), thead = make("thead");
  const feelings = FEELINGS.slice(1);
  head.append(make("th"), ...feelings.map((f) => { const th = make("th", "", f); th.scope = "col"; return th; })); thead.append(head);
  for (const [language, { feelings: got }] of Object.entries(data.languages)) {
    const tr = make("tr"), th = make("th", "", ENGLISH[language]); th.scope = "row"; tr.append(th);
    for (const f of feelings) {
      const m = got[f], plain = got.neutral, td = make("td"), b = make("button", "", m.change.toFixed(1)), [fill, on] = shade(m.change);
      b.style.setProperty("--fill", fill); b.style.setProperty("--on", on);
      const steps = 12 * Math.log2(m.pitch / plain.pitch), about = `${ENGLISH[language]}, ${f}: ${Math.abs(steps) < 1 ? "about the same pitch" : `${Math.abs(steps).toFixed(0)} semitones ${steps > 0 ? "higher" : "lower"}`} than plain, ${m.seconds.toFixed(1)} seconds against ${plain.seconds.toFixed(1)}, ${Math.round(m.voiced * 100)}% of it with a sounding voice against ${Math.round(plain.voiced * 100)}%, words ${Math.round(m.words * 100)}% right.`;
      b.setAttribute("aria-label", `${ENGLISH[language]}, ${f}, ${m.change.toFixed(1)}. Play`); b.title = about;
      b.onclick = () => { $("map").querySelector(".now")?.classList.remove("now"); b.classList.add("now"); $("clip").textContent = about; hear(language, f); };
      td.append(b); tr.append(td);
    }
    body.append(tr);
  }
  $("map").replaceChildren(thead, body);
  const all = Object.values(data.languages);
  $("fade").append(...[["Plain reading", "longPlain"], ["Whisper, in one piece", "longWhisper"], ["Whisper, sentence by sentence", "longFixed"]].map(([name, key]) => {
    const share = Math.round((100 * all.reduce((n, l) => n + l[key].voicedEnd, 0)) / all.length), row = make("div", "ear"), bar = make("i");
    bar.style.setProperty("--share", `${share}%`); row.append(make("span", "", name), bar, make("b", "", `${share}%`)); return row;
  }));
}
for (const b of document.querySelectorAll("[data-sad]")) b.onclick = async () => { const [language, kind] = b.dataset.sad.split(" "), got = (await getClips())[kind === "sad" ? 0 : 1]; if (got) play(got[language]); };
for (const b of document.querySelectorAll("[data-clip]")) b.onclick = () => { const [language, name] = [b.dataset.clip.slice(0, 5), b.dataset.clip.slice(6)]; hear(language, name); };

/* Start */
for (const id of ["language", "ui"]) $(id).append(...Object.entries(NATIVE).map(([code, name]) => new Option(name, code)));
showPuppets($("puppets"), [{ id: "voice", role: "woman" }]);
learnPage();
async function pageIn(code) { $("ui").value = code; await useLanguage(code); if (test && !$("done").hidden) finish(); drawPeople(); }
$("ui").onchange = () => { localStorage.setItem("kissa-language", $("ui").value); pageIn($("ui").value); };
const asked = [localStorage.getItem("kissa-language"), ...navigator.languages.map((l) => (l.startsWith("or") ? "od-IN" : `${l.slice(0, 2)}-IN`))].find((l) => NATIVE[l]) ?? "en-IN";
$("language").value = asked;
await pageIn(asked);
people(); measurements().catch(() => { $("clip").textContent = "The measurements could not be opened. Please reload the page."; });

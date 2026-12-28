import { split, startRecording, toSamples, toWav } from "./audio.js";
import { arrange, loudness, openAt, showPuppets, speakWith, spotlight } from "./puppets.js";
import { showPlace } from "./scenery.js";
import { direct } from "./scenes.js";
import { actors, openParts, partFor, sendPart, showCast } from "./cast.js";
import { showCall } from "./call.js";
import { learnPage, put, t, useLanguage } from "./i18n.js";

const $ = (id) => document.getElementById(id);
const NATIVE = { "te-IN": "తెలుగు", "hi-IN": "हिन्दी", "ta-IN": "தமிழ்", "kn-IN": "ಕನ್ನಡ", "ml-IN": "മലയാളം", "mr-IN": "मराठी", "bn-IN": "বাংলা", "gu-IN": "ગુજરાતી", "pa-IN": "ਪੰਜਾਬੀ", "od-IN": "ଓଡ଼ିଆ", "en-IN": "English" };
const EMOTIONS = ["neutral", "happy", "sad", "angry", "fear", "confused", "whisper", "shout"];
const EXAMPLE = "I was nine. My father worked at the railway station in Vizianagaram. One night the last train came late, in heavy rain, and he had not come home. My mother told me to stay inside, but I took the lantern and ran. I was so scared of the dark. I shouted, Nanna! Nanna! Then I saw him, holding his umbrella over a small puppy, not over himself. He was completely wet and laughing. My mother scolded us both. But she gave the puppy the first glass of milk. We called him Station.";

let story = null;      // the story on stage
let versions = {};     // the same story by language
let playing = null;    // { index } while the story plays
let run = 0;           // increases when an older job should stop
const player = new Audio();
// Phones only allow sound that starts with a tap, so the tap starts a moment of silence and the story follows.
const wakeSound = () => { if (player.src && !player.paused) return; player.onended = null; player.src = URL.createObjectURL(toWav(new Float32Array(160))); player.play().catch(() => {}); };

const say = (text = "") => { put($("notice"), text); $("notice").hidden = !text; };
async function api(path, body, method = "POST") {
  const form = body instanceof FormData;
  const res = await fetch(`/api/${path}`, { method, ...(body && { body: form ? body : JSON.stringify(body), headers: form ? {} : { "content-type": "application/json" } }) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || ([502, 504].includes(res.status) ? "This took too long. Please try again." : res.status === 429 ? "Too many requests. Please wait a minute." : "Something went wrong. Please try again."));
  return data;
}
// Disables a button while its work runs, and shows any error in the header.
async function busy(button, label, work) {
  const before = button.dataset.en;
  button.disabled = true; put(button, label); say();
  try { return await work(); } catch (e) { say(e.message); scrollTo({ top: 0, behavior: "smooth" }); } finally { button.disabled = false; if (button.dataset.en === label) put(button, before); }
}

/* 1. Tell */
// Four ways to tell it. One is open at a time, and the memory appears once there is something to read.
function openWay(way) {
  for (const b of $("ways").children) b.setAttribute("aria-pressed", String(b.dataset.way === way));
  for (const id of ["talk", "record", "letter"]) $(`way-${id}`).hidden = id !== way;
  if (way === "type") { showTold(); $("memory").focus(); }
}
for (const b of $("ways").children) b.onclick = () => openWay(b.dataset.way);
function showTold(scroll = false) {
  $("told").hidden = false;
  if (scroll) $("told").scrollIntoView({ behavior: "smooth", block: "start" });
}
let stopMemory = null;
$("record").onclick = async () => {
  if (stopMemory) return stopMemory();
  try {
    stopMemory = await startRecording({
      limit: 180,
      onTick: (s) => { $("timer").textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; },
      onDone: (blob) => { stopMemory = null; $("record").classList.remove("live"); put($("record"), "Record again"); listen(blob); },
    });
    put($("record"), "Stop recording"); $("record").classList.add("live"); say();
  } catch { say("Kissa cannot use the microphone. Allow it in your browser, or type the memory."); }
};
$("upload").onchange = (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) listen(f); };
$("letter").onchange = (e) => {
  const photo = e.target.files[0]; e.target.value = "";
  if (!photo) return;
  $("letter").disabled = true;
  busy($("letterButton").firstElementChild, "Reading the page...", async () => {
    const form = new FormData();
    form.append("photo", await toJpeg(photo), "letter.jpg");
    form.append("language", $("letterLanguage").value);
    const { id } = await api("letter", form);
    for (let i = 0; i < 40; i++) {
      await new Promise((r) => setTimeout(r, 3000));
      const page = await api(`letter?id=${encodeURIComponent(id)}`, null, "GET");
      if (!page.done) continue;
      if (!page.text) throw new Error("Kissa found no words on this page. Try a brighter, straighter photo.");
      $("memory").value = [$("memory").value.trim(), page.text].filter(Boolean).join("\n").slice(0, 6000);
      showTold(true);
      return;
    }
    throw new Error("Reading this page is taking too long. Please try again.");
  }).finally(() => { $("letter").disabled = false; });
};
$("example").onclick = () => { $("memory").value = EXAMPLE; $("teller").value = "Ammamma"; showTold(true); };

// A smaller copy uploads quickly and leaves out hidden details such as the photo's location.
async function toJpeg(photo) {
  const image = await createImageBitmap(photo).catch(() => { throw new Error("This photo could not be opened. Try a JPG or PNG."); });
  const scale = Math.min(1, 2400 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale); canvas.height = Math.round(image.height * scale);
  const paint = canvas.getContext("2d");
  paint.fillStyle = "#fff"; paint.fillRect(0, 0, canvas.width, canvas.height);
  paint.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.88));
}

const listen = (blob) => busy($("record"), "Listening...", async () => {
  const samples = await toSamples(blob).catch(() => { throw new Error("This audio file could not be read. Try another one."); });
  if (samples.length > 16000 * 200) throw new Error("Please use a recording of 3 minutes or less.");
  const words = [], spoken = [];
  for (const clip of split(samples)) {
    const form = new FormData();
    form.append("audio", toWav(clip), "memory.wav");
    const heard = await api("transcribe", form);
    words.push(heard.transcript); spoken.push(heard.spoken ?? heard.transcript);
  }
  const text = words.join(" ").trim();
  if (!text) throw new Error("Kissa could not hear any words. Try again, closer to the microphone.");
  $("memory").value = [$("memory").value.trim(), text].filter(Boolean).join(" ");
  heard = { tidy: text, exact: spoken.join(" ").trim(), showing: "tidy" };
  noteHeard(); showTold(true);
});
// Dictate leaves out pauses, repeats and corrected slips. The family can always go back to the exact words.
let heard = null;
function noteHeard() {
  $("heardNote").hidden = !heard || heard.tidy === heard.exact || !$("memory").value.includes(heard[heard.showing]);
  if ($("heardNote").hidden) return;
  const tidy = heard.showing === "tidy";
  put($("heardText"), tidy ? "Pauses, repeats and corrected slips were left out." : "These are the exact words that were spoken.");
  put($("exact"), tidy ? "Use the exact words" : "Use the tidy version");
}
$("exact").onclick = () => {
  const next = heard.showing === "tidy" ? "exact" : "tidy";
  $("memory").value = $("memory").value.replace(heard[heard.showing], () => heard[next]).slice(0, 6000);
  heard.showing = next; noteHeard();
};
$("memory").addEventListener("input", noteHeard);

// Talk: Kissa asks, the grandparent answers.
const SPOKEN = { "te-IN": "Telugu", "hi-IN": "Hindi", "ta-IN": "Tamil", "kn-IN": "Kannada", "ml-IN": "Malayalam", "mr-IN": "Marathi", "bn-IN": "Bengali", "gu-IN": "Gujarati", "pa-IN": "Punjabi", "od-IN": "Odia", "en-IN": "English" };
let stopTalk = null;
$("talk").onclick = async () => {
  if (stopTalk) { $("talk").disabled = true; return stopTalk(); }
  stop(); say(); $("talkLines").replaceChildren(); $("talk").disabled = true; put($("talkState"), "Calling Kissa...");
  const reset = () => { stopTalk = null; $("talk").disabled = false; put($("talk"), "Start talking"); $("talk").classList.remove("live"); put($("talkState")); };
  try {
    const { startInterview } = await import("./interview.js");
    stopTalk = await startInterview({
      language: SPOKEN[$("talkLanguage").value],
      onState: (state) => { put($("talkState"), { listening: "Kissa is listening", speaking: "Kissa is speaking" }[String(state).toLowerCase()] ?? $("talkState").dataset.en); },
      onLine: (role, text) => {
        const li = document.createElement("li"); li.className = role === "user" ? "you" : "kissa"; li.textContent = text;
        $("talkLines").append(li); li.scrollIntoView({ behavior: "smooth", block: "nearest" });
      },
      onEnd: (memory) => {
        reset();
        if (!memory) return say("Kissa did not hear an answer. Try again, closer to the microphone.");
        $("memory").value = [$("memory").value.trim(), memory].filter(Boolean).join(" ").slice(0, 6000);
        $("language").value = $("talkLanguage").value; showTold(true);
      },
    });
    $("talk").disabled = false; put($("talk"), "Finish"); $("talk").classList.add("live");
  } catch { reset(); say("Kissa cannot talk right now. Allow the microphone and try again, or record the memory instead."); }
};

/* 2. Script */
$("write").onclick = () => busy($("write"), "Writing the drama...", async () => {
  const teller = $("teller").value.trim();
  const script = await api("script", { memory: $("memory").value, language: $("language").value, teller });
  stop(); run++;
  story = { ...script, teller, parts: [] }; versions = { [story.language]: story };
  $("player").hidden = true; $("family").hidden = true; $("cast").hidden = true;
  setStage(); listLines();
  $("script").hidden = false; $("script").scrollIntoView({ behavior: "smooth" });
});

function listLines() {
  const count = story.lines.filter((l) => l.check).length;
  put($("checkNote"), !story.checked ? "We could not compare this script with the memory, so please read it carefully."
    : count === 1 ? "One line may not match the memory. Fix it or keep it: you know what happened."
    : count ? "{count} lines may not match the memory. Fix them or keep them: you know what happened."
    : "Every line was compared with the memory, and nothing looked invented. Change any words you like.", { count });
  $("lines").replaceChildren(...story.lines.map((line) => {
    const li = document.createElement("li");
    const who = document.createElement("b");
    const c = story.characters.find((x) => x.id === line.character);
    who.textContent = c?.role === "narrator" ? c.name || t("Narrator") : c?.name ?? "";
    const text = document.createElement("textarea");
    text.rows = 2; text.maxLength = 440; text.value = line.text; text.lang = story.language; text.setAttribute("aria-label", t("Line for {name}", { name: who.textContent }));
    // For someone who cannot read the story's language. It goes away when the line is changed.
    const plain = document.createElement("p");
    plain.className = "plain"; plain.lang = "en"; plain.textContent = line.plain ?? "";
    plain.hidden = !line.plain || story.language === "en-IN" || story.language === $("ui").value;
    text.oninput = () => { line.text = text.value; delete line.audio; delete line.plain; plain.hidden = true; };
    const mood = document.createElement("select");
    mood.setAttribute("aria-label", t("Emotion"));
    mood.append(...EMOTIONS.map((e) => new Option(t(e), e, false, e === line.emotion)));
    mood.onchange = () => { line.emotion = mood.value; delete line.audio; };
    li.append(who, text, mood, plain);
    if (line.check) { const p = document.createElement("p"); p.className = "warn"; put(p, "This may not be in the memory. Please check it."); li.append(p); }
    return li;
  }));
}

/* 3. Perform */
async function voiceAll(s, button) {
  const mine = ++run;
  const todo = s.lines.filter((l) => l.text.trim() && !l.audio);
  let done = 0, next = 0;
  const work = async () => {
    while (next < todo.length && mine === run) {
      const line = todo[next++];
      const voice = s.characters.find((c) => c.id === line.character)?.voice;
      const text = line.text, emotion = line.emotion;
      const out = await api("speak", { line: { text, emotion, sound: line.sound }, voice, language: s.language });
      if (line.text === text && line.emotion === emotion) { line.audio = out.audio; line.acted = out.acted; }
      put(button, "Recording voices: {done} of {total}", { done: ++done, total: todo.length });
    }
  };
  await Promise.all([work(), work(), work()]);
  if (mine !== run) throw new Error("Stopped, because the story changed.");
  s.lines = s.lines.filter((l) => l.text.trim());
}
$("perform").onclick = () => { stop(); wakeSound(); return busy($("perform"), "Recording voices...", async () => {
  try { await voiceAll(story, $("perform")); } finally { put($("perform"), "Perform it"); }
  versions = { [story.language]: story }; delete story.id; story.parts = [];
  setStage(); $("player").hidden = false;
  scrollTo({ top: 0, behavior: "smooth" });
  play(0);
}); };

/* A finished story, ready in every language. It plays in one tap and uses no credits. */
async function sample(language) {
  const res = await fetch(`/sample/${language}.json`).catch(() => null);
  if (!res?.ok) throw new Error("This story could not be opened. Please try again.");
  return { ...(await res.json()), sample: true };
}
$("sample").onclick = () => { wakeSound(); return busy($("sample"), "Opening the story...", async () => {
  const opened = await sample($("ui").value === "en-IN" ? "te-IN" : $("ui").value);
  run++; story = opened; versions = { [story.language]: story };
  $("script").hidden = true; $("family").hidden = true;
  setStage(); $("player").hidden = false; play(0);
}); };
$("own").onclick = () => { stop(); openWay("record"); $("tell").scrollIntoView({ behavior: "smooth" }); $("record").focus({ preventScroll: true }); };

function setStage() {
  for (const id of ["title", "setting"]) { delete $(id).dataset.en; $(id).textContent = story[id]; }
  $("title").lang = $("setting").lang = $("caption").lang = story.language;
  $("sample").hidden = true; $("share").hidden = Boolean(story.sample); $("own").hidden = !story.sample;
  showPuppets($("puppets"), story.characters);
  $("hearIn").value = story.language; $("progress").value = 0; $("call").hidden = true;
  setCast();
}
// Relatives act in the language the story was saved in. A translation is made again on every phone, so it cannot keep their voices.
function setCast() {
  $("cast").hidden = Boolean(story.copy) || !story.lines.every((l) => l.audio);
  if ($("cast").hidden) { $("partLines").replaceChildren(); $("castPuppets").replaceChildren(); }
  else showCast(story, { api, hush: stop, changed: showOurs });
  put($("castNote"), story.id ? "Kissa sends each recording to Sarvam AI to check the words. Anyone with the link to this story can hear it." : "Kissa sends each recording to Sarvam AI to check the words. It stays in this browser until you share the story.");
  showOurs();
}
const withOurs = () => $("ours").checked && Boolean(story.parts?.length);
function showOurs() { $("oursBox").hidden = !story.parts?.length; $("download").hidden = withOurs(); }
$("ours").onchange = () => { stop(); showOurs(); };
$("playOurs").onclick = () => { $("ours").checked = true; showOurs(); stop(); scrollTo({ top: 0, behavior: "smooth" }); begin(); };
// Starts the play, after the family's recordings have arrived.
function begin() {
  if (!withOurs() || story.lines.every((_, i) => partFor(story, i)?.audio || !partFor(story, i))) return play(0);
  wakeSound(); const told = story;
  return busy($("play"), "Opening...", () => openParts(told, api)).then(() => { if (story === told) play(0); });
}

function play(index) {
  if (index >= story.lines.length) {
    stop(); showCall(story, $("ui").value);
    return $("call").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  const line = story.lines[index];
  playing = { index };
  $("cloth").classList.add("playing", "has-caption");
  $("caption").hidden = false; $("captionText").textContent = line.text;
  $("captionPlain").textContent = story.language === "en-IN" ? "" : line.plain ?? "";
  // The puppets stand on top of the caption, however long it is.
  const floor = $("caption").offsetHeight;
  $("puppets").style.bottom = `${floor}px`; $("puppets").style.maxHeight = `calc(100% - ${floor + 8}px)`;
  spotlight($("puppets"), line.character, line.emotion);
  const scene = direct(story)[index]; arrange($("puppets"), scene, line.character);
  showPlace($("cloth"), line, floor, $("puppets").querySelector(".on"), index, scene.run);
  $("progress").value = index / story.lines.length;
  put($("play"), "Pause");
  const ours = withOurs() && partFor(story, index)?.audio;
  player.src = ours ? `data:audio/wav;base64,${ours}` : `data:audio/mpeg;base64,${line.audio}`;
  player.onended = () => { const at = playing; setTimeout(() => { if (playing === at) play(index + 1); }, 350); };
  player.play().catch(() => { put($("play"), "Play"); });
  moveMouth($("puppets").querySelector(".on"), ours || line.audio);
}
// The puppet's mouth follows the voice. The sound is only measured here, and played by the player as before.
async function moveMouth(puppet, sound) {
  const now = playing; if (!puppet) return;
  let levels = null;
  new OfflineAudioContext(1, 24000, 24000).decodeAudioData(Uint8Array.from(atob(sound), (c) => c.charCodeAt(0)).buffer).then((b) => { levels = loudness(b); }, () => {});
  const step = () => {
    if (playing !== now) return speakWith(puppet, 0);
    const at = player.currentTime; // Without a measurement the mouth still talks.
    speakWith(puppet, player.paused || player.ended ? 0 : levels ? openAt(levels, at) : 0.35 + 0.35 * Math.sin(at * 17));
    $("puppets").classList.toggle("rest", player.paused && !player.ended); requestAnimationFrame(step);
  };
  step();
}
function stop() {
  player.pause(); playing = null;
  $("cloth").classList.remove("playing", "has-caption"); $("caption").hidden = true; $("puppets").removeAttribute("style"); showPlace($("cloth"), null);
  spotlight($("puppets"), null); arrange($("puppets"), null); put($("play"), "Play"); $("progress").value = 0;
}
$("play").onclick = () => {
  if (!playing) return begin();
  if (player.ended) return;
  if (player.paused) { player.play(); put($("play"), "Pause"); } else { player.pause(); put($("play"), "Play"); }
};

$("hearIn").onchange = async () => {
  const to = $("hearIn").value;
  const from = story;
  stop();
  if (versions[to]) { story = versions[to]; setStage(); if (story.sample) play(0); return; }
  wakeSound();
  await busy($("play"), from.sample ? "Opening..." : "Translating...", async () => {
    if (from.sample) { story = versions[to] = await sample(to); setStage(); return; }
    const { title, setting, language, characters, lines, checked, plain, questions } = from;
    const t = await api("translate", { to, story: { title, setting, language, checked, plain, characters, questions, lines: lines.map(({ audio, ...l }) => l) } });
    const next = { ...from, ...t, parts: [], copy: Boolean(from.id) };
    await voiceAll(next, $("play"));
    versions[to] = next; story = next; setStage();
  });
  put($("play"), "Play"); $("hearIn").value = story.language;
  if (story.sample && story.language === to) play(0);
};

$("download").onclick = () => {
  const bytes = story.lines.map((l) => Uint8Array.from(atob(l.audio), (c) => c.charCodeAt(0)));
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(bytes, { type: "audio/mpeg" }));
  a.download = `${story.title.replace(/[\\/:*?"<>|]/g, "") || "kissa"}.mp3`;
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};

/* A film of the story, made in this browser */
let filming = null;
$("film").onclick = async () => {
  stop(); const told = story, job = filming = new AbortController();
  for (const id of ["sendFilm", "saveFilm"]) $(id).hidden = true;
  $("filmScreen").replaceChildren(); $("filmProgress").hidden = false; $("filmProgress").value = 0;
  put($("filmTitle"), "Making your film"); put($("filmState"), "It plays once while it is filmed. Keep this page open."); $("filmBox").showModal();
  try {
    const { makeFilm } = await import("./film.js"), ours = withOurs();
    if (ours) await openParts(told, api);
    const voiced = ours ? { ...told, actors: actors(told), acted: told.lines.filter((_, i) => partFor(told, i)?.audio).length, lines: told.lines.map((l, i) => ({ ...l, audio: partFor(told, i)?.audio ?? l.audio })) } : told;
    const film = await makeFilm(voiced, { signal: job.signal, onProgress: (done, canvas) => { $("filmProgress").value = done; if (!canvas.isConnected) $("filmScreen").replaceChildren(canvas); } });
    const url = URL.createObjectURL(film), name = `${told.title.replace(/[\\/:*?"<>|]/g, "") || "kissa"}.${film.type.includes("mp4") ? "mp4" : "webm"}`, file = new File([film], name, { type: film.type });
    const video = Object.assign(document.createElement("video"), { src: url, controls: true, playsInline: true }); $("filmScreen").replaceChildren(video);
    $("filmProgress").hidden = true; put($("filmTitle"), "Your film is ready"); put($("filmState"), "Save it, or send it to the family.");
    $("saveFilm").hidden = false; $("saveFilm").onclick = () => { Object.assign(document.createElement("a"), { href: url, download: name }).click(); };
    if (navigator.canShare?.({ files: [file] })) { $("sendFilm").hidden = false; $("sendFilm").onclick = () => navigator.share({ files: [file], title: told.title }).catch(() => {}); }
  } catch (e) { if (e.name !== "AbortError") { console.error(e); $("filmProgress").hidden = true; put($("filmState"), /^This browser/.test(e.message) ? e.message : "The film could not be made. Please try again."); } }
};
$("closeFilm").onclick = () => $("filmBox").close();
$("filmBox").addEventListener("close", () => { filming?.abort(); $("filmScreen").querySelector("video")?.pause(); });

/* A storybook to print, made by a Sarvam agent */
const books = new Map();
$("book").onclick = () => { stop(); if ($("bookLanguage").value === story.language) $("bookLanguage").value = story.language === "en-IN" ? "hi-IN" : "en-IN"; $("bookBox").showModal(); };
$("closeBook").onclick = () => $("bookBox").close();
$("makeBook").onclick = async () => {
  const button = $("makeBook"), second = $("bookLanguage").value, told = story;
  button.disabled = true; put(button, "Making the book..."); put($("bookState"), "This takes about half a minute.");
  try {
    const key = `${second} ${told.language} ${told.lines.map((l) => l.text).join("|")}`;
    if (!books.has(key)) {
      const { title, teller, language, characters, lines } = told;
      const job = await api("book", { second, story: { title, teller, language, characters, lines: lines.map(({ character, text, plain, place }) => ({ character, text, plain, place })) } });
      for (let i = 0; i < 60 && !books.has(key); i++) {
        await new Promise((ok) => setTimeout(ok, 2500));
        const out = await api(`book?session=${job.session}&turn=${job.turn}&lines=${lines.length}`, null, "GET");
        if (out.done) books.set(key, out.book);
      }
      if (!books.has(key)) throw new Error("This took too long. Please try again.");
    }
    const { layBook } = await import("./book.js");
    layBook($("leaves"), told, books.get(key), second);
    $("bookBox").close(); $("bookView").hidden = false; document.body.classList.add("reading"); scrollTo(0, 0); put($("bookState"));
  } catch (e) { put($("bookState"), e.message); } finally { button.disabled = false; put(button, "Make the book"); }
};
$("printBook").onclick = () => print();
$("leaveBook").onclick = () => { $("bookView").hidden = true; document.body.classList.remove("reading"); scrollTo(0, 0); };

/* 4. Share and reply */
const keys = () => JSON.parse(localStorage.getItem("kissa-keys") || "{}");
$("share").onclick = () => busy($("share"), "Saving...", async () => {
  if (!story.id) {
    if (story.lines.reduce((n, l) => n + l.audio.length, 0) >= 4_200_000) throw new Error("This story is too long to share. Remove a few lines and perform it again.");
    const { parts = [], ...saved } = story;
    const { id, ownerKey } = await api("stories", saved);
    story.id = id; story.replies = [];
    localStorage.setItem("kissa-keys", JSON.stringify({ ...keys(), [id]: ownerKey }));
    history.replaceState(null, "", `/s/${id}`); showFamily();
    for (const part of parts) await sendPart(story, part, api);
    setCast();
  }
  $("link").value = `${location.origin}/s/${story.id}`; $("shareBox").showModal();
});
$("copy").onclick = async () => { $("link").select(); await navigator.clipboard?.writeText($("link").value); put($("copy"), "Copied"); };
$("closeShare").onclick = () => { $("shareBox").close(); put($("copy"), "Copy link"); };

function addReply(r) {
  const li = document.createElement("li");
  const who = document.createElement("b"); who.textContent = r.from || t("Family");
  const words = document.createElement("p"); words.textContent = r.transcript;
  const listen = document.createElement("button"); listen.className = "quiet"; put(listen, "Listen"); listen.setAttribute("aria-label", t("Listen to {name}'s reply", { name: who.textContent }));
  const id = story.id;
  listen.onclick = () => busy(listen, "Opening...", async () => {
    const sound = await api(`replies?story=${id}&id=${r.id}`, null, "GET");
    const audio = document.createElement("audio"); audio.controls = true; audio.src = `data:audio/wav;base64,${sound.audio}`;
    listen.replaceWith(audio); audio.play().catch(() => {}); audio.focus();
  });
  li.append(who, words, listen);
  if (r.dub) li.append(dubControl(r, id, who.textContent));
  $("replies").append(li);
}
// Hear a reply in another language, still in the sender's voice. Only offered when the sender agreed.
function dubControl(r, id, name) {
  const box = document.createElement("div"); box.className = "dub";
  const label = document.createElement("label"); label.className = "inline"; label.textContent = `${t("Hear it in")} `;
  const pick = document.createElement("select"); pick.setAttribute("aria-label", t("Language for {name}'s reply", { name }));
  pick.append(...Object.entries(NATIVE).filter(([code]) => code !== r.language).map(([code, title]) => new Option(title, code, false, code === story.language)));
  const go = document.createElement("button"); put(go, "Translate");
  go.onclick = () => busy(go, "Translating the voice...", async () => {
    const to = pick.value;
    await api("dub", { story: id, id: r.id, to });
    for (let i = 0; i < 75; i++) {
      const out = await api(`dub?story=${id}&id=${r.id}&to=${to}`, null, "GET");
      if (out.done) {
        const audio = document.createElement("audio"); audio.controls = true; audio.src = `data:audio/wav;base64,${out.audio}`;
        const title = document.createElement("p"); title.textContent = t("{language}, in {name}'s own voice (made by AI)", { language: NATIVE[to], name });
        box.append(title, audio); audio.play().catch(() => {}); return;
      }
      await new Promise((ok) => setTimeout(ok, 4000));
    }
    throw new Error("This is taking longer than usual. Please press Translate again in a few minutes.");
  });
  label.append(pick); box.append(label, go);
  return box;
}
function showFamily() {
  $("family").hidden = false; $("replies").replaceChildren(); story.replies.forEach(addReply);
  $("remove").hidden = !keys()[story.id];
}
let stopReply = null;
$("reply").onclick = async () => {
  if (stopReply) return stopReply();
  const id = story.id;
  try {
    stopReply = await startRecording({
      limit: 28,
      onTick: (s) => { put($("reply"), "Stop and send ({seconds}s)", { seconds: s }); },
      onDone: (blob) => {
        stopReply = null; $("reply").classList.remove("live"); put($("reply"), "Record a reply");
        busy($("reply"), "Sending...", async () => {
          const form = new FormData();
          form.append("id", id); form.append("from", $("replyFrom").value); form.append("dub", $("replyDub").checked ? "yes" : "no");
          form.append("audio", toWav((await toSamples(blob)).subarray(0, 16000 * 29)), "reply.wav");
          addReply(await api("replies", form));
        });
      },
    });
    $("reply").classList.add("live");
  } catch { say("Kissa cannot use the microphone. Allow it in your browser and try again."); }
};
$("remove").onclick = async () => {
  if (!confirm(t("Delete this story and all its replies for everyone? You cannot undo this."))) return;
  await busy($("remove"), "Deleting...", async () => { await api("stories", { id: story.id, ownerKey: keys()[story.id] }, "DELETE"); location.href = "/"; });
};

/* Start */
for (const id of ["language", "hearIn", "letterLanguage", "talkLanguage", "bookLanguage", "ui"]) $(id).append(...Object.entries(NATIVE).map(([code, name]) => new Option(name, code)));
// The page speaks the visitor's language: the one they chose before, or the one their phone uses.
learnPage();
async function pageIn(code) {
  $("ui").value = code;
  if (code !== "en-IN") for (const id of ["language", "letterLanguage", "talkLanguage"]) $(id).value = code;
  await useLanguage(code);
  if (!$("call").hidden) showCall(story, code);
}
$("ui").onchange = () => { localStorage.setItem("kissa-language", $("ui").value); pageIn($("ui").value); };
{
  const asked = [localStorage.getItem("kissa-language"), ...navigator.languages.map((l) => (l.startsWith("or") ? "od-IN" : `${l.slice(0, 2)}-IN`))].find((l) => NATIVE[l]);
  await pageIn(asked ?? "en-IN");
}
showPuppets($("puppets"), [{ id: "a", role: "elder_woman" }, { id: "b", role: "elder_man" }, { id: "c", role: "girl" }, { id: "d", role: "boy" }]);
const health = await api("health", null, "GET").catch(() => null);
$("book").hidden = !health?.bookmaker;
const shared = location.pathname.match(/^\/s\/([\w-]+)$/)?.[1];
if (shared) {
  $("tell").hidden = true; say("Opening the story...");
  document.head.append(Object.assign(document.createElement("meta"), { name: "robots", content: "noindex" })); // Family stories stay out of search engines.
  try {
    story = await api(`stories?id=${encodeURIComponent(shared)}`, null, "GET");
    versions = { [story.language]: story };
    setStage(); $("player").hidden = false; showFamily(); say();
  } catch (e) { say(e.message); $("tell").hidden = false; }
} else {
  $("ways").querySelector("[data-way=talk]").hidden = !health?.interviewer;
  if (health && !health.ready) say("Setup needed: add SARVAM_API_KEY to the .env file, or to the live site's settings.");
}

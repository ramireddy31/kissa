import { feelingShows, measure, soundStops, whisperHolds } from "./feeling-check.js";

const $ = (id) => document.getElementById(id);
const clip = (name) => `/lab-clips/${name}.mp3`;
const KINDS = {
  whisper: { how: "Choose a clip that was asked to whisper, or try one of ours.", samples: [["Telugu, asked for in one piece", "te-IN-long-whisper"], ["Bengali, one short line", "bn-IN-whisper"], ["Telugu, read plainly", "te-IN-long-neutral"]] },
  feeling: { how: "Choose the acted clip, and the same line read plainly by the same voice.", samples: [["Hindi, asked to be sad", "hi-IN-sad", "hi-IN-neutral"], ["Bengali, asked to be angry", "bn-IN-angry", "bn-IN-neutral"], ["Kannada, asked to be sad", "kn-IN-sad", "kn-IN-neutral"]] },
  sound: { how: "Choose a clip with crying or laughing in it, and type the words. A sound that runs on makes the clip far too long for its words.", samples: [] },
};
const WHAT = { pitch: "pitch", range: "melody", loud: "loudness", pace: "speed", voiced: "breath" };
let kind = "whisper", run = 0;

const audio = async (data) => { const b = await new (window.AudioContext || window.webkitAudioContext)().decodeAudioData(data); return [b.getChannelData(0), b.sampleRate]; };
const fetched = async (name) => { const r = await fetch(clip(name)); if (!r.ok) throw new Error(); return r.arrayBuffer(); };

function choose(next) {
  kind = next; run++; $("result").hidden = true; $("player").pause(); $("clip").value = $("plain").value = "";
  for (const b of document.querySelectorAll("[data-kind]")) { b.classList.toggle("now", b.dataset.kind === kind); b.setAttribute("aria-pressed", b.dataset.kind === kind); }
  $("how").textContent = KINDS[kind].how; $("two").hidden = kind !== "feeling"; $("words").hidden = kind !== "sound";
  $("samples").replaceChildren(...KINDS[kind].samples.map(([label, ...names]) => { const b = document.createElement("button"); b.textContent = label; b.onclick = () => { $("clip").value = $("plain").value = ""; check(() => Promise.all(names.map(fetched)), clip(names[0])); }; return b; }));
}

function show(ok, verdict, why) { $("verdict").textContent = verdict; $("verdict").className = ok === null ? "" : ok ? "good" : "bad"; $("why").textContent = why; }

async function check(load, source) {
  const mine = ++run;
  $("result").hidden = false; $("line").hidden = $("key").hidden = true; show(null, "Listening…", "");
  $("player").src = source;
  try {
    const [first, second] = await Promise.all((await load()).map(audio));
    if (mine !== run) return;
    if (kind === "whisper") {
      const got = whisperHolds(...first), share = Math.round(got.voiced * 100);
      show(got.ok, got.ok ? "The whisper lasts to the end" : got.breaksAt === null ? "This is not a steady whisper" : got.breaksAt < 0.5 ? "This is not a whisper" : `The whisper breaks at ${got.breaksAt.toFixed(1)} seconds`, `The normal voice sounds in ${share}% of the speech. A real whisper stays under 27%.`);
      draw(got);
    } else if (kind === "feeling") {
      const got = feelingShows(measure(...first), measure(...second));
      show(got.ok, got.ok ? "The feeling changes the voice" : "It sounds close to a plain reading", `The voice moved ${got.change} times as far as two plain readings differ by chance. We ask for at least ${got.needed}. What moved most: ${WHAT[got.most]}.`);
    } else {
      const got = soundStops(first[0].length / first[1], $("text").value);
      show(got.ok, got.ok ? "It stops in time" : "It runs on", `The clip lasts ${got.seconds} seconds. For these words we would expect ${got.most} at most.`);
    }
  } catch { if (mine === run) show(null, "This file could not be read", "Please choose an audio clip, such as an MP3 or WAV file."); }
}

function draw({ line, slice }) {
  const c = $("line"); c.hidden = $("key").hidden = false;
  const wide = c.width = c.clientWidth * devicePixelRatio, high = c.height = 120 * devicePixelRatio, g = c.getContext("2d"), one = wide / line.length, style = getComputedStyle(document.documentElement);
  const [red, green] = ["--red", "--green"].map((n) => style.getPropertyValue(n));
  line.forEach((v, i) => { if (v === null) return; g.fillStyle = v >= 0.5 ? red : green; const h = Math.max(0.08, v) * high; g.fillRect(i * one, high - h, Math.max(1, one - 2), h); });
  c.setAttribute("role", "img"); c.setAttribute("aria-label", `${line.filter((v) => v >= 0.5).length} of ${line.filter((v) => v !== null).length} slices of ${slice} seconds have the normal voice in them.`);
}

let mineURL = "";
function files() {
  const [a, b] = [$("clip").files[0], $("plain").files[0]];
  if (!a || (kind === "feeling" && !b) || (kind === "sound" && !$("text").value.trim())) return;
  URL.revokeObjectURL(mineURL); mineURL = URL.createObjectURL(a);
  check(() => Promise.all((kind === "feeling" ? [a, b] : [a]).map((f) => f.arrayBuffer())), mineURL);
}
$("clip").onchange = $("plain").onchange = $("text").onchange = files;
for (const b of document.querySelectorAll("[data-kind]")) b.onclick = () => choose(b.dataset.kind);
choose("whisper");

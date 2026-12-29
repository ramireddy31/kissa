// Two things to do on the Feeling Check page: whisper against the AI, and cut a text so that a whisper lasts.
import { startRecording, toSamples } from "./audio.js";
import { cut } from "./cut.js";
import { measure, whisperHolds } from "./feeling-check.js";

const $ = (id) => document.getElementById(id);
const NAMES = { "te-IN": "Telugu", "hi-IN": "Hindi", "ta-IN": "Tamil", "kn-IN": "Kannada", "ml-IN": "Malayalam", "mr-IN": "Marathi", "bn-IN": "Bengali", "gu-IN": "Gujarati", "pa-IN": "Punjabi", "od-IN": "Odia", "en-IN": "English" };
let lines, stop = null, mine = "", run = 0;

function pick() {
  run++; const code = $("duelLanguage").value;
  $("passage").textContent = lines[code].long; $("passage").lang = code; $("duelResult").hidden = true; $("mine").pause();
}

function bar(id, share) { $(id).style.width = `${Math.max(2, share)}%`; $(`${id}Share`).textContent = `${share}%`; }
const say = (title, why, bars = false) => { $("duelResult").hidden = false; $("duelVerdict").textContent = title; $("duelWhy").textContent = why; $("bars").hidden = !bars; };

async function judge(blob) {
  const now = ++run, code = $("duelLanguage").value;
  URL.revokeObjectURL(mine); mine = URL.createObjectURL(blob); $("mine").src = mine; $("mine").hidden = false;
  try {
    const samples = await toSamples(blob), heard = measure(samples, 16000), got = whisperHolds(samples, 16000);
    if (now !== run) return;
    if (heard.loud < -58) return say("We could not hear you", "Hold the phone closer and try once more.");
    if (heard.seconds < 4) return say("That was very short", "Read all the words, so that it is a fair match.");
    const you = Math.round(got.voiced * 100), ai = Math.round(lines[code].longWhisper.voiced * 100);
    bar("you", you); bar("ai", ai);
    say(got.ok ? "You win. Your whisper lasted to the end." : you < ai ? "You win, but your voice slipped in" : "The AI wins this one", got.breaksAt ? `Your normal voice came in at ${got.breaksAt.toFixed(1)} seconds.` : "The bars show how much of the speech had a normal voice in it. Lower is better.", true);
  } catch { if (now === run) say("This recording could not be read", "Please try once more."); }
}

$("duel").onclick = async () => {
  if (stop) return stop();
  $("duel").disabled = true; $("duelResult").hidden = true;
  const rest = () => { stop = null; $("duel").textContent = "Whisper it again"; $("duelLanguage").disabled = false; };
  try {
    stop = await startRecording({ limit: 40, raw: true, onTick: (s) => { if (stop) $("duel").textContent = `Stop (${s} s)`; }, onDone: (blob) => { rest(); judge(blob); } });
    $("duel").textContent = "Stop"; $("duelLanguage").disabled = true;
  } catch { rest(); $("duel").textContent = "Start whispering"; $("mine").hidden = true; say("The microphone is off", "Allow the microphone for this page, then press the button again."); }
  $("duel").disabled = false;
};

function pieces() {
  const list = cut($("long").value);
  $("pieces").replaceChildren(...list.map((p) => { const li = document.createElement("li"); li.textContent = `<whisper>${p}`; return li; }));
  $("copyPieces").hidden = !list.length;
}
$("long").oninput = pieces;
$("copyPieces").onclick = async () => {
  try { await navigator.clipboard.writeText([...$("pieces").children].map((li) => li.textContent).join("\n")); $("copyPieces").textContent = "Copied"; } catch { $("copyPieces").textContent = "Select the text to copy it"; }
  setTimeout(() => { $("copyPieces").textContent = "Copy the pieces"; }, 2000);
};

try {
  lines = (await (await fetch("/lab-clips/results.json")).json()).languages;
  $("duelLanguage").replaceChildren(...Object.keys(lines).map((code) => new Option(NAMES[code], code)));
  const near = Object.keys(lines).find((code) => code.slice(0, 2) === navigator.language.slice(0, 2)); $("duelLanguage").value = near ?? "en-IN";
  $("duelLanguage").onchange = pick; pick(); pieces();
} catch { $("duelPanel").hidden = true; }

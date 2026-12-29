import { drawPuppet } from "./puppets.js";

document.getElementById("labArt").innerHTML = drawPuppet("woman"); // Only our own drawing.

// The home page plays a bug and a whisper, each before and after our fix. A pair shows only when both of its clips are there.
const clips = [...document.querySelectorAll("#quick audio, #versus audio")];
for (const a of clips) a.addEventListener("play", () => clips.forEach(b => { if (b !== a) b.pause(); }));
for (const box of [document.getElementById("quick"), document.getElementById("versus")]) {
  const pair = [...box.querySelectorAll("audio")];
  Promise.all(pair.map(a => fetch(a.dataset.src, { method: "HEAD" }).then(r => r.ok, () => false))).then(there => {
    if (!there.every(Boolean)) return;
    for (const a of pair) a.src = a.dataset.src;
    box.hidden = false;
  });
}

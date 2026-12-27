// Turns a performed story into a short film: painted places, moving puppets, subtitles, the acted voices,
// and rain where the memory had rain. It is filmed here in the browser, so nothing is uploaded.
import { t } from "./i18n.js";
import { drawPuppet } from "./puppets.js";
import { paintPlace } from "./scenery.js";

const W = 864, H = 1080, PICTURE = 800; // Upright, so it fills a phone.
const ease = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
const { sin, max, min } = Math;

// The puppets are the same drawings as on the stage, cut into body, head and arm so they can move.
async function parts(role) {
  const svg = new DOMParser().parseFromString(drawPuppet(role).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="520" height="1000" ').replace("0 0 130 240", "0 -10 130 250"), "image/svg+xml").documentElement;
  const cut = async (change) => {
    const copy = svg.cloneNode(true); change(copy);
    const img = new Image(); img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`; await img.decode();
    const c = Object.assign(document.createElement("canvas"), { width: 520, height: 1000 }); c.getContext("2d").drawImage(img, 0, 0, 520, 1000); return c;
  };
  const only = (name) => (s) => [...s.children].forEach((e) => { if (!e.classList.contains(name)) e.remove(); });
  return [await cut((s) => s.querySelectorAll(".head,.arm").forEach((e) => e.remove())), await cut(only("head")), await cut(only("arm"))];
}
function puppet(x, [body, head, arm], at, ground, height, { flip = 1, swing = 0, nod = 0, shade = 0 }) {
  const s = height / 240; x.save(); x.translate(at, ground); x.scale(s * flip, s); x.translate(-65, -236);
  if (shade) x.filter = `brightness(${1 - shade})`;
  x.drawImage(body, 0, -10, 130, 250);
  x.save(); x.translate(64, 84); x.rotate(nod); x.translate(-64, -84); x.drawImage(head, 0, -10, 130, 250); x.restore();
  x.translate(62, 100); x.rotate(swing); x.translate(-62, -100); x.drawImage(arm, 0, -10, 130, 250); x.restore();
}
function lines(x, words, font, width) {
  x.font = font; const out = [""];
  for (const w of words.split(" ")) { const next = `${out.at(-1)} ${w}`.trim(); if (x.measureText(next).width > width && out.at(-1)) out.push(w); else out[out.length - 1] = next; }
  return out;
}

export async function makeFilm(story, { onProgress, signal }) {
  const type = ["video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"].find((m) => window.MediaRecorder?.isTypeSupported(m));
  if (!type || !HTMLCanvasElement.prototype.captureStream) throw new Error("This browser cannot make films. Try Chrome.");
  const audio = new AudioContext(); await audio.resume();
  const voices = await Promise.all(story.lines.map((l) => audio.decodeAudioData(Uint8Array.from(atob(l.audio), (c) => c.charCodeAt(0)).buffer)));
  const role = new Map(story.characters.map((c) => [c.id, c.role])), cut = new Map();
  for (const r of new Set(role.values())) cut.set(r, await parts(r));
  const face = getComputedStyle(document.documentElement).getPropertyValue("--display"), plainFace = getComputedStyle(document.documentElement).getPropertyValue("--body");
  await document.fonts.ready;

  // The plan: a title, every line, an end. Times are in seconds.
  let at = 3; const shots = story.lines.map((line, i) => { const shot = { line, i, at, length: voices[i].duration + 0.45 }; at += shot.length; return shot; });
  shots.forEach((s, i) => { s.since = i && shots[i - 1].line.place === s.line.place && shots[i - 1].line.time === s.line.time && s.line.place ? shots[i - 1].since : s.at; });
  const end = at, total = at + 3.2;

  const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H }), x = canvas.getContext("2d", { alpha: false });
  const middle = (words, y, font, color, width = W - 90, gap = 1.3) => { x.textAlign = "center"; x.fillStyle = color; const rows = lines(x, words, font, width), size = parseInt(font.match(/(\d+)px/)[1], 10); rows.forEach((r, i) => x.fillText(r, W / 2, y + i * size * gap)); return y + rows.length * size * gap; };
  const lamp = () => { x.fillStyle = "#3b0d1c"; x.fillRect(0, 0, W, H); const g = x.createRadialGradient(W / 2, 620, 0, W / 2, 620, 760); g.addColorStop(0, "#fff1c0"); g.addColorStop(0.55, "#e9b860"); g.addColorStop(1, "rgba(59,13,28,0)"); x.fillStyle = g; x.fillRect(0, 0, W, H); };
  const cast = story.characters.slice(0, 5), small = (r) => ["girl", "boy"].includes(r);
  const row = (T, height, ground) => cast.forEach((c, i) => puppet(x, cut.get(c.role), W * (i + 0.5) / cast.length * 0.9 + W * 0.05, ground, height * (small(c.role) ? 0.72 : 1), { flip: i < cast.length / 2 ? 1 : -1, swing: -0.25 + 0.14 * sin(T * 3 + i), nod: 0.03 * sin(T * 2 + i) }));

  function draw(T) {
    if (T < 3 || T >= end) {
      const opening = T < 3, k = opening ? T : T - end; lamp(); x.save(); x.globalAlpha = ease(k / 0.6);
      if (opening) { const y = middle(story.title, 190, `700 74px ${face}`, "#3b0d1c"); if (story.teller) middle(t("A memory told by {name}", { name: story.teller }), y + 10, `600 34px ${plainFace}`, "#5a1a2a"); }
      else { middle("Kissa", 230, `700 120px ${face}`, "#3b0d1c"); middle(t("Family memories, performed"), 310, `600 36px ${plainFace}`, "#5a1a2a"); middle(location.host, 372, `600 32px ${plainFace}`, "#c4123a"); if (story.actors?.length) middle(t("With the voices of {names}", { names: story.actors.join(", ") }), 440, `700 38px ${face}`, "#3b0d1c");
        if (story.acted !== story.lines.length) middle(t(story.acted ? "The other voices are made by AI." : "The voices are made by AI."), 1040, `600 24px ${plainFace}`, "#ffe3a3"); }
      row(T, 390, 960); x.restore(); return fade(T);
    }
    const s = shots.findLast((q) => T >= q.at), k = (T - s.at) / s.length, { line } = s;
    x.fillStyle = "#1d060e"; x.fillRect(0, 0, W, H); x.save(); x.beginPath(); x.rect(0, 0, W, PICTURE); x.clip();
    const zoom = 1.02 + 0.1 * ease(k), side = s.i % 2 ? -1 : 1; x.translate(W / 2, PICTURE * 0.62); x.scale(zoom, zoom); x.translate(-W / 2 + side * 16 * (k - 0.5), -PICTURE * 0.62);
    if (line.place) paintPlace(x, line, T - s.since, W, PICTURE); else { x.save(); x.translate(0, -140); lamp(); x.restore(); }
    // The one who speaks stands in the light. The one who spoke before listens.
    const before = story.lines.slice(0, s.i).findLast((l) => l.character !== line.character && l.character !== "narrator" && l.place === line.place);
    const me = role.get(line.character) ?? "narrator", dark = line.time === "night" ? 0.45 : 0.25, big = 560, strong = ["angry", "shout", "fear"].includes(line.emotion);
    if (before && line.character !== "narrator") puppet(x, cut.get(role.get(before.character)), W / 2 + side * 215, PICTURE - 12, big * (small(role.get(before.character)) ? 0.72 : 1), { flip: -side, shade: dark, swing: -0.05 + 0.03 * sin(T * 2), nod: 0.02 * sin(T * 1.7) });
    puppet(x, cut.get(me), before && line.character !== "narrator" ? W / 2 - side * 190 : W / 2 - 40, PICTURE - 12, big * (small(me) ? 0.76 : 1), { flip: before && line.character !== "narrator" ? side : 1, swing: -0.28 + (strong ? 0.26 : 0.16) * sin(T * (strong ? 11 : 4.5)), nod: 0.045 * sin(T * (strong ? 9 : 5)) });
    x.restore();
    const v = x.createLinearGradient(0, PICTURE - 90, 0, PICTURE); v.addColorStop(0, "rgba(29,6,14,0)"); v.addColorStop(1, "#1d060e"); x.fillStyle = v; x.fillRect(0, PICTURE - 90, W, 90);
    const native = story.language !== "en-IN" && line.plain, long = line.text.length > 110, y = middle(line.text, PICTURE + 44, `600 ${long ? 33 : 40}px ${face}`, "#ffe3a3", W - 60, 1.32);
    if (native) middle(line.plain, y + 8, `400 ${long ? 25 : 28}px ${plainFace}`, "#fff", W - 70, 1.28);
    if (T - s.since < 0.4 && s.since === s.at) { x.fillStyle = `rgba(29,6,14,${1 - (T - s.at) / 0.4})`; x.fillRect(0, 0, W, PICTURE); }
    fade(T);
  }
  function fade(T) { const k = max(1 - T / 0.4, 1 - (total - T) / 0.6, 0); if (k > 0) { x.fillStyle = `rgba(0,0,0,${min(1, k)})`; x.fillRect(0, 0, W, H); } }

  const out = audio.createMediaStreamDestination(), mix = audio.createDynamicsCompressor(); mix.connect(out); const zero = audio.currentTime + 0.35;
  voices.forEach((b, i) => { const s = audio.createBufferSource(); s.buffer = b; s.connect(mix); s.start(zero + shots[i].at + 0.1); });
  if (shots.some((s) => s.line.weather === "rain")) { // Soft rain, softer indoors.
    const b = audio.createBuffer(1, audio.sampleRate * 5, audio.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain(); s.buffer = b; s.loop = true; f.type = "bandpass"; f.frequency.value = 1400; f.Q.value = 0.4; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(mix); s.start(zero);
    for (const q of shots) g.gain.setTargetAtTime(q.line.weather === "rain" ? (q.line.place === "home" ? 0.012 : 0.035) : 0, zero + q.at, 0.2); g.gain.setTargetAtTime(0, zero + end, 0.4);
  }
  const note = (when, pitch) => { for (const [m, v] of [[1, 0.1], [2, 0.045], [3, 0.02]]) { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = pitch * m; o.connect(g); g.connect(mix); g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(v, when + 0.01); g.gain.exponentialRampToValueAtTime(0.0003, when + 1.7 / m); o.start(when); o.stop(when + 1.8); } };
  [[0.3, 293.7], [0.75, 370], [1.2, 440], [1.85, 587.3], [end + 0.1, 440], [end + 0.55, 587.3], [end + 1, 554.4], [end + 1.5, 587.3]].forEach(([w, p]) => note(zero + w, p));

  const stream = canvas.captureStream(30); stream.addTrack(out.stream.getAudioTracks()[0]);
  const camera = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 1_500_000, audioBitsPerSecond: 96_000 }), film = []; camera.ondataavailable = (e) => film.push(e.data);
  draw(0); await new Promise((r) => setTimeout(r, max(0, (zero - audio.currentTime) * 1000))); camera.start();
  try {
    await new Promise((done, stopped) => {
      const go = () => {
        if (signal?.aborted) return stopped(new DOMException("Stopped", "AbortError"));
        const T = audio.currentTime - zero; if (T >= total) return done();
        draw(max(0, T)); onProgress?.(T / total, canvas); requestAnimationFrame(go);
      }; go();
    });
    await new Promise((r) => { camera.onstop = r; camera.stop(); });
  } finally { if (camera.state !== "inactive") camera.stop(); stream.getTracks().forEach((s) => s.stop()); audio.close(); }
  return new Blob(film, { type: type.split(";")[0] });
}

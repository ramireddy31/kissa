// Turns a performed story into a short film: painted places, moving puppets, subtitles, the acted voices,
// and rain where the memory had rain. It is filmed here in the browser, so nothing is uploaded.
import { t } from "./i18n.js";
import { MOUTH, drawPuppet, loudness, mouth, openAt } from "./puppets.js";
import { SPEED, camera as view, paintPlace } from "./scenery.js";
import { THINGS, direct, placed } from "./scenes.js";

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
async function pictures(names) {
  const all = new Map();
  for (const name of names) { const img = new Image(); img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="920" viewBox="-80 -150 160 230">${THINGS[name].art}</svg>`)}`; await img.decode(); all.set(name, img); }
  return all;
}
function puppet(x, [body, head, arm], at, ground, height, { flip = 1, swing = 0, nod = 0, shade = 0, lean = 0, hop = 0, open = 0, shut = false, things = [], beat = 0, grow = 1 }) {
  const s = height / 240; x.save(); x.translate(at, ground - hop); x.rotate(lean); x.scale(s * flip, s); x.translate(-65, -236);
  if (shade) x.filter = `brightness(${1 - shade})`;
  x.drawImage(body, 0, -10, 130, 250);
  x.save(); x.translate(64, 84); x.rotate(nod); x.translate(-64, -84);
  const m = mouth(open), oval = ([a, b, c, d], color) => { x.fillStyle = color; x.beginPath(); x.ellipse(a, b, c, d, 0, 0, 7); x.fill(); }, fill = (d, color) => { x.fillStyle = color; x.fill(new Path2D(d)); };
  if (open > 0.05) oval(m.jaw, MOUTH.skin);
  x.drawImage(head, 0, -10, 130, 250);
  if (open > 0.05) { fill(m.gap, MOUTH.gap); if (m.teeth) fill(m.teeth, MOUTH.teeth); oval(m.tongue, MOUTH.tongue); }
  if (shut) { fill("M68 46Q78 36 89 46 79 55 68 46Z", MOUTH.skin); x.strokeStyle = "#2a0a14"; x.lineWidth = 1.8; x.stroke(new Path2D("M70 47Q79 52 87 47")); }
  x.restore();
  const thing = ({ img, x: a, y: b, ground }) => { x.save(); x.translate(a + (ground && grow > 1 ? 8 : 0), b - (ground ? 3 * Math.abs(sin(beat * 5)) : 0)); x.rotate(ground ? 0.05 * sin(beat * 5) : 0); x.scale(grow, grow); x.drawImage(img, -80, -150, 160, 230); x.restore(); };
  x.save(); x.translate(62, 100); x.rotate(swing); x.translate(-62, -100); x.drawImage(arm, 0, -10, 130, 250); things.filter((q) => !q.ground).forEach(thing); x.restore();
  things.filter((q) => q.ground).forEach(thing); x.restore();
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
  const loud = voices.map(loudness), blink = (T, i) => (T * 0.3 + i * 0.37) % 1 < 0.045;
  const role = new Map(story.characters.map((c) => [c.id, c.role])), cut = new Map();
  for (const r of new Set(role.values())) cut.set(r, await parts(r));
  const scenes = direct(story), art = await pictures(new Set(scenes.flatMap((s) => s.things.map((q) => q.name))));
  const face = getComputedStyle(document.documentElement).getPropertyValue("--display"), plainFace = getComputedStyle(document.documentElement).getPropertyValue("--body");
  await document.fonts.ready;

  // The plan: a title, every line, an end. Times are in seconds.
  let at = 3; const shots = story.lines.map((line, i) => { const shot = { line, i, at, length: voices[i].duration + 0.45 }; at += shot.length; return shot; });
  shots.forEach((s, i) => { s.since = i && shots[i - 1].line.place === s.line.place && shots[i - 1].line.time === s.line.time && s.line.place ? shots[i - 1].since : s.at; });
  for (const s of shots) { s.scene = scenes[s.i]; s.t0 = shots.some((q) => q.at < s.since && q.line.place === s.line.place) ? 20 : 0; s.runs = shots.find((q) => q.since === s.since && scenes[q.i].run)?.at ?? 0; }
  const place = (s, T) => { const t1 = T - s.since + s.t0; paintPlace(x, s.line, t1, W, PICTURE, { ...view(s.i, t1), run: s.scene.run, scroll: s.scene.run ? (T - s.runs) * SPEED : 0 }); };
  const end = at, total = at + 3.2;

  const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H }), x = canvas.getContext("2d", { alpha: false });
  const middle = (words, y, font, color, width = W - 90, gap = 1.3) => { x.textAlign = "center"; x.fillStyle = color; const rows = lines(x, words, font, width), size = parseInt(font.match(/(\d+)px/)[1], 10); rows.forEach((r, i) => x.fillText(r, W / 2, y + i * size * gap)); return y + rows.length * size * gap; };
  const lamp = () => { x.fillStyle = "#3b0d1c"; x.fillRect(0, 0, W, H); const g = x.createRadialGradient(W / 2, 620, 0, W / 2, 620, 760); g.addColorStop(0, "#fff1c0"); g.addColorStop(0.55, "#e9b860"); g.addColorStop(1, "rgba(59,13,28,0)"); x.fillStyle = g; x.fillRect(0, 0, W, H); };
  const cast = story.characters.slice(0, 5), small = (r) => ["girl", "boy"].includes(r);
  const row = (T, height, ground) => cast.forEach((c, i) => puppet(x, cut.get(c.role), W * (i + 0.5) / cast.length * 0.9 + W * 0.05, ground, height * (small(c.role) ? 0.72 : 1), { flip: i < cast.length / 2 ? 1 : -1, swing: -0.3 + 0.3 * sin(T * 3 + i), nod: 0.07 * sin(T * 2 + i), lean: 0.03 * sin(T * 2.4 + i), hop: 8 * Math.abs(sin(T * 2.6 + i)), shut: blink(T, i) }));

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
    if (line.place) place(s, T); else { x.save(); x.translate(0, -140); lamp(); x.restore(); }
    const last = shots[s.i - 1], gone = s.since === s.at && last?.line.place && line.place ? (T - s.at) / 0.8 : 1; // The old place is pulled away like a painted cloth.
    if (gone < 1) { x.save(); x.translate(-ease(gone) * W * 1.1, 0); x.beginPath(); x.rect(-20, -40, W + 40, PICTURE + 80); x.clip(); place(last, s.at); x.fillStyle = "#c4123a"; x.fillRect(W + 8, -40, 12, PICTURE + 80); x.restore(); }
    // The one who speaks stands in the light. The people the words are about are there too, with what they hold.
    const dark = line.time === "night" ? 0.45 : 0.25, strong = ["angry", "shout", "fear"].includes(line.emotion), open = openAt(loud[s.i], T - s.at - 0.1), arrive = 1 - ease((T - s.at) / 0.45);
    const others = [...new Set([...s.scene.seen, ...[...s.scene.cast].reverse()])].filter((id) => id !== line.character && id !== "narrator" && role.has(id)).slice(0, 2);
    const here = story.characters.map((c) => c.id).filter((id) => id === line.character || others.includes(id)), n = here.length, big = [560, 560, 540, 460][n];
    const hold = here.map((id) => placed(s.scene.things, id).map((q) => ({ ...q, img: art.get(q.name) }))), room = here.map((_, i) => 1 + (hold[i].some((q) => q.ground && q.name !== "milk") ? 0.45 : 0)), all = room.reduce((p, q) => p + q, 0); let left = 0;
    here.map((id, i) => {
      const me = role.get(id), young = small(me), on = id === line.character, flip = !s.scene.run && n > 1 && i >= n / 2 ? -1 : 1, extra = room[i] - 1, runs = s.scene.run && id !== "narrator", held = hold[i].some((q) => !q.ground);
      const at = W * (0.05 + (0.9 * (left + 0.5 + (flip < 0 ? extra : 0))) / all); left += room[i];
      return { on, run: () => puppet(x, cut.get(me), at - (on ? flip * 90 * arrive : 0), PICTURE - 34, big * (young ? 0.74 : 1), { flip, things: hold[i], beat: T, grow: young ? 1.3 : 1, shade: on || (line.character === "narrator" && s.scene.seen.includes(id)) ? 0 : dark, shut: blink(T, i + s.i), open: on ? open : 0,
        swing: held ? -0.12 + 0.1 * sin(T * 1.9) : on ? -0.3 - 0.35 * open + (strong ? 0.36 : 0.3) * sin(T * (strong ? 8 : 3.6)) : 0.02 + 0.14 * sin(T * 2 + i), nod: on ? 0.08 * sin(T * (strong ? 7 : 3.9)) - 0.06 * open : 0.06 * sin(T * 1.7 + i),
        lean: runs ? flip * (0.1 + 0.05 * sin(T * 10)) : on ? 0.045 * sin(T * (strong ? 5 : 2.7)) : 0.025 * sin(T * 1.9 + i), hop: (runs ? 22 * Math.abs(sin(T * 10)) : 0) + (on ? 12 * open + 26 * sin(Math.PI * arrive) : 0) }) };
    }).sort((p, q) => p.on - q.on).forEach((q) => q.run());
    x.restore();
    const v = x.createLinearGradient(0, PICTURE - 90, 0, PICTURE); v.addColorStop(0, "rgba(29,6,14,0)"); v.addColorStop(1, "#1d060e"); x.fillStyle = v; x.fillRect(0, PICTURE - 90, W, 90);
    const native = story.language !== "en-IN" && line.plain, long = line.text.length > 110, y = middle(line.text, PICTURE + 44, `600 ${long ? 33 : 40}px ${face}`, "#ffe3a3", W - 60, 1.32);
    if (native) middle(line.plain, y + 8, `400 ${long ? 25 : 28}px ${plainFace}`, "#fff", W - 70, 1.28);
    if (T - s.since < 0.4 && s.since === s.at && !(last?.line.place && line.place)) { x.fillStyle = `rgba(29,6,14,${1 - (T - s.at) / 0.4})`; x.fillRect(0, 0, W, PICTURE); }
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

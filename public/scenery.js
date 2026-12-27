// Paints the place behind the puppets: a rainy station, a home by lamplight, a village by day.
// It shows only what the memory says. A line with no known place is played on the plain cloth.
export const PLACES = ["home", "village", "road", "station", "school", "temple", "sea", "market", "field"];
const G = 700; // The ground, in drawing units. Everything stands on it.
const { sin, cos, abs, floor, min, max, PI } = Math;
const pick = (i) => { const v = sin(i * 127.1) * 43758.5453; return v - floor(v); }; // The same "random" value every time.
// Some devices ask for less motion. There the scene moves slowly, and only while the play runs: the visitor pressed Play to see it.
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
let moved = 0, last = 0;
const calmTime = () => { const now = performance.now(); if (canvas.closest(".playing")) moved += min(100, now - last) / 1600; last = now; return moved; };
let x; // The canvas being painted.

const rect = (a, b, w, h, f) => { x.fillStyle = f; x.fillRect(a, b, w, h); };
const circle = (a, b, r, f) => { x.fillStyle = f; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
const shape = (points, f) => { x.fillStyle = f; x.beginPath(); points.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.fill(); };
const fade = (y0, y1, ...colors) => { const g = x.createLinearGradient(0, y0, 0, y1); colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c)); return g; };
const glow = (a, b, r, color, strength = 1) => {
  const g = x.createRadialGradient(a, b, 0, a, b, r);
  g.addColorStop(0, `rgba(${color},${0.6 * strength})`); g.addColorStop(0.4, `rgba(${color},${0.22 * strength})`); g.addColorStop(1, `rgba(${color},0)`);
  x.globalCompositeOperation = "lighter"; x.fillStyle = g; x.fillRect(a - r, b - r, 2 * r, 2 * r); x.globalCompositeOperation = "source-over";
};
const LAMP = "255,186,96";
const MOOD = {
  day: { sky: ["#8fd0e8", "#cdeaf0", "#fff0c4"], hill: "#8fbf8a", ground: ["#d9b878", "#b98d50"], tree: "#3f7a46", wall: 1 },
  evening: { sky: ["#54306b", "#d4633f", "#ffc46b"], hill: "#7a3f55", ground: ["#8a5038", "#542c28"], tree: "#3a1f33", wall: 0.82 },
  night: { sky: ["#0c1636", "#1c2d5c", "#3a4a7c"], hill: "#16234a", ground: ["#2c3655", "#111a33"], tree: "#0e1732", wall: 0.55 },
};

function outside(m, scene, t) {
  rect(-1600, -900, 3200, 1700, fade(-40, G, ...m.sky));
  const rain = scene.weather === "rain";
  if (scene.time === "night" && !rain) { for (let i = 0; i < 60; i++) { x.globalAlpha = 0.4 + 0.5 * abs(sin(t + i)); circle(pick(i) * 2400 - 1200, pick(i + 70) * 330 - 60, 1.8, "#fff6d8"); } x.globalAlpha = 1; circle(430, 90, 38, "#fff1c4"); glow(430, 90, 190, "255,241,196", 0.5); }
  if (scene.time !== "night" && !rain) { const y = scene.time === "day" ? 90 : 430; circle(430, y, 46, "#ffe9a0"); glow(430, y, 280, "255,220,130", 0.7); }
  for (let i = 0; i < (rain ? 11 : 5); i++) { x.globalAlpha = rain ? 0.4 : 0.35; x.fillStyle = scene.time === "night" ? "#53618f" : rain ? "#76879c" : "#fff"; x.beginPath(); x.ellipse(((i * 331 + t * 7) % 2600) - 1300, 50 + pick(i) * 150, 170, 28 + pick(i + 9) * 22, 0, 0, 7); x.fill(); } x.globalAlpha = 1;
  x.fillStyle = m.hill; x.beginPath(); x.moveTo(-1600, G); for (let i = 0; i <= 32; i++) { const a = -1600 + i * 100; const b = a + (scene.scroll ?? 0) * 0.25; x.lineTo(a, G - 150 - 60 * sin(b * 0.0031) - 34 * sin(b * 0.0083 + 2)); } x.lineTo(1600, G); x.fill();
  rect(-1600, G - 6, 3200, 700, fade(G, G + 160, ...m.ground));
}
function palm(a, h, color, t) {
  const top = a + h * 0.08, sway = sin(t * 0.8 + a) * 0.04; x.strokeStyle = color; x.lineCap = "round";
  x.lineWidth = h * 0.035; x.beginPath(); x.moveTo(a, G + 6); x.quadraticCurveTo(a, G - h * 0.5, top, G - h); x.stroke(); x.lineWidth = h * 0.03;
  for (let k = 0; k < 7; k++) { const q = -2.9 + k * 0.45 + sway; x.beginPath(); x.moveTo(top, G - h); x.quadraticCurveTo(top + cos(q) * h * 0.22, G - h + sin(q) * h * 0.25, top + cos(q) * h * 0.4, G - h + sin(q) * h * 0.1 + h * 0.1); x.stroke(); }
}
function hut(a, s, lit) {
  rect(a - 90 * s, G - 130 * s, 180 * s, 130 * s, "#b56a42"); rect(a - 90 * s, G - 22 * s, 180 * s, 22 * s, "#f1dfba"); rect(a - 22 * s, G - 92 * s, 44 * s, 92 * s, lit ? "#ffcf74" : "#5a2c20");
  shape([[a - 128 * s, G - 118 * s], [a, G - 232 * s], [a + 128 * s, G - 118 * s]], "#8a5a2c"); if (lit) glow(a, G - 50 * s, 170 * s, LAMP);
}
// When someone runs, the place passes by them. What leaves on the left comes back on the right.
const roll = (a, scene, span = 2530) => ((((a - (scene.scroll ?? 0) + span / 2) % span) + span) % span) - span / 2;
const PAINT = {
  home(m, scene, t) {
    const dark = scene.time !== "day"; rect(-1600, -900, 3200, 1600, fade(0, G, "#b8623c", "#d98a50"));
    for (let i = 0; i < 42; i++) circle(-1640 + i * 80, 262, 4.5, "#ffe6ae"); rect(-1600, 274, 3200, 6, "#8a4430"); rect(-1600, G - 6, 3200, 700, fade(G, G + 150, "#8c4a32", "#5a2a22"));
    const a = 330, b = 170; rect(a - 14, b - 14, 248, 258, "#5a2c20"); rect(a, b, 220, 230, fade(b, b + 230, ...m.sky)); if (scene.weather === "rain") drops(t, a, b, 220, 230, 30);
    rect(a + 106, b, 8, 230, "#5a2c20"); rect(a, b + 110, 220, 8, "#5a2c20"); rect(-650, G - 190, 260, 14, "#5a2c20"); for (const q of [-620, -555, -490, -425]) { x.fillStyle = "#e0ad52"; x.beginPath(); x.ellipse(q, G - 214, 24, 25, 0, 0, 7); x.fill(); rect(q - 15, G - 245, 30, 8, "#a8702c"); } rect(-645, G - 176, 12, 176, "#5a2c20"); rect(-407, G - 176, 12, 176, "#5a2c20");
    if (dark) { rect(-1600, -900, 3200, 2300, scene.time === "night" ? "rgba(24,10,40,.5)" : "rgba(60,16,30,.25)"); x.strokeStyle = "#2a120e"; x.lineWidth = 4; x.beginPath(); x.moveTo(-120, -300); x.lineTo(-120, 150); x.stroke(); shape([[-160, 180], [-80, 180], [-102, 150], [-138, 150]], "#2a120e"); rect(-138, 180, 36, 42, "#ffe08c"); glow(-120, 205, 620, LAMP, 1.15 + (0.06 * sin(t * 9))); }
  },
  village(m, scene, t) { outside(m, scene, t); palm(roll(-560, scene), 330, m.tree, t); palm(roll(610, scene), 370, m.tree, t); hut(roll(-330, scene), 1.25, scene.time !== "day"); hut(roll(420, scene), 1, scene.time !== "day"); },
  road(m, scene, t) { outside(m, scene, t); for (let i = -5; i < 6; i++) palm(roll(i * 230 + pick(i + 9) * 90, scene), 270 + pick(i + 5) * 130, m.tree, t); if (scene.run) { rect(-1600, G - 2, 3200, 60, scene.time === "night" ? "#46517a" : "#e6cc98"); for (let i = -5; i < 6; i++) { const a = roll(i * 230 + 60, scene); rect(a, G + 24, 90, 6, scene.time === "night" ? "#6a76a4" : "#c4a468"); } } else shape([[-240, G + 260], [240, G + 260], [46, G - 4], [-46, G - 4]], scene.time === "night" ? "#46517a" : "#e6cc98"); },
  station(m, scene, t) {
    outside(m, scene, t); const lit = scene.time !== "day"; palm(-760, 340, m.tree, t); palm(700, 350, m.tree, t);
    rect(-640, G - 270, 700, 270, "#a8623f"); shape([[-690, G - 266], [-570, G - 360], [-10, G - 360], [120, G - 266]], "#6b2c3a"); for (let i = 0; i < 15; i++) shape([[-690 + i * 54, G - 266], [-636 + i * 54, G - 266], [-663 + i * 54, G - 240]], i % 2 ? "#c4123a" : "#f4e4bc");
    for (const a of [-570, -360, -150]) { rect(a, G - 196, 110, 130, "#4a2520"); rect(a + 8, G - 188, 94, 114, lit ? "#ffd06e" : "#bfe0e4"); rect(a + 51, G - 188, 6, 114, "#4a2520"); if (lit) glow(a + 55, G - 130, 190, LAMP, 0.9); }
    circle(-290, G - 314, 29, "#3a1c20"); circle(-290, G - 314, 24, "#fff1c4"); x.strokeStyle = "#2a0a14"; x.lineWidth = 4; x.beginPath(); x.moveTo(-290, G - 332); x.lineTo(-290, G - 314); x.lineTo(-278, G - 307); x.stroke();
    const k = 1 - (1 - min(1, t / 9)) ** 3, a = 1300 - k * 1130, y = G - 4; // A steam train comes in and stops.
    rect(a, y - 150, 250, 100, "#1d1a26"); rect(a + 230, y - 196, 150, 146, "#262230"); rect(a + 256, y - 176, 44, 46, "#ffd06e"); rect(a + 318, y - 176, 44, 46, "#ffd06e"); rect(a + 34, y - 206, 32, 60, "#1d1a26"); circle(a + 6, y - 100, 46, "#262230"); circle(a - 6, y - 100, 18, "#fff6d8");
    for (let j = 0; j < 3; j++) { const o = a + 396 + j * 420; rect(o, y - 184, 404, 134, "#7a2838"); rect(o, y - 116, 404, 8, "#d9a852"); for (let i = 0; i < 5; i++) rect(o + 26 + i * 74, y - 166, 46, 42, lit ? "#ffd06e" : "#d6eef0"); for (const q of [60, 130, 280, 350]) circle(o + q, y - 28, 24, "#33303c"); }
    for (let i = 0; i < 4; i++) { const q = a + 50 + i * 84; circle(q, y - 30, 28, "#33303c"); x.strokeStyle = "#857e8c"; x.lineWidth = 4; for (let n = 0; n < 4; n++) { const r = a * 0.035 + n * 0.785; x.beginPath(); x.moveTo(q - cos(r) * 24, y - 30 - sin(r) * 24); x.lineTo(q + cos(r) * 24, y - 30 + sin(r) * 24); x.stroke(); } }
    for (let i = 0; i < 9; i++) { const p = (t * 0.3 + i / 9) % 1; glow(a + 50 + p * 170, y - 220 - p * 170, 26 + p * 90, "205,214,236", (1 - p) * 0.75); } if (lit) glow(a - 10, y - 100, 380, "255,226,170", 1.1);
  },
  school(m, scene, t) {
    outside(m, scene, t); palm(620, 340, m.tree, t); rect(-560, G - 230, 820, 230, "#ecc678"); shape([[-600, G - 226], [-500, G - 312], [200, G - 312], [300, G - 226]], "#a8452e"); rect(-560, G - 40, 820, 40, "#a8452e");
    for (const a of [-500, -330, 70, 180]) { rect(a, G - 170, 60, 80, "#5a3826"); rect(a + 6, G - 164, 48, 68, scene.time === "day" ? "#bfe0e4" : "#ffd06e"); } rect(-190, G - 170, 170, 96, "#5a3826"); rect(-182, G - 162, 154, 80, "#1f4a3c"); x.strokeStyle = "#e6f0e4"; x.lineWidth = 3; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(-168, G - 144 + i * 20); x.lineTo(-168 + 90 + pick(i) * 36, G - 144 + i * 20); x.stroke(); }
    x.strokeStyle = "#5a3826"; x.lineWidth = 6; x.beginPath(); x.moveTo(410, G); x.lineTo(410, G - 330); x.stroke(); const w = sin(t * 3) * 6; ["#f08a2c", "#fff", "#2f8a4a"].forEach((c, i) => shape([[413, G - 328 + i * 20], [503, G - 328 + i * 20 + w], [503, G - 308 + i * 20 + w], [413, G - 308 + i * 20]], c));
  },
  temple(m, scene, t) {
    outside(m, scene, t); palm(-650, 330, m.tree, t); for (let i = 0; i < 6; i++) { const w = 330 - i * 44; rect(-w / 2, G - 150 - i * 52, w, 50, i % 2 ? "#d9843c" : "#e8a850"); for (let n = 0; n < 6 - i; n++) circle(-w / 2 + (w / (6 - i)) * (n + 0.5), G - 126 - i * 52, 9, i % 2 ? "#8a2c3a" : "#0d6b5c"); }
    x.fillStyle = "#e8a850"; x.beginPath(); x.ellipse(0, G - 412, 56, 26, 0, PI, 0); x.fill(); for (const a of [-30, 0, 30]) rect(a - 4, G - 456, 8, 24, "#ffe08c"); rect(-240, G - 104, 480, 104, "#c9743a"); rect(-46, G - 92, 92, 92, "#3a1620");
    for (let i = 0; i < 11; i++) { const a = -450 + i * 90; circle(a, G - 2, 8, "#8a4a28"); circle(a, G - 14, 4, "#ffe08c"); if (scene.time !== "day") glow(a, G - 14, 62, LAMP, 1.1 + (0.25 * sin(t * 8 + i))); } if (scene.time !== "day") glow(0, G - 50, 230, LAMP);
  },
  sea(m, scene, t) {
    outside(m, scene, t); const n = scene.time === "night"; for (let i = 0; i < 5; i++) { x.fillStyle = n ? ["#1d3566", "#24407a", "#2b4b8a", "#24407a", "#1d3566"][i] : ["#2f8fa8", "#3aa0b6", "#4ab0c2", "#5cbfcc", "#8fdadf"][i]; x.beginPath(); x.moveTo(-1300, G + 20); for (let a = -1300; a <= 1300; a += 26) x.lineTo(a, G - 170 + i * 32 + sin(a * 0.02 + (t) * (0.8 + i * 0.2) + i) * 7); x.lineTo(1300, G + 20); x.fill(); }
    const b = sin(t) * 6; shape([[-400, G - 176 + b], [-200, G - 176 + b], [-236, G - 134 + b], [-364, G - 134 + b]], "#8a2c3a"); shape([[-300, G - 184 + b], [-300, G - 330 + b], [-206, G - 194 + b]], "#fff1c4"); rect(-1600, G - 14, 3200, 700, n ? "#4a4a66" : "#efd293"); palm(600, 380, m.tree, t);
  },
  market(m, scene, t) {
    outside(m, scene, t); const lit = scene.time !== "day"; [-560, -240, 90, 410].forEach((a, i) => { rect(a, G - 220, 10, 220, "#5a3020"); rect(a + 230, G - 220, 10, 220, "#5a3020"); rect(a, G - 92, 240, 92, "#9a5a34"); for (let n = 0; n < 6; n++) shape([[a - 12 + n * 44, G - 262], [a + 32 + n * 44, G - 262], [a + 32 + n * 44, G - 204], [a + 10 + n * 44, G - 190], [a - 12 + n * 44, G - 204]], n % 2 ? "#fff1c4" : ["#c4123a", "#0d6b5c", "#d9731a", "#1f4f8a"][i]);
      for (let n = 0; n < 9; n++) circle(a + 26 + n * 24, G - 100 - (n % 2) * 12, 14, [["#e8662c", "#f0a03c"], ["#6aa03c", "#96bf4a"], ["#f2c230", "#e8a020"], ["#b83250", "#7a3a8a"]][i][n % 2]); if (lit) glow(a + 120, G - 160, 210, LAMP); });
  },
  field(m, scene, t) {
    outside(m, scene, t); const n = scene.time === "night"; for (let r = 0; r < 4; r++) { x.strokeStyle = n ? ["#1f4038", "#234a40", "#28564a", "#2e6254"][r] : ["#5f9a3c", "#74ad44", "#8abf50", "#a2cf60"][r]; x.lineWidth = 5; for (let i = 0; i < 80; i++) { const a = -1200 + i * 30 + (r % 2) * 15 - ((scene.scroll ?? 0) % 30), w = sin(t * 1.6 + a * 0.02) * 7; x.beginPath(); x.moveTo(a, G + r * 14); x.quadraticCurveTo(a, G - 26 + r * 12, a + 8 + w, G - 46 + r * 12); x.stroke(); } } palm(roll(-600, scene), 340, m.tree, t); hut(roll(520, scene), 0.9, scene.time !== "day");
  },
};
function drops(t, a, b, w, h, count) {
  x.strokeStyle = "#dbe5ff"; for (let i = 0; i < count; i++) { const d = 0.5 + pick(i) * 0.8, k = (t * (1.2 + d * 0.6) + pick(i + 2)) % 1, y = b + k * (h - 30), q = a + 8 + pick(i + 5) * (w - 12); x.globalAlpha = 0.5 * d; x.lineWidth = 1 + d; x.beginPath(); x.moveTo(q, y); x.lineTo(q - 5, y + 28 * d); x.stroke(); } x.globalAlpha = 1;
}

// Paints a place into any picture, "t" seconds after the scene began. Used by the film and the storybook.
// "view" is the camera: how far it looks to the side, how close it is, and how far a runner has come.
export const camera = (i, t) => ({ side: [-40, 170, -150, 110, -200, 60][i % 6] + 70 * sin(t * 0.22 + i), close: [1.04, 1.2, 1.1, 1.26, 1.14, 1.3][i % 6] + 0.05 * sin(t * 0.17 + i * 2) });
export const SPEED = 260;
export function paintPlace(context, line, t, w, h, { side = 0, close = 1, run = false, scroll = 0 } = {}) {
  const before = x, z = max(h / 560, w / 1500), s = { place: line.place, time: MOOD[line.time] ? line.time : "day", weather: line.weather, run, scroll };
  x = context; x.save(); x.translate(w / 2, h - 14); x.scale(z * close, z * close); x.translate(-side, -G); PAINT[s.place](MOOD[s.time], s, t); x.restore();
  if (s.weather === "rain" && s.place !== "home") drops(t, 0, -20, w, h + 30, 150);
  x = before;
}
export function picture(line, w = 1000, h = 520) {
  const c = Object.assign(document.createElement("canvas"), { width: w, height: h });
  paintPlace(c.getContext("2d"), line, 20, w, h); return c.toDataURL("image/jpeg", 0.88);
}
export const known = (line) => PLACES.includes(line?.place);
const same = (a, b) => a?.place === b?.place && a?.time === b?.time && a?.weather === b?.weather;
let canvas, old, scene = null, since = 0, frame = 0, floor0 = 0, actor = null, shot = 0, eye = null, running = false, runFrom = 0, changed = 0;
const been = new Set(); // A place we return to is as we left it: the train has already come in.

// Shows the place of this line, or the plain cloth when there is none. "bottom" is the height of the caption.
export function showPlace(cloth, line, bottom = 0, speaker = null, index = 0, run = false) {
  canvas ??= Object.assign(document.createElement("canvas"), { className: "place", ariaHidden: "true" });
  if (!canvas.isConnected) cloth.prepend(canvas);
  const next = known(line) ? { place: line.place, time: MOOD[line.time] ? line.time : "day", weather: line.weather === "rain" ? "rain" : "clear" } : null;
  floor0 = bottom; actor = speaker; shot = index;
  if (!same(next, scene)) {
    if (scene && next && canvas.width) { old ??= document.createElement("canvas"); old.width = canvas.width; old.height = canvas.height; old.getContext("2d").drawImage(canvas, 0, 0); changed = performance.now(); } else changed = 0;
    const start = next && been.has(next.place) ? 20 : 0; since = performance.now() - start * 1000; moved = start; last = performance.now();
    scene = next; eye = null; running = false; if (scene) been.add(scene.place); else been.clear();
  }
  if (run && !running) runFrom = time(); running = run;
  canvas.hidden = !scene; cloth.classList.toggle("scenic", Boolean(scene)); cloth.classList.toggle("dark", Boolean(scene) && scene.time === "night");
  cancelAnimationFrame(frame); if (scene) paint();
}
const time = () => (calm ? calmTime() : (performance.now() - since) / 1000);
function paint() {
  const w = canvas.clientWidth, h = canvas.clientHeight, dpr = min(1.5, devicePixelRatio || 1);
  if (w && h) {
    if (canvas.width !== floor(w * dpr) || canvas.height !== floor(h * dpr)) { canvas.width = floor(w * dpr); canvas.height = floor(h * dpr); }
    x = canvas.getContext("2d"); const t = time(), area = max(120, h - floor0), z = max(area / 560, w / 1500);
    // Every line has its own view, and the camera glides from one to the next.
    const to = camera(shot, t); eye ??= to; eye = { side: eye.side + (to.side - eye.side) * 0.05, close: eye.close + (to.close - eye.close) * 0.05 }; const q = z * eye.close * dpr;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, canvas.width, canvas.height); x.setTransform(q, 0, 0, q, (w / 2) * dpr - eye.side * q, (area - 14) * dpr - G * q);
    PAINT[scene.place](MOOD[scene.time], { ...scene, run: running, scroll: running ? (t - runFrom) * SPEED : 0 }, t);
    x.setTransform(dpr, 0, 0, dpr, 0, 0); if (scene.weather === "rain" && scene.place !== "home") { rect(0, 0, w, h, "rgba(20,30,60,.16)"); drops(t, 0, -20, w, area + 30, floor(w / 6)); }
    if (actor && scene.time !== "day") { const a = actor.getBoundingClientRect(), c = canvas.getBoundingClientRect(); glow(a.left + a.width / 2 - c.left, a.top + a.height * 0.45 - c.top, a.height * 0.85, "255,206,130", 0.75); }
  }
  // The old place is pulled away like a painted cloth. With less motion, it fades.
  const gone = changed ? (performance.now() - changed) / 900 : 1;
  if (w && gone < 1) { const e = gone * gone * (3 - 2 * gone); x.setTransform(1, 0, 0, 1, 0, 0); if (calm) x.globalAlpha = 1 - e; x.drawImage(old, calm ? 0 : -e * canvas.width, 0); x.globalAlpha = 1; if (!calm) rect((1 - e) * canvas.width - 8, 0, 10, canvas.height, "#c4123a"); }
  frame = requestAnimationFrame(paint);
}

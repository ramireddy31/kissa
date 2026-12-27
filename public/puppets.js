// Leather shadow puppets, drawn from a few parts. Holes let the lamplight through.
const LOOK = {
  narrator: { main: "#0d6b5c", trim: "#c4123a", hair: "#2a0a14", turban: true, dhoti: true },
  elder_woman: { main: "#c4123a", trim: "#0d6b5c", hair: "#8b7b78", bun: true },
  elder_man: { main: "#a5521a", trim: "#0d6b5c", hair: "#8b7b78", beard: true, dhoti: true },
  woman: { main: "#8a1a5c", trim: "#d9731a", hair: "#2a0a14", bun: true },
  man: { main: "#1f4f8a", trim: "#c4123a", hair: "#2a0a14", moustache: true, dhoti: true },
  girl: { main: "#d9531a", trim: "#8a1a5c", hair: "#2a0a14", plait: true, young: true },
  boy: { main: "#2b7a3d", trim: "#d9531a", hair: "#2a0a14", dhoti: true, young: true },
};
const HOLE = "#fff1c4";
const dots = (points, r = 2.2) => points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${HOLE}"/>`).join("");
const arc = (y, n, x0, x1, dip) => Array.from({ length: n }, (_, i) => {
  const t = i / (n - 1);
  return [x0 + (x1 - x0) * t, y + dip * 4 * t * (1 - t)];
});

function draw(role) {
  const k = LOOK[role] ?? LOOK.woman;
  const skin = "#7a3320";
  const lower = k.dhoti
    ? `<path d="M40 142Q30 190 36 226L58 226 64 176 74 226 96 226Q100 184 86 142Z" fill="${k.trim}"/>${dots(arc(214, 3, 40, 54, 0))}${dots(arc(214, 3, 78, 92, 0))}`
    : `<path d="M42 138Q18 196 20 228L108 228Q108 190 86 138Z" fill="${k.main}"/><path d="M21 212L108 212 108 228 20 228Z" fill="${k.trim}"/>${dots(arc(220, 9, 27, 101, 0), 2.6)}${dots(arc(180, 6, 36, 92, 5))}`;
  return `<svg viewBox="0 0 130 240" preserveAspectRatio="xMidYMax meet">
  <path d="M46 226h16v8H42zM76 226h22l4 8H76z" fill="${skin}"/>
  ${lower}
  <path d="M44 88Q64 80 84 90L90 146Q64 156 38 144Z" fill="${k.main}"/>
  ${k.dhoti ? "" : `<path d="M46 88Q80 104 90 146L78 151Q70 112 40 98Z" fill="${k.trim}"/>`}
  ${dots(arc(128, 5, 47, 80, 3))}${dots(arc(96, 5, 50, 78, 8), 1.8)}
  <g class="head">
    ${k.plait ? `<path d="M46 40Q26 62 34 104L42 104Q40 70 56 56Z" fill="${k.hair}"/><circle cx="38" cy="106" r="6" fill="${k.trim}"/>` : ""}
    ${k.bun ? `<circle cx="38" cy="50" r="14" fill="${k.hair}"/>${dots([[31, 46], [32, 54], [39, 41], [39, 59]], 2)}` : ""}
    <path d="M56 70L55 92 76 92 75 74Z" fill="${skin}"/>
    <path d="M48 48Q48 24 70 24 88 26 88 42L97 54 89 58Q90 62 87 64 90 68 86 72 82 80 68 78 50 74 48 48Z" fill="${skin}"/>
    <path d="M45 56Q40 20 70 18 86 18 89 36 76 32 66 38 60 46 58 60Z" fill="${k.hair}"/>
    ${k.turban ? `<path d="M40 38Q42 8 70 8 96 10 93 36 66 26 40 38Z" fill="${k.trim}"/>${dots(arc(28, 6, 48, 86, -4))}<path d="M66 9L74-6 80 10Z" fill="${k.main}"/>` : ""}
    ${k.beard ? `<path d="M60 62Q66 68 88 65 88 84 74 92 58 86 58 62Z" fill="${k.hair}"/>` : ""}
    ${k.moustache ? `<path d="M74 63Q84 58 93 64 84 68 74 63Z" fill="${k.hair}"/>` : ""}
    <path d="M70 46Q78 39 87 46 79 52 70 46Z" fill="${HOLE}"/><circle cx="80" cy="46" r="2.8" fill="#2a0a14"/>
    ${k.dhoti ? "" : `<circle cx="57" cy="64" r="4.5" fill="${HOLE}"/><circle cx="57" cy="64" r="2" fill="${k.trim}"/><circle cx="86" cy="36" r="2.6" fill="${k.trim}"/>`}
  </g>
  <g class="arm"><path d="M54 94Q66 90 72 100L88 122 110 112 114 119 88 136 80 134 58 110Z" fill="${skin}"/><path d="M52 92Q68 86 74 102L78 109 62 118Q50 106 52 92Z" fill="${k.main}"/><path d="M108 111L122 103 124 107 117 112 125 113 124 117 112 121Z" fill="${skin}"/><path d="M99 115L105 125 102 127 95 118Z" fill="${HOLE}"/></g>
</svg>`;
}

export const drawPuppet = draw;
export function showPuppets(stage, characters) {
  stage.replaceChildren(...characters.slice(0, 6).map((c, i) => {
    const el = document.createElement("div");
    el.className = `puppet${LOOK[c.role]?.young ? " young" : ""}${i >= characters.length / 2 ? " left" : ""}`;
    el.dataset.id = c.id;
    el.innerHTML = draw(c.role); // Only our own drawing: no story text goes in here.
    return el;
  }));
}
export function spotlight(stage, id, emotion) {
  for (const el of stage.children) {
    el.classList.remove("on", "shout", "angry", "sad", "whisper");
    if (el.dataset.id === id) el.classList.add("on", ...(["shout", "angry", "sad", "whisper"].includes(emotion) ? [emotion] : []));
  }
}

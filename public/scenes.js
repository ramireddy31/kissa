// The director of the play. It reads the English of every line and decides who is on stage, what they hold,
// and whether they run. It shows only what the words say, so nothing is added to the family's memory.
const CREAM = "#fff1c4";
const dot = (x, y, r = 2, f = CREAM) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const pet = (coat, dark, ear) => `<g class="wag"><path d="M17-14Q30-20 28-34" fill="none" stroke="${coat}" stroke-width="5" stroke-linecap="round"/></g>
<path d="M-12-3V-14M-5-3V-14M9-3V-14M16-3V-14" stroke="${dark}" stroke-width="5.5" stroke-linecap="round"/><ellipse cx="3" cy="-17" rx="18" ry="9.5" fill="${coat}"/><ellipse cx="-3" cy="-13" rx="9" ry="5" fill="${CREAM}"/>
<g class="look"><circle cx="-15" cy="-30" r="11" fill="${coat}"/><ellipse cx="-24" cy="-26" rx="7" ry="5" fill="${CREAM}"/><circle cx="-30" cy="-28" r="2.4" fill="#2a0a14"/><circle cx="-18" cy="-32" r="2.2" fill="#2a0a14"/><path d="M-26-22Q-25-15-21-21Z" fill="#d24a60"/>${ear}</g>`;

// Each thing is drawn around the hand that holds it, or around the spot where it stands.
export const THINGS = {
  umbrella: { words: /\bumbrella\b/i, art: `<g transform="translate(0 -12) rotate(14)"><path d="M0 12V-92" stroke="#2a0a14" stroke-width="3.5" stroke-linecap="round"/><path d="M0 12Q0 20 7 17" fill="none" stroke="#2a0a14" stroke-width="3.5"/><path d="M-62-84Q-48-130 0-132 48-130 62-84 46-94 31-84 16-94 0-84-16-94-31-84-46-94-62-84Z" fill="#c4123a"/><path d="M-31-84Q-24-126 0-132 24-126 31-84 16-94 0-84-16-94-31-84Z" fill="#f0a03c"/><path d="M0-132V-140" stroke="#2a0a14" stroke-width="3"/>${[-46, -20, 0, 20, 46].map((x) => dot(x, -103 - (46 - Math.abs(x)) * 0.28)).join("")}</g>` },
  lantern: { words: /\blantern\b/i, art: `<circle cy="24" r="44" fill="#ffc46b" opacity=".16"/><circle cy="24" r="28" fill="#ffd98a" opacity=".28"/><path d="M-8 10Q0-8 8 10" fill="none" stroke="#2a0a14" stroke-width="2.4"/><path d="M-9 10H9L6 5H-6Z" fill="#2a0a14"/><rect x="-8" y="10" width="16" height="24" rx="3" fill="#ffe9a0"/><path d="M0 14Q7 24 0 30-7 24 0 14Z" fill="#f08a2c"/><path d="M-10 34H10V39H-10Z" fill="#2a0a14"/>` },
  dog: { words: /\b(dog|puppy|puppies|pup)\b/i, ground: true, art: pet("#c98742", "#8a5526", `<path d="M-12-40Q-2-36-6-20-14-24-12-40Z" fill="#8a5526"/>`) },
  cat: { words: /\b(cat|kitten)\b/i, ground: true, art: pet("#9a94a2", "#6c6676", `<path d="M-22-38L-20-48-13-41ZM-12-41L-6-48-5-37Z" fill="#6c6676"/>`) },
  cow: { words: /\b(cow|calf)\b/i, ground: true, art: `<path d="M-24-4V-30M-12-4V-30M22-4V-30M34-4V-30" stroke="#cbbfb0" stroke-width="7" stroke-linecap="round"/><rect x="-32" y="-60" width="74" height="34" rx="14" fill="#f4ecdf"/><path d="M4-60Q22-62 24-48 12-38 4-60Z" fill="#8a5526"/><g class="wag"><path d="M41-52Q50-36 46-22" fill="none" stroke="#cbbfb0" stroke-width="4"/></g><g class="look"><path d="M-30-72Q-54-74-58-52-50-42-34-48Z" fill="#f4ecdf"/><path d="M-36-72Q-44-88-34-90M-46-72Q-58-84-50-90" fill="none" stroke="#8a5526" stroke-width="4"/><circle cx="-43" cy="-63" r="2.4" fill="#2a0a14"/><ellipse cx="-54" cy="-50" rx="6" ry="5" fill="#e0a090"/></g>` },
  milk: { words: /\bmilk\b/i, ground: true, art: `<path d="M-9-26H9L6 0H-6Z" fill="#dfe9f5" opacity=".75"/><path d="M-8-20H8L6-1H-6Z" fill="#fffaf0"/>` },
  letter: { words: /\b(letter|postcard|telegram)\b/i, art: `<g transform="rotate(-12)"><rect x="-4" y="-24" width="34" height="26" fill="#fffaf0"/><path d="M1-17H25M1-11H25M1-5H16" stroke="#6b5c52" stroke-width="2"/></g>` },
  book: { words: /\b(book|notebook|slate)\b/i, art: `<path d="M-6-22Q8-28 15-20 22-28 36-22V2Q22-4 15 4 8-4-6 2Z" fill="#fffaf0"/><path d="M15-20V4" stroke="#8a4a28" stroke-width="2"/><path d="M-1-15H10M-1-9H10M20-15H31M20-9H31" stroke="#6b5c52" stroke-width="1.6"/>` },
  kite: { words: /\bkites?\b/i, art: `<path d="M0 0Q14-44 30-86" fill="none" stroke="${CREAM}" stroke-width="1.6"/><g class="wag"><path d="M30-134L54-108 30-80 8-108Z" fill="#d9531a"/><path d="M30-134V-80M8-108H54" stroke="${CREAM}" stroke-width="2"/><path d="M30-80L24-70 36-66 28-56" fill="none" stroke="#0d6b5c" stroke-width="3"/></g>` },
  bicycle: { words: /\b(bicycle|cycle|bike)\b/i, ground: true, art: `<g fill="none" stroke="#2a0a14" stroke-width="3.5"><circle cx="-24" cy="-19" r="18"/><circle cx="30" cy="-19" r="18"/><path d="M-24-19L-12-48H18L30-19H2L-12-48M2-19L18-48M18-48L14-60H4M-12-48L-16-58"/></g><path d="M-24-60H-8" stroke="#c4123a" stroke-width="5" stroke-linecap="round"/>` },
  ball: { words: /\bball\b/i, ground: true, art: `<g class="bounce"><circle cy="-10" r="10" fill="#c4123a"/><path d="M-10-10H10" stroke="${CREAM}" stroke-width="2.5"/></g>` },
  radio: { words: /\b(radio|transistor)\b/i, ground: true, art: `<rect x="-24" y="-32" width="48" height="32" rx="4" fill="#8a4a28"/><circle cx="-9" cy="-16" r="10" fill="#2a0a14"/>${dot(12, -22, 4)}${dot(12, -9, 4)}<path d="M18-32L30-56" stroke="#2a0a14" stroke-width="2.5"/>` },
  flowers: { words: /\b(flowers?|garland|jasmine)\b/i, art: `<path d="M0 4L6-16M2 4L16-10M0 4L-6-14" stroke="#2f7a46" stroke-width="3"/>${dot(6, -20, 7, "#f0a03c")}${dot(18, -13, 7, "#fffaf0")}${dot(-7, -18, 7, "#d24a60")}` },
};
// Words that say something was not there: "We had no umbrella", "He didn't bring a lantern", "We ran out of milk".
// The search stays inside one part of the sentence, and "not only the dog" or "never let go of the lantern" still count as there.
const NOT = String.raw`(?:\b(?:no|without|not|never|cannot)\b|n['’]t\b)(?! only\b)`;
const NEAR = String.raw`(?:(?!\b(?:and|but|so|because|until|let go|drop|forget|forgot|forgotten|lose|lost|leave)\b)[^.!?,;]){0,20}`;
const NEVER_FORGOT = new RegExp(String.raw`${NOT} (?:forgot|forgotten)\b`, "gi"), NOT_RUNNING = new RegExp(String.raw`${NOT} (?:\w+ )?(?:ran|run|running|raced|rushed|hurried|chased)\b`, "gi");
const missing = (words, name) => new RegExp(String.raw`${NOT}${NEAR}${name.source}|\b(?:forgot|forgotten) (?:\w+ ){0,2}${name.source}|\bout of (?:\w+ )?${name.source}`, "i").test(words.replace(NEVER_FORGOT, ""));
const runs = (words) => /\b(?:ran|run|running|raced|rushed|hurried|chased)\b(?! (?:late|out of (?:\w+ )?(?:milk|money|food|rice|water|oil|petrol|time)\b))/i.test(words.replace(NOT_RUNNING, ""));
const HE = /^(father|dad|papa|he|him|his|himself|uncle|husband)$/, SHE = /^(mother|mom|mum|she|her|herself|aunt|wife)$/, OLD_HE = /^(grandfather|grandpa)$/, OLD_SHE = /^(grandmother|grandma)$/, ME = /^(i|me|us|we|myself)$/;

// What the audience sees during each line: { cast, seen, things: [{ name, by }], run }.
export function direct(story) {
  const people = story.characters.filter((c) => c.id !== "narrator"), teller = story.characters.find((c) => c.id === "narrator");
  const child = teller && people.find((c) => ["girl", "boy"].includes(c.role)); // The teller, when it happened.
  const role = (...roles) => people.find((c) => roles.includes(c.role) && c !== child);
  const who = (word) => (ME.test(word) ? child : OLD_HE.test(word) ? role("elder_man") : OLD_SHE.test(word) ? role("elder_woman") : HE.test(word) ? role("man", "elder_man", "boy") : SHE.test(word) ? role("woman", "elder_woman", "girl") : null)?.id;
  let scene = null, earlier = [];
  return story.lines.map((line, i) => {
    const words = line.plain || (story.language === "en-IN" ? line.text : ""), key = `${line.place}|${line.time}`, tells = line.character === "narrator";
    if (scene?.key !== key) { earlier = scene ? [...scene.cast].filter((id) => id !== "narrator") : []; scene = { key, cast: new Set(), things: [], run: false }; }
    const list = words.toLowerCase().match(/[a-z]+/g) ?? [], seen = new Set();
    const other = story.lines.slice(0, i).findLast((l) => l.character !== line.character && l.character !== "narrator")?.character;
    if (tells) { if (i) for (const w of list) { const id = who(w); if (id) seen.add(id); } if (/\b(us|we) (both|all)\b/i.test(words)) earlier.forEach((id) => seen.add(id)); }
    else { seen.add(line.character); if (/\byou\b/i.test(words)) { const id = child && child.id !== line.character ? child.id : other; if (id) seen.add(id); } }
    for (const [name, thing] of Object.entries(THINGS)) {
      const at = words.search(thing.words);
      if (at < 0 || missing(words, thing.words) || scene.things.some((t) => t.name === name)) continue;
      // The last person named before the thing has it: "I saw him, holding his umbrella".
      const before = (words.slice(0, at).toLowerCase().match(/[a-z]+/g) ?? []).reverse().map((w) => (!tells && /^(i|me|my)$/.test(w) ? line.character : w === "you" ? [...seen].find((id) => id !== line.character) : w === "my" ? child?.id : who(w))).find(Boolean);
      const by = before ?? (tells ? child?.id ?? "narrator" : line.character);
      scene.things.push({ name, by }); if (by !== "narrator") seen.add(by);
    }
    if (runs(words) && ["road", "village", "field"].includes(line.place)) scene.run = true;
    scene.cast.add(line.character); seen.forEach((id) => scene.cast.add(id));
    return { cast: [...scene.cast], seen: [...seen], things: [...scene.things], run: scene.run };
  });
}

// Where a thing is drawn on its puppet: in the hand, or on the ground in front.
export function placed(things, id) {
  const pets = things.find((t) => ["dog", "cat", "cow"].includes(t.name));
  const mine = things.filter((t) => (t.name === "milk" && pets ? pets.by : t.by) === id); let ground = 0;
  return mine.sort((a, b) => (a.name === "milk") - (b.name === "milk")).map(({ name }) => { const g = THINGS[name].ground; return { name, ground: Boolean(g), x: g ? (name === "milk" && pets ? 88 : 128 + 44 * ground++) : 113, y: g ? 234 : 110 }; });
}

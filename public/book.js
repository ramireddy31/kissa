// Lays out the family storybook, with the puppets and painted places of the play, ready to print.
import { t } from "./i18n.js";
import { showPuppets } from "./puppets.js";
import { picture } from "./scenery.js";

const make = (tag, className, text, lang) => { const el = document.createElement(tag); if (className) el.className = className; if (text) el.textContent = text; if (lang) el.lang = lang; return el; };
function scene(story, lines, all = false) {
  const box = make("div", "scene");
  const place = lines.find((l) => l.place);
  if (place) { const img = new Image(); img.src = picture(place); img.alt = ""; box.append(img); }
  const stage = make("div", "puppets"); box.append(stage);
  const seen = new Set(lines.map((l) => l.character)), cast = story.characters.filter((c) => all || seen.has(c.id));
  showPuppets(stage, cast.length > 1 ? cast.filter((c) => all || c.id !== "narrator") : cast); // The teller today was not there as she is now.
  return box;
}
export function layBook(root, story, book, second, names) {
  const [a, b] = [story.language, second], twice = a !== b;
  const pair = (words, other, tag = "p") => { const box = make("div", "pair"); box.append(make(tag, "", words, a)); if (twice && other) box.append(make("p", "second", other, b)); return box; };
  const page = (kind, ...parts) => { const el = make("section", `leaf ${kind}`); el.append(...parts); return el; };
  const cover = page("cover", scene(story, story.lines, true), make("h1", "", story.title, a), make("p", "by", story.teller ? t("A memory told by {name}", { name: story.teller }) : t("A family memory")), ...(story.sample ? [] : [pair(book.dedication, book.dedicationSecond)])); // The finished story is an example, not a family's own.
  const pages = book.pages.map((p, i) => page("", scene(story, story.lines.slice(p.first - 1, p.last)), pair(p.words, p.second), make("span", "number", String(i + 1))));
  const treasure = make("dl"); for (const w of book.treasure) { const row = make("div"); row.append(make("dt", "", w.word, a), make("dd", "say", w.say), make("dd", "", w.meaning, b)); treasure.append(row); }
  const asks = make("ol"); for (const q of book.questions) { const li = make("li"); li.append(pair(q.words, q.second), make("div", "answer")); asks.append(li); }
  const last = [page("treasure", make("h2", "", t("Word treasure")), treasure), page("asks", make("h2", "", t("Ask next time")), asks)];
  if (story.replies?.length) { const list = make("ul"); for (const r of story.replies.filter((r) => r.transcript).slice(0, 8)) { const li = make("li"); li.append(make("b", "", r.from || t("Family")), make("p", "", r.transcript)); list.append(li); } last.push(page("said", make("h2", "", t("What the family said")), list)); }
  last.at(-1).append(make("p", "made", t("Made with Kissa. The words were written by AI from the family's story.")));
  root.replaceChildren(cover, ...pages, ...last);
}

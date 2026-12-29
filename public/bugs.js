// Shows every problem from the bug hunt with its clips. The numbers come from bugs.json, which scripts/bug-report.mjs counts.
import { readable } from "/readable.js";

const make = (tag, text, cls) => Object.assign(document.createElement(tag), text === undefined ? {} : { textContent: text }, cls ? { className: cls } : {});
const player = (src) => Object.assign(make("audio"), { controls: true, preload: "none", src });
document.addEventListener("play", (e) => document.querySelectorAll("audio").forEach((a) => { if (a !== e.target) a.pause(); }), true);

const LANGUAGES = { "en-IN": "English", "hi-IN": "Hindi", "te-IN": "Telugu", "ta-IN": "Tamil", "kn-IN": "Kannada", "ml-IN": "Malayalam", "mr-IN": "Marathi", "bn-IN": "Bengali", "gu-IN": "Gujarati", "pa-IN": "Punjabi", "od-IN": "Odia" };
const pick = document.getElementById("language"), mine = document.getElementById("mine"), sends = document.getElementById("sends");
for (const [code, name] of Object.entries(LANGUAGES)) pick.append(new Option(name, code));
const show = () => { sends.textContent = readable(mine.value, pick.value); };
pick.addEventListener("change", show); mine.addEventListener("input", show); show();

const { total, bugs, acting } = await (await fetch("/bugs/bugs.json")).json();
document.getElementById("sum").append(` We found ${total.bugs} problems in ${total.readings} readings. ${total.fixed} are fixed inside Kissa, and ${total.right} of ${total.again} fixed lines came out right when we read them again.${total.planted ? ` We also planted ${total.planted} mistakes to test our own checking, and it caught ${total.caught}.` : ""}`);

function side(title, part, clip, cls) {
  const box = make("div", undefined, cls), sent = make("q", part.sent), heard = make("q", part.heard);
  box.append(make("p", title, "count"), make("p", "Sent:"), sent, player(clip), make("p", "Heard:"), heard, make("p", `Request ${part.request}`, "id"));
  return box;
}
function card(b) {
  const box = make("article", undefined, "bug");
  const count = make("p", "", "count");
  count.append(make("span", b.level, b.level), `, ${b.often ?? `wrong in ${b.wrong} of ${b.tried} readings, ${b.languages.length === 11 ? "in all 11 languages" : b.languages.join(", ")}`}`);
  box.append(make("h3", b.serious ? b.title : `${b.n}. ${b.title}`), count);
  return box;
}
for (const b of bugs) {
  const box = card(b), sides = make("div", undefined, "sides");
  sides.append(side("The bug", b, `/bugs/${b.n}-before.mp3`));
  if (b.after) sides.append(side("The fix in Kissa", b.after, `/bugs/${b.n}-after.mp3`, "fixed"));
  box.append(make("p", b.means), sides, make("p", `We suggest: ${b.ask}.`));
  document.getElementById(b.serious ? "serious" : "bugs").append(box);
}
for (const a of acting) {
  const box = card(a), more = make("p");
  more.append(`In Kissa: ${a.kissa}. `, Object.assign(make("a", "Hear it in the Voice Lab"), { href: "/lab#numbers" }));
  box.append(more, make("p", `Request ${a.requests[0]?.id ?? ""}`, "id"));
  document.getElementById("acting").append(box);
}

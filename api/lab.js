import { need, route } from "../lib/http.js";
import { isLanguage, LANGUAGES } from "../lib/languages.js";
import { keys, newId, write } from "../lib/store.js";
import { EMOTIONS } from "../lib/voices.js";

const MOST = 3000;
const SADDER = ["sad", "tears", "same"];
// One listener's answers fit in the name of their entry, so all results can be counted from a list of names.
//   ear/<language>~<1 if they speak it>~<what they heard for each feeling, as eight digits>~<id>~<which reading sounded sadder>

export const GET = route("lab-results", 30, async () => {
  const languages = {}, sadder = {};
  let listeners = 0, speakers = 0;
  for (const key of await keys("ear")) {
    const [language, speaks, guesses, , pick] = key.slice(4).split("~");
    if (!Object.hasOwn(LANGUAGES, language) || !/^[0-7]{8}$/.test(guesses)) continue;
    listeners++; if (speaks === "1") speakers++;
    const heard = (languages[language] ??= EMOTIONS.map(() => EMOTIONS.map(() => 0))); // heard[played][guessed]
    [...guesses].forEach((guess, played) => { heard[played][guess]++; });
    if (SADDER.includes(pick)) (sadder[language] ??= { sad: 0, tears: 0, same: 0 })[pick]++;
  }
  return { feelings: EMOTIONS, listeners, speakers, languages, sadder };
});

// Nothing about the listener is saved except whether they speak the language.
export const POST = route("lab", 6, async (request) => {
  const { language, speaks, guesses, sadder } = await request.json();
  need(isLanguage(language), "That language is not supported.");
  need(Array.isArray(guesses) && guesses.length === EMOTIONS.length && guesses.every((g) => EMOTIONS.includes(g)), "Some answers are missing.");
  need(sadder === undefined || SADDER.includes(sadder), "Some answers are missing.");
  need((await keys("ear")).length < MOST, "The test has all the listeners it can hold.");
  await write(`ear/${language}~${speaks === true ? 1 : 0}~${guesses.map((g) => EMOTIONS.indexOf(g)).join("")}~${newId()}${sadder ? `~${sadder}` : ""}`, 1);
  return { saved: true };
});

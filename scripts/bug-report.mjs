// Turns the bug hunt into docs/bugs.md and the page /bugs.html. A reading counts as wrong when Saaras heard the words in "wrong".
// Nothing is counted by hand. Use: node scripts/bug-report.mjs <folder with run-1, run-2 ...>
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { readable } from "../lib/readable.js";

const ZERO = { en: /two zero/, hi: /शून्य/, te: /సున్నా/, ta: /பூஜ்ஜியம்/, kn: /ಸೊನ್ನೆ/, ml: /പൂജ്യം/, mr: /शून्य/, bn: /শূন্য/, gu: /શૂન્ય/, pa: /ਸਿਫ਼ਰ/, od: /ଶୂନ୍ୟ/ };
export const BUGS = [
  { title: "A range is read digit by digit", level: "High", means: "“two zero two five people”, so 20 to 25 people sounds like a code", ask: "Read a number, a dash and a bigger number as “20 to 25”", lines: Object.fromEntries(Object.entries(ZERO).map(([l, wrong]) => [`${l}-range`, wrong])) },
  { title: "Marathi reads a year digit by digit", level: "High", means: "“one nine six five”. The same year inside a full date is read well", ask: "Read a four-digit year as a year in Marathi, as in Hindi", lines: { "mr-own-numerals": /एक नऊ सहा पाच/, "mr-year-fixed": /एक नऊ सहा पाच/, "mr-year-other": /एक नऊ सहा पाच/ } },
  { title: "A Tamil year with its ending is read digit by digit", level: "High", means: "“one nine six five”, for the usual way to write “in 1965”", ask: "Read the number before -ல் as a year", lines: { "ta-year": /ஒன்று ஒன்பது/ } },
  { title: "Telugu reads a full date with its slashes", level: "High", means: "“fifteen by zero eight by 1947”. The other ten languages say the month", ask: "Give Telugu the date reading that the other languages have", lines: { "te-date": /బై/ } },
  { title: "Capital letters turn words into other words", level: "High", means: "Saaras heard “lettuce”, “lads” and “ladders”. In small letters it heard “laddus” every time", ask: "Read a sentence in capitals as the same words in small letters", lines: { "en-capitals": /^(?!.*ate all my laddu)/i } },
  { title: "“O’clock” is said twice", level: "Medium", means: "“five o’clock thirty minutes o’clock”, in four languages", ask: "Leave out the added words when the text already has them", lines: { "ta-time": /நிமிடம் மணிக்கு/, "mr-time": /मिनिटे वाजता/, "gu-time": /મિનિટ વાગ/, "bn-time": /মিনিট ?টায়/ } },
  { title: "Half is read as “one by two”", level: "Medium", means: "“One by two kilo of sugar”. People do say it for a fraction in class, but not for sugar", ask: "Read 1/2 before a unit as “half” in each language", lines: { "en-half": /one by two/, "en-hours": /one by two/, "hi-half": /एक बाय दो/, "te-half": /ఒకటి బై రెండు/, "ta-half": /பை இரண்டு/, "kn-half": /ಒಂದು ಬೈ ಎರಡು/ } },
  { title: "The “/-” after a price is read as “by”", level: "Medium", means: "“two hundred and fifty rupees by a month”", ask: "Leave “/-” silent after an amount", lines: { "en-salary": /rupees by/, "hi-salary": /रुपये बा[यई]/, "te-salary": /రూపీస్ బ/, "ta-salary": /ஸ் (பாய்|பை)/ } },
  { title: "₹ is read in English in Telugu and Tamil", level: "Medium", means: "“rupees” in the middle of a Telugu or Tamil sentence, not రూపాయలు or ரூபாய்", ask: "Use the word of the language, as Hindi does", lines: { "te-salary": /రూపీస్/, "te-salary-fixed": /రూపీస్/, "te-rupees-fixed": /రూపీస్/, "ta-salary": /பீஸ்/ } },
  { title: "The short form of rupees is not read as rupees", level: "Medium", means: "Only the letters are said, and they can stick to the word before: “tea” and “రూ.” were heard as one word", ask: "Expand रु., రూ. and ரூ. before a number", lines: { "hi-rupees": /चाय ?रू /, "te-rupees": /[టత]ీరు/, "ta-rupees": /ரூ இரண்/ } },
  { title: "“Dr.” is not expanded in Telugu and Kannada", level: "Medium", means: "“Da Rao”. Hindi, Malayalam and English say “Doctor”", ask: "Expand డా. and ಡಾ.", lines: { "te-doctor": /^(?!డాక్టర్)/, "kn-doctor": /^(?!ಡಾಕ್ಟರ್)/ } },
  { title: "Kilometres are garbled in Telugu", level: "Medium", means: "“three to me”: the short form కి.మీ. joins the number before it", ask: "Expand కి.మీ.", lines: { "te-kilometres": /^(?!.*కిలోమీటర్)/ } },
  { title: "A Telugu school year is read digit by digit", level: "Medium", means: "“one nine six five sixty-six”", ask: "Read 1965-66 as two years, as in English and Hindi", kissa: "Not yet. One rewrite was read wrongly too", lines: { "te-school-year": /ఒకటి తొమ్మిది/ } },
  { title: "Opening hours are read with a minus", level: "Medium", means: "“nine a m minus five p m”", ask: "Read the dash between two times as “to”", lines: { "en-shop-hours": /minus/ } },
  { title: "The size of a room is read digit by digit", level: "Medium", means: "“one zero x one two room”", ask: "Read 10x12 as “ten by twelve”", lines: { "en-room": /one zero/ } },
  { title: "“St.” in an address does not become “Street”", level: "Medium", means: "Heard as “Saint”, “stent” or “stend”", ask: "Read “St.” after a name as “Street”", lines: { "en-address": /cross (saint|sten)/i } },
  { title: "“w/o” is not read as words", level: "Medium", means: "Heard as “vabai o”, “why oh” and “w by o”", ask: "Read it as “without”, or as “wife of” before a name", lines: { "en-without": /kilometer (?!without)/ } },
  { title: "“c/o” and “s/o” are read as “c by o” and “s by o”", level: "Medium", means: "Both are common in Indian addresses and forms", ask: "Read them as “care of” and “son of”", lines: { "en-care-of": /by o/i, "en-son-of": /by o/i } },
  { title: "“Lt. Col.” is spelled out", level: "Low", means: "“L T Cole Reddy”", ask: "Read it as “Lieutenant Colonel”", lines: { "en-colonel": /L [TD] /i } },
  { title: "Tamil and Malayalam years are said the English way", level: "Low", means: "“nineteen hundred sixty-five”. We expected “one thousand nine hundred”. A native speaker should confirm this one", ask: "Use the usual form of the year", kissa: "Nothing yet", lines: { "ta-own-numerals": /பத்தொன்பது நூறு/, "ta-date": /பத்தொன்பது நூறு/, "ta-year-fixed": /பத்தொன்பது நூறு/, "ml-own-numerals": /നൂറ്/, "ml-date": /നൂറ്/ } },
];
// Found last and shown first, because a mistake here can harm someone. Their numbers follow the others, so that old links and request IDs still fit.
export const SERIOUS = [
  { title: "“.5 mg” is read as five milligrams", level: "High", means: "Ten times the dose. The point is dropped without a pause", ask: "Read a number that starts with a point as “zero point five”", lines: { "en-dose-point": /^(?!.*point)/i, "hi-dose-point": /^(?!.*(शून्य|दशमलव|पॉइंट|पॉइन्ट|प्वाइंट))/, "te-dose-point": /^(?!.*(సున్నా|పాయింట్|దశాంశ)).*ఐదు/,
    "ta-medicine": /^(?!.*(பூஜ்|பூச்சி|புள்ளி|பாயிண்ட்))/, "kn-medicine": /^(?!.*(ಸೊನ್ನೆ|ಶೂನ್ಯ|ಪಾಯಿಂಟ್|ದಶಾಂಶ|ಬಿಂದು))/, "ml-medicine": /^(?!.*(പൂജ്യ|പോയിന്റ|പോയന്റ|ദശാംശ))/, "mr-medicine": /^(?!.*(शून्य|पॉइंट|पॉईंट|दशांश))/,
    "bn-medicine": /^(?!.*(শূন্য|দশমিক|পয়েন্ট))/, "gu-medicine": /^(?!.*(શૂન્ય|પોઇન્ટ|પોઈન્ટ|દશાંશ|દશમલવ))/, "pa-medicine": /^(?!.*(ਸਿਫ਼ਰ|ਸਿਫਰ|ਜ਼ੀਰੋ|ਦਸ਼ਮਲਵ|ਪੁਆਇੰਟ|ਪੌਇੰਟ))/, "od-medicine": /^(?!.*(ଶୂନ|ଦଶମିକ|ପଏଣ୍ଟ))/ } },
  { title: "The blood group O- loses its minus", level: "High", means: "“Blood group is O”, which is a different blood group", ask: "Read + and - after a blood group as “positive” and “negative”", lines: { "en-blood": /^(?!.*(negative|minus))/i, "hi-blood": /^(?!.*(नेगेटिव|नेगटिव|निगेटिव|माइनस))/, "te-blood": /^(?!.*(నెగ|మైనస్))/,
    "ta-papers": /^(?!.*(நெக|மைனஸ்))/, "kn-papers": /^(?!.*(ನೆಗ|ಮೈನಸ್))/, "ml-papers": /^(?!.*(നെഗ|മൈനസ്))/, "mr-papers": /^(?!.*(निगे|नेगे|मायनस))/, "bn-papers": /^(?!.*(নেগে|মাইনাস))/, "gu-papers": /^(?!.*(નેગે|માઇનસ|માઈનસ))/, "pa-papers": /^(?!.*(ਨੈਗੇ|ਨੈਗਟਿਵ|ਨੇਗੇ|ਮਾਈਨਸ|ਮਾਇਨਸ))/, "od-papers": /^(?!.*(ନେଗେ|ନେଗା|ମାଇନସ))/ } },
  { title: "₹5L is read as “five rupees L”", level: "High", means: "Five lakh rupees becomes five rupees, and ₹1.2Cr becomes “one point two rupees cr”", ask: "Read L and Cr after an amount as “lakh” and “crore”", lines: { "en-lakh": /^(?!.*lakh)/i, "en-crore": /^(?!.*crore)/i, "hi-lakh": /^(?!.*लाख)/, "te-lakh": /^(?!.*లక్ష)/,
    "ta-papers": /^(?!.*(லட்ச|இலட்ச))/, "kn-papers": /^(?!.*ಲಕ್ಷ)/, "ml-papers": /^(?!.*ലക്ഷ)/, "mr-papers": /^(?!.*लाख)/, "bn-papers": /^(?!.*(লাখ|লক্ষ))/, "gu-papers": /^(?!.*લાખ)/, "pa-papers": /^(?!.*ਲੱਖ)/, "od-papers": /^(?!.*ଲକ୍ଷ)/ } },
  { title: "8:30 PM loses its PM in ten Indian languages", level: "High", means: "“Eight thirty”, with no morning or night, for a medicine", ask: "Say the part of the day, such as रात or రాత్రి", lines: { "hi-evening": /^(?!.*(रात|शाम|पी ?एम))/, "te-evening": /^(?!.*(రాత్రి|సాయంత్రం|పీ ?ఎం|పి ?ఎం))/,
    "ta-medicine": /^(?!.*(இரவு|மாலை|பி ?எம்))/, "kn-medicine": /^(?!.*(ರಾತ್ರಿ|ಸಂಜೆ|ಪಿ ?ಎಂ))/, "ml-medicine": /^(?!.*(രാത്രി|വൈകു|പി ?എം))/, "mr-medicine": /^(?!.*(रात्र|संध्याकाळ|पी ?एम))/, "bn-medicine": /^(?!.*(রাত|সন্ধ্যা|পি ?এম))/, "gu-medicine": /^(?!.*(રાત|સાંજ|પી ?એમ))/, "pa-medicine": /^(?!.*(ਰਾਤ|ਸ਼ਾਮ|ਪੀ ?ਐ[ਮੱ]))/, "od-medicine": /^(?!.*(ରାତି|ସନ୍ଧ୍ୟା|ପି ?ଏମ))/ } },
  { title: "A hidden character changes the amount", level: "High", means: "₹12,480 becomes “twelve rupees four hundred and eighty”. Text copied from a web page can carry a character that nobody sees", ask: "Drop zero-width characters before reading a number", lines: { "en-hidden": /^(?!.*twelve thousand)/i } },
  { title: "½ tablet loses its half", level: "High", means: "The dose is gone from the sentence", ask: "Read ½ as “half”, in each language", lines: { "en-tablet": /^(?!.*half)/i, "hi-tablet": /^(?!.*आध)/ } },
  { title: "50 mcg is not read as micrograms", level: "High", means: "Saaras heard “fifty mg” in English, a thousand times the dose. In Hindi the unit was not a word", ask: "Read mcg and µg as “micrograms”, and say that word clearly in English: written in full, it was garbled 4 of 4 times, once in our own first fix, which we then changed. It came out as words like “micromats”", lines: { "en-mcg": /^(?!.*microgram)/i, "en-micrograms": /^(?!.*microgram)/i, "hi-mcg": /^(?!.*माइक्रोग्राम)/ } },
  { title: "-₹500 loses its minus", level: "High", means: "“Balance was five hundred rupees”: a debt sounds like savings", ask: "Say “minus” before the amount", lines: { "en-minus": /^(?!.*(minus|negative))/i, "hi-minus": /^(?!.*(माइनस|ऋण))/ } },
];
// Three more from the last runs. They come after the others.
export const MORE = [
  { title: "“2h 45m” is not read as hours and minutes", level: "Medium", means: "“Two h forty five meter”, so minutes become metres", ask: "Read h and m after numbers as “hours” and “minutes”", lines: { "en-journey": /^(?!.*hours?.*minutes)/i } },
  { title: "A number plate is read as kilometres", level: "Medium", means: "“MH 03 KM 4118” becomes “three kilometer”", ask: "Leave units alone after a state code", lines: { "en-plate": /kilomet/i } },
  { title: "44 in Hindi is said with the wrong word", level: "Medium", means: "Heard as चौंतालीस. The word is चौवालीस", ask: "Correct 44 in the Hindi number list", lines: { "hi-forty-four": /चौं?ता?लीस/ } },
];
// Mistakes recorded on purpose: the counting below must call every one of them wrong.
const PLANTED = { "planted-dose": "en-dose-point", "planted-blood": "en-blood", "planted-lakh": "en-lakh", "planted-evening": "hi-evening", "planted-range": "en-range", "planted-hidden": "en-hidden", "planted-tablet": "en-tablet", "planted-minus": "en-minus" };
export const ACTING = [
  { title: "A long whisper turns back into a normal voice", level: "High", often: "31 of 33 tests, 3 voices, 11 languages", lines: ["te-long-whisper", "hi-long-whisper"], kissa: "Records it in short pieces" },
  { title: "Sad sounds close to a plain reading in some voices", level: "Medium", often: "Read 20 times by each of 3 voices, it showed in 13, 0 and 0", lines: ["hi-sad", "hi-plain"], kissa: "Adds tears where the memory has them" },
  { title: "Crying can run on for seconds after the words", level: "Medium", often: "3 of 22 readings, then 1 of 4 here", lines: ["te-cry"], kissa: "Records twice and keeps the shorter one" },
  { title: "The same request comes back clearly higher or lower", level: "Medium", often: "7 of 19 back-to-back readings by one voice", lines: ["hi-plain-man"], kissa: "Nothing yet" },
];

const from = process.argv[2];
const all = readdirSync(from).sort((a, b) => a.split("-")[1] - b.split("-")[1]).flatMap((run) => JSON.parse(readFileSync(`${from}/${run}/hunt/hunt.json`)).map((r) => ({ ...r, path: `${from}/${run}/hunt/${r.file}` }))).filter((r) => r.request && r.heard);
const NAMES = { en: "English", hi: "Hindi", te: "Telugu", ta: "Tamil", kn: "Kannada", ml: "Malayalam", mr: "Marathi", bn: "Bengali", gu: "Gujarati", pa: "Punjabi", od: "Odia" };
rmSync("public/bugs", { recursive: true, force: true }); mkdirSync("public/bugs", { recursive: true });

BUGS[0].lines = { ...BUGS[0].lines, "en-dose-range": /one zero/, "hi-dose-range": /एक शून्य/, "te-dose-range": /ఒకటి సున్నా/, "en-price-range": /^(?!.*eight hundred( rupees)? to)/i }; // 5-10 ml and ₹800-1,200 are the same problem as 20-25 people.
const before = BUGS.length + ACTING.length;
const numbered = [...SERIOUS.map((bug, i) => ({ ...bug, n: before + i + 1, serious: true })), ...BUGS.map((bug, i) => ({ ...bug, n: i + 1 })), ...MORE.map((bug, i) => ({ ...bug, n: before + SERIOUS.length + i + 1 }))];
const checks = Object.assign({}, ...numbered.map((bug) => bug.lines));
const planted = all.filter((r) => PLANTED[r.name]), caught = planted.filter((r) => checks[PLANTED[r.name]].test(r.heard)).length;
const bugs = numbered.map((bug) => {
  const tried = [], after = [];
  for (const [name, wrong] of Object.entries(bug.lines)) {
    const readings = all.filter((r) => r.name === name), first = bug.serious ? readings.at(-1) : readings[0], sends = readable(first.text, first.language); // An early run used the name en-lakh for another line.
    tried.push(...readings.filter((r) => r.text === first.text).map((r) => ({ ...r, bad: wrong.test(r.heard) })));
    if (sends !== first.text) after.push(...all.filter((r) => r.text === sends && r.language === first.language && !after.some((a) => a.request === r.request)).map((r) => ({ ...r, bad: wrong.test(r.heard) })));
  }
  const bad = tried.filter((r) => r.bad), shown = bad[0], sends = readable(shown.text, shown.language);
  const mended = after.find((r) => r.text === sends && !r.bad), n = bug.n;
  copyFileSync(shown.path, `public/bugs/${n}-before.mp3`);
  if (mended) copyFileSync(mended.path, `public/bugs/${n}-after.mp3`);
  return {
    n, ...(bug.serious && { serious: true }), title: bug.title, level: bug.level, means: bug.means, ask: bug.ask, wrong: bad.length, tried: tried.length,
    languages: [...new Set(tried.map((r) => NAMES[r.language.slice(0, 2)]))], lang: shown.language.slice(0, 2), sent: shown.text, heard: shown.heard, request: shown.request,
    kissa: bug.kissa ?? (mended ? "Fixed" : "Nothing yet"), ...(mended && !bug.kissa && { after: { sent: mended.text, heard: mended.heard, request: mended.request, right: after.filter((r) => !r.bad).length, tried: after.length } }),
    afterAll: after, requests: bad.map((r) => ({ id: r.request, language: r.language, sent: r.text, heard: r.heard })),
  };
});
const acting = ACTING.map((a, i) => ({ n: BUGS.length + i + 1, title: a.title, level: a.level, often: a.often, kissa: a.kissa, requests: all.filter((r) => a.lines.includes(r.name)).map((r) => ({ id: r.request, sent: r.text, seconds: r.seconds })) }));
const wrongIds = new Set(bugs.flatMap((b) => b.requests.map((r) => r.id))), warned = all.filter((r) => wrongIds.has(r.request) && r.warnings?.length).length; // One reading can show two problems.
const again = new Map(bugs.flatMap((b) => b.afterAll).map((r) => [r.request, r])), right = [...again.values()].filter((r) => !r.bad).length;
for (const b of bugs) delete b.afterAll;
const total = { bugs: bugs.length + acting.length, fixed: bugs.filter((b) => b.after).length, readings: all.length, warned, wrong: wrongIds.size, right, again: again.size, planted: planted.length, caught };
writeFileSync("public/bugs/bugs.json", JSON.stringify({ total, bugs, acting }));

const cell = (s) => String(s).replace(/\|/g, "\\|").replace(/</g, "&lt;");
writeFileSync("docs/bugs.md", `# ${total.bugs} problems, each with request IDs

**Hear them:** [kissa-family.vercel.app/bugs.html](https://kissa-family.vercel.app/bugs.html) plays each problem, and the same line after our fix.

Families write memories with dates, prices, addresses and short forms. We sent such lines to Sarvam's latest TTS model exactly as people write them, and Saaras wrote down what it heard, word for word (\`verbatim\`). There were ${total.readings} readings on 29 December 2026, and every request ID is kept.

- **${bugs.length} problems are in the reading of the text.** They are steady: most lines went wrong every time. In ${total.wrong - total.warned} of ${total.wrong} wrong readings, the API gave no warning.
- **${total.fixed} of them no longer reach a Kissa family.** [\`lib/readable.js\`](../lib/readable.js) writes the line the way the voice can read it. Read again, ${total.right} of ${total.again} fixed lines came out right. That counts each fix as it is now: our first fix for micrograms failed and was replaced (problem 31).
- **${acting.length} are in the acting.** They have [their own report](voice-report.md).

| # | Level | Problem | Languages tried | Wrong | In Kissa |
|---|---|---|---|---|---|
${bugs.map((b) => `| ${b.n} | ${b.level} | [${b.title}](#problem-${b.n}) | ${b.languages.length === 11 ? "All 11" : b.languages.join(", ")} | ${b.wrong} of ${b.tried} | ${b.after ? `Fixed, ${b.after.right} of ${b.after.tried} right` : b.kissa} |`).join("\n")}
${acting.map((a) => `| ${a.n} | ${a.level} | [${a.title}](#problem-${a.n}) | ${a.n === BUGS.length + 1 ? "All 11" : "See the report"} | ${a.often} | ${a.kissa} |`).join("\n")}

**Settings:** voice \`simran_hi_conversation\` unless named, \`pace\` 1, mp3, 24000 Hz. **Level** is our judgement: High changes the meaning or loses the word.

**Not only ours.** Other teams found some of these too, with their own lines: [vox-trace](https://github.com/kBrutal/vox-trace) has “/-”, “St.” and words in capitals. It also reported the hidden character, the number plates, “2h 17m” and the Hindi 44 before us. [Bulbul Says](https://github.com/brightyorcerf/sarvam-hackathon) published “.5 mg”, “O-”, “₹5L”, “-₹500”, “½ tablet”, “5-10 ml” and the lost PM before us, most of them in 11 languages. [Anomaly](https://github.com/srishtipandey1/Anomaly) published “mcg” before us. We then checked each one with family lines of our own, and fixed them inside a working app. Two teams who hear the same thing make it more likely to be real.

**Who checks the checker?** We recorded ${planted.length} mistakes on purpose, such as “Give Thatha five milligram at night”. The counting on this page called ${caught} of ${planted.length} wrong. A test also makes sure that our fixes leave ordinary lines alone, including every line of our example story in 11 languages.

**What this cannot say.** Saaras can mishear, so we count a problem only when it comes back in repeats, and a line that failed once in five (an Odia year) is not listed. Some languages were tried once per line. A native speaker should confirm number 20.

**What was read well:** ages such as 69, 79 and 89 in Hindi, “King George VI”, 5'2", 45°C, '83, the 1960s, “read” and “tear” in both meanings, and full dates in ten languages.

${bugs.map((b) => `<a id="problem-${b.n}"></a>
## ${b.n}. ${b.title}

- **Sent:** \`${b.sent}\`
- **Heard:** ${cell(b.heard)}
- **In other words:** ${b.means}
- **How often:** ${b.wrong} of ${b.tried} readings
- **We suggest:** ${b.ask}
${b.after ? `- **Kissa sends:** \`${b.after.sent}\`, heard as “${cell(b.after.heard)}” (request \`${b.after.request}\`)\n` : ""}
<details><summary>${b.wrong} request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
${b.requests.map((r) => `| \`${r.id}\` | ${cell(r.sent)} | ${cell(r.heard)} |`).join("\n")}

</details>
`).join("\n")}
${acting.map((a) => `<a id="problem-${a.n}"></a>
## ${a.n}. ${a.title}

- **How often:** ${a.often}. The full test is in [the acting report](voice-report.md)
- **In Kissa:** ${a.kissa}

| Request ID to look up | Sent | Seconds |
|---|---|---|
${a.requests.map((r) => `| \`${r.id}\` | ${cell(r.sent)} | ${r.seconds} |`).join("\n")}
`).join("\n")}
## Run it yourself

[\`scripts/bug-lines.mjs\`](../scripts/bug-lines.mjs) has the lines of the last two runs,[\`scripts/bug-hunt.mjs\`](../scripts/bug-hunt.mjs) sends them, and [\`scripts/bug-report.mjs\`](../scripts/bug-report.mjs) counts and writes this page. No number here was typed by hand, except in the acting table.
`);
console.log(total);

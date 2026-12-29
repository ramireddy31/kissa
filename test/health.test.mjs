// Doses, blood groups, lakhs and evening times: what the voice receives, and what must stay as it is.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { readable } from "../lib/readable.js";

export const CASES = [
  ["en-IN", "Give Thatha .5 mg at night.", "Give Thatha 0.5 mg at night."],
  ["en-IN", "Give Amma 5-10 ml after food.", "Give Amma 5 to 10 ml after food."],
  ["en-IN", "Thatha's blood group is O-.", "Thatha's blood group is O negative."],
  ["en-IN", "Her blood group is AB+ and his is B-ve.", "Her blood group is AB positive and his is B negative."],
  ["en-IN", "We sold the land for ₹5L.", "We sold the land for ₹5 lakh."],
  ["en-IN", "The house cost ₹1.2Cr in 1998.", "The house cost ₹1.2 crore in 1998."],
  ["hi-IN", "दादाजी को रात में .5 mg देना।", "दादाजी को रात में 0.5 mg देना।"],
  ["hi-IN", "दादाजी का ब्लड ग्रुप O- है।", "दादाजी का ब्लड ग्रुप O नेगेटिव है।"],
  ["hi-IN", "हमने ज़मीन ₹5L में बेची।", "हमने ज़मीन ₹5 लाख में बेची।"],
  ["hi-IN", "दादाजी की दवा 8:30 PM पर देना।", "दादाजी की दवा रात 8:30 पर देना।"],
  ["te-IN", "తాతయ్య మందు 8:30 PM కి ఇవ్వండి.", "తాతయ్య మందు రాత్రి 8:30 కి ఇవ్వండి."],
  ["te-IN", "తాతయ్య మందు రాత్రి 8:30 PM కి ఇవ్వండి.", "తాతయ్య మందు రాత్రి 8:30 కి ఇవ్వండి."],
  ["te-IN", "మేము పొలం ₹5L కి అమ్మాము.", "మేము పొలం 5 లక్షల రూపాయలకి అమ్మాము."],
  ["te-IN", "తాతయ్య బ్లడ్ గ్రూప్ O- అని రాశారు.", "తాతయ్య బ్లడ్ గ్రూప్ O నెగటివ్ అని రాశారు."],
  ["ta-IN", "தாத்தாவுக்கு 8:30 PM க்கு .5 mg கொடுங்கள்.", "தாத்தாவுக்கு இரவு 8:30 க்கு 0.5 mg கொடுங்கள்."],
  ["kn-IN", "ತಾತನ ರಕ್ತದ ಗುಂಪು O-. ಮನೆಯ ಬೆಲೆ ₹5L.", "ತಾತನ ರಕ್ತದ ಗುಂಪು O ನೆಗೆಟಿವ್. ಮನೆಯ ಬೆಲೆ 5 ಲಕ್ಷ ರೂಪಾಯಿ."],
  ["bn-IN", "দাদুকে 6:30 PM এ .5 mg দিও।", "দাদুকে সন্ধ্যা 6:30 এ 0.5 mg দিও।"],
  ["en-IN", "We paid ₹12,\u200b480 for the wedding.", "We paid ₹12,480 for the wedding."],
  ["en-IN", "Our shop's balance was -₹500.", "Our shop's balance was minus ₹500."],
  ["en-IN", "Give Amma ½ tablet and 2½ cups of water.", "Give Amma half a tablet and 2 and a half cups of water."],
  ["hi-IN", "अम्मा को ½ गोली देना।", "अम्मा को आधी गोली देना।"],
  ["en-IN", "Thatha takes 50 mcg every morning.", "Thatha takes 50 micro grams every morning."],
  ["en-IN", "Thatha takes 50 micrograms every morning.", "Thatha takes 50 micro grams every morning."],
  ["en-IN", "The bus took 2h 45m to reach.", "The bus took 2 hours 45 minutes to reach."],
  ["en-IN", "Our first scooter was MH 03 KM 4118.", "Our first scooter was MH-03-KM-4118."],
  ["en-IN", "Our rent was ₹800-1,200 a month.", "Our rent was ₹800 to ₹1,200 a month."],
  ["en-IN", "Plots here cost ₹5-10L.", "Plots here cost 5 to ₹10 lakh."],
  ["en-IN", "The rent was ₹800-1,200.", "The rent was ₹800 to ₹1,200."],
  ["hi-IN", "दादाजी तब 44 साल के थे और किताब ₹44 की थी।", "दादाजी तब चौवालीस साल के थे और किताब चौवालीस रुपये की थी।"],
];
export const SAME = [
  ["en-IN", "It was -4°C on 12 MAY 1960 in AP, and the OTP was 408213."],
  ["en-IN", "Rent - ₹500"],
  ["hi-IN", "1944 में 44.5 और 44,000 रुपये।"],
  ["te-IN", "అపాయింట్\u200cమెంట్ ఉంది."],
  ["en-IN", "She got an A+ in maths."],
  ["en-IN", "He waited... 5 days."],
  ["en-IN", "It was 98.5 that night, at 8:30 PM."],
  ["en-IN", "He bought 5 L of milk for ₹50."],
  ["hi-IN", "ट्रेन 12:30 AM पर थी।"],
];
test("the fixes leave our example story alone in every language", () => {
  for (const file of readdirSync(new URL("../public/sample/", import.meta.url)).filter((f) => f.endsWith(".json"))) {
    const { language, lines } = JSON.parse(readFileSync(new URL(`../public/sample/${file}`, import.meta.url)));
    assert.ok(lines.length > 5, file);
    for (const { text } of lines) assert.equal(readable(text, language), text);
  }
});
test("the numbers people read match the report", () => {
  const { total } = JSON.parse(readFileSync(new URL("../public/bugs/bugs.json", import.meta.url)));
  const [readme, home, voice] = ["README.md", "public/index.html", "docs/voice-report.md"].map((f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8"));
  const reading = total.bugs - 4; // The other four are in the acting.
  for (const words of [`${626 + total.readings} recordings in 11 languages`, `${total.bugs} problems, each`, `${total.fixed} of the ${reading} reading problems`, `${total.right} of ${total.again} fixed lines`]) assert.ok(readme.includes(words), words);
  for (const words of [`We found ${total.bugs} problems`, `${total.fixed} of the ${reading} reading problems`]) assert.ok(home.includes(words), words);
  for (const words of [`${reading} more problems`, `${total.readings} in the other`]) assert.ok(voice.includes(words), words);
});
test("every language has the words for health and money", () => {
  for (const language of ["en", "hi", "te", "ta", "kn", "ml", "mr", "bn", "gu", "pa", "od"].map((l) => `${l}-IN`)) {
    const line = readable("Blood O-, .5 mg, 50 mcg, -₹500, ₹5L, 8:30 PM.", language);
    assert.doesNotMatch(line, /O-| \.5|mcg|-₹|5L/, language);
    if (language !== "en-IN") assert.doesNotMatch(line, /PM/, language);
  }
});
test("doses, blood groups, lakhs and evening times are written the way the voice can read them", () => {
  for (const [language, text, wanted] of CASES) assert.equal(readable(text, language), wanted);
  for (const [language, text] of SAME) assert.equal(readable(text, language), text);
});

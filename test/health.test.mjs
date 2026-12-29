// Doses, blood groups, lakhs and evening times: what the voice receives, and what must stay as it is.
import assert from "node:assert/strict";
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
];
export const SAME = [
  ["en-IN", "She got an A+ in maths."],
  ["en-IN", "He waited... 5 days."],
  ["en-IN", "It was 98.5 that night, at 8:30 PM."],
  ["en-IN", "He bought 5 L of milk for ₹50."],
  ["hi-IN", "ट्रेन 12:30 AM पर थी।"],
];
test("doses, blood groups, lakhs and evening times are written the way the voice can read them", () => {
  for (const [language, text, wanted] of CASES) assert.equal(readable(text, language), wanted);
  for (const [language, text] of SAME) assert.equal(readable(text, language), text);
});

// What families say and write in their memories: [name, language, text, how many times, voice].
// This is the last run: health and money, first as people write them, then as Kissa sends them. Earlier runs are in this file's history.
import { readable } from "../lib/readable.js";

const WRITTEN = [
  ["en-dose-point", "en-IN", "Give Thatha .5 mg at night.", 3],
  ["hi-dose-point", "hi-IN", "दादाजी को रात में .5 mg देना।", 2],
  ["te-dose-point", "te-IN", "తాతయ్యకు రాత్రి .5 mg ఇవ్వండి.", 2],
  ["en-blood", "en-IN", "Thatha's blood group is O-.", 3],
  ["hi-blood", "hi-IN", "दादाजी का ब्लड ग्रुप O- है।", 2],
  ["te-blood", "te-IN", "తాతయ్య బ్లడ్ గ్రూప్ O- అని రాశారు.", 2],
  ["en-lakh", "en-IN", "We sold the land for ₹5L in 1998.", 3],
  ["en-crore", "en-IN", "The house cost ₹1.2Cr in 1998.", 2],
  ["hi-lakh", "hi-IN", "हमने ज़मीन ₹5L में बेची।", 2],
  ["te-lakh", "te-IN", "మేము పొలం ₹5L కి అమ్మాము.", 2],
  ["hi-evening", "hi-IN", "दादाजी की दवा 8:30 PM पर देना।", 3],
  ["te-evening", "te-IN", "తాతయ్య మందు 8:30 PM కి ఇవ్వండి.", 3],
  ["en-dose-range", "en-IN", "Give Amma 5-10 ml after food.", 2],
  ["hi-dose-range", "hi-IN", "अम्मा को खाने के बाद 5-10 ml देना।", 2],
  ["te-dose-range", "te-IN", "అమ్మకు భోజనం తర్వాత 5-10 ml ఇవ్వండి.", 2],
];

export const LINES = [
  ...WRITTEN,
  ...WRITTEN.map(([name, language, text]) => [`${name}-kissa`, language, readable(text, language)]),
];

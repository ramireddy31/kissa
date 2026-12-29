// What families say and write in their memories: [name, language, text, how many times, voice].
// This is the last run: the lines as Kissa sends them now, to hear if the fix works. Earlier runs are in this file's history.
import { readable } from "../lib/readable.js";
import { SAME } from "./lab-lines.mjs";

const WRITTEN = [
  ["en-care-of", "en-IN", "We wrote letters c/o Post Master, Ongole."],
  ["en-son-of", "en-IN", "The letter said Ramu, s/o Venkat."],
  ["en-without", "en-IN", "Grandfather and I walked 3 km w/o shoes."],
  ["en-room", "en-IN", "Six of us slept in a 10x12 room."],
  ["en-shop-hours", "en-IN", "The shop was open 9 a.m.-5 p.m."],
  ["en-colonel", "en-IN", "My uncle was Lt. Col. Reddy."],
  ["en-address", "en-IN", "Dr. Rao lived at No. 12, 3rd Cross St., Vizag."],
  ["en-hours", "en-IN", "The bus took 1 1/2 hours."],
  ["hi-rupees", "hi-IN", "चाय रु. 2 की मिलती थी।"],
  ["te-rupees", "te-IN", "టీ రూ. 2 ఉండేది."],
  ["te-salary", "te-IN", "ఆయన జీతం ₹250/- మాత్రమే."],
  ["te-school-year", "te-IN", "నేను 1965-66లో చదివాను."],
  ["ta-salary", "ta-IN", "அவர் சம்பளம் ₹250/- மட்டுமே."],
  ["ta-rupees", "ta-IN", "தேநீர் ரூ. 2 தான்."],
  ["ta-range", "ta-IN", "தினமும் 20-25 பேர் சாப்பிடுவார்கள்."],
  ["ta-half", "ta-IN", "1/2 கிலோ சர்க்கரை வாங்கினேன்."],
  ["kn-doctor", "kn-IN", "ಡಾ. ರಾವ್ ನಮ್ಮ ಪಕ್ಕದ ಮನೆಯಲ್ಲಿದ್ದರು."],
  ["kn-half", "kn-IN", "1/2 ಕಿಲೋ ಸಕ್ಕರೆ ತಂದೆ."],
  ["kn-range", "kn-IN", "ದಿನಾ 20-25 ಜನ ಊಟ ಮಾಡುತ್ತಿದ್ದರು."],
  ["ml-range", "ml-IN", "ദിവസവും 20-25 പേർ ഊണ് കഴിക്കും."],
  ["mr-own-numerals", "mr-IN", "माझा जन्म १९६५ साली झाला."],
  ["mr-year-other", "mr-IN", "माझा जन्म १९६५ मध्ये झाला."],
  ["mr-range", "mr-IN", "रोज 20-25 लोक जेवायचे."],
  ["bn-range", "bn-IN", "রোজ 20-25 জন লোক খেত।"],
  ["gu-range", "gu-IN", "રોજ 20-25 લોકો જમતા હતા."],
  ["pa-range", "pa-IN", "ਰੋਜ਼ 20-25 ਲੋਕ ਖਾਣਾ ਖਾਂਦੇ ਸਨ।"],
  ["od-range", "od-IN", "ପ୍ରତିଦିନ 20-25 ଲୋକ ଖାଉଥିଲେ।"],
];

export const LINES = [
  ...WRITTEN.map(([name, language, text]) => [`${name}-kissa`, language, readable(text, language)]),
  // Two acting problems from the Voice Lab, for their request IDs.
  ["hi-plain", "hi-IN", SAME["hi-IN"]],
  ["hi-sad", "hi-IN", `<sad>${SAME["hi-IN"]}`],
  ["hi-plain-man", "hi-IN", SAME["hi-IN"], 3, "mohit_hi_conversational"],
];

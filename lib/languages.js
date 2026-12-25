// Languages that Kissa can listen to, write in and perform.
export const LANGUAGES = {
  "te-IN": "Telugu",
  "hi-IN": "Hindi",
  "ta-IN": "Tamil",
  "kn-IN": "Kannada",
  "ml-IN": "Malayalam",
  "mr-IN": "Marathi",
  "bn-IN": "Bengali",
  "gu-IN": "Gujarati",
  "pa-IN": "Punjabi",
  "od-IN": "Odia",
  "en-IN": "English",
};
// What a child calls out to a father and a mother, and the script each language is written in.
export const FAMILY_WORDS = {
  "te-IN": "నాన్నా, అమ్మా", "hi-IN": "पापा, माँ", "ta-IN": "அப்பா, அம்மா", "kn-IN": "ಅಪ್ಪಾ, ಅಮ್ಮಾ",
  "ml-IN": "അച്ഛാ, അമ്മേ", "mr-IN": "बाबा, आई", "bn-IN": "বাবা, মা", "gu-IN": "પપ્પા, મમ્મી",
  "pa-IN": "ਪਾਪਾ, ਮਾਂ", "od-IN": "ବାପା, ମା",
};
const SCRIPTS = {
  "te-IN": /\p{Script=Telugu}/u, "hi-IN": /\p{Script=Devanagari}/u, "ta-IN": /\p{Script=Tamil}/u, "kn-IN": /\p{Script=Kannada}/u,
  "ml-IN": /\p{Script=Malayalam}/u, "mr-IN": /\p{Script=Devanagari}/u, "bn-IN": /\p{Script=Bengali}/u, "gu-IN": /\p{Script=Gujarati}/u,
  "pa-IN": /\p{Script=Gurmukhi}/u, "od-IN": /\p{Script=Oriya}/u, "en-IN": /[a-z]/i,
};
export const inScript = (text, code) => SCRIPTS[code].test(text);
export const isLanguage = (code) => Object.hasOwn(LANGUAGES, code);

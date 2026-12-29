// Writes a line the way the voice can read it. The bug hunt (docs/bugs.md) found these forms read wrongly, again and again,
// and each change here was recorded and heard back. Only what the voice receives changes: the family still sees its own words.
const TO = { "en-IN": "to", "hi-IN": "से", "te-IN": "నుంచి", "ta-IN": "முதல்", "kn-IN": "ರಿಂದ", "ml-IN": "മുതൽ", "mr-IN": "ते", "bn-IN": "থেকে", "gu-IN": "થી", "pa-IN": "ਤੋਂ", "od-IN": "ରୁ" };
const HALF = { "en-IN": "half", "hi-IN": "आधा", "te-IN": "అర", "ta-IN": "அரை", "kn-IN": "ಅರ್ಧ", "ml-IN": "അര", "mr-IN": "अर्धा", "bn-IN": "আধা", "gu-IN": "અડધો", "pa-IN": "ਅੱਧਾ", "od-IN": "ଅଧା" };
const TELUGU_MONTHS = ["జనవరి", "ఫిబ్రవరి", "మార్చి", "ఏప్రిల్", "మే", "జూన్", "జులై", "ఆగస్టు", "సెప్టెంబర్", "అక్టోబర్", "నవంబర్", "డిసెంబర్"];

const OWN = {
  "en-IN": [
    [/\bc\/o\b/gi, "care of"], [/\bs\/o\b/gi, "son of"], [/\bd\/o\b/gi, "daughter of"],
    [/\bw\/o(?=\s+[A-Z])/g, "wife of"], [/\bw\/o\b/gi, "without"], // "w/o Rao" is a wife, "w/o shoes" is not.
    [/(\d)\s?[x×]\s?(?=\d)/g, "$1 by "],
    [/\b([ap]\.?m\.?)\s?[-–]\s?(?=\d)/gi, "$1 to "],
    [/\bLt\. Col\./g, "Lieutenant Colonel"],
    [/(\w) St\.(?=\s*(?:,|$))/g, "$1 Street"],
  ],
  "hi-IN": [[/कि\.\s?मी\./g, "किलोमीटर"], [/रु\.\s?(?=\d)/g, "₹"]],
  "te-IN": [
    [/\b(\d{1,2})\/(\d{1,2})\/(\d{4})/g, (all, day, month, year) => (TELUGU_MONTHS[month - 1] ? `${+day} ${TELUGU_MONTHS[month - 1]} ${year}` : all)],
    [/(\d\d)(\d\d)\s?[-–]\s?(\d\d)(?!\d)/g, (all, century, from, to) => (+to === +from + 1 ? `${century}${from} నుంచి ${century}${to}` : all)],
    [/డా\.\s?/g, "డాక్టర్ "], [/కి\.\s?మీ\./g, "కిలోమీటర్లు"],
    [/(?:₹|రూ\.)\s?(\d[\d,]*(?:\.\d+)?)/g, "$1 రూపాయలు"],
  ],
  "ta-IN": [
    [/(\d{4})-(?:ல்|இல்)/g, "$1 இல்"], [/(\d:(?!00)\d\d)\s?மணிக்கு/g, "$1க்கு"],
    [/(?:₹|ரூ\.)\s?(\d[\d,]*(?:\.\d+)?)/g, "$1 ரூபாய்"],
  ],
  "kn-IN": [[/ಡಾ\.\s?/g, "ಡಾಕ್ಟರ್ "]],
  "mr-IN": [
    [/(\d:(?!00)\d\d)\s?वाजता/g, "$1 ला"],
    [/(?<![\d/:.,])19([1-9]\d)(?![\d/:.,]\d|\d)/g, "एकोणीसशे $1"], [/(?<![\d/:.,])20([1-9]\d)(?![\d/:.,]\d|\d)/g, "दोन हजार $1"],
  ],
  "bn-IN": [[/(\d:(?!00)\d\d)\s?টায়/g, "$1 এ"], [/কি\.\s?মি\./g, "কিলোমিটার"]],
  "gu-IN": [[/(\d:(?!00)\d\d)\s?વાગ્યે/g, "$1 એ"]],
};

export function readable(text, language) {
  let line = String(text ?? "");
  if (language === "mr-IN") line = line.replace(/[०-९]/g, (d) => d.charCodeAt(0) - 0x966); // So that १९६५ and 1965 are treated alike.
  if (language === "en-IN" && !/[a-z]/.test(line) && (line.match(/[A-Z]{2,}/g) ?? []).length > 2) line = line.toLowerCase().replace(/(^|[.!?]\s+)([a-z])/g, (all, gap, first) => gap + first.toUpperCase()).replace(/\bi\b/g, "I");
  line = line.replace(/(\d)\s?\/-/g, "$1"); // Rs. 250/-
  for (const [from, to] of OWN[language] ?? []) line = line.replace(from, to);
  if (HALF[language]) {
    line = line.replace(/(?<![\d/.])(\d+)\s1\/2(?![\d/])/g, language === "en-IN" ? "$1 and a half" : "$1.5").replace(/(?<![\d/.])1\/2(?![\d/])/g, HALF[language]);
  }
  // 20-25 people. A score such as 3-2 and a phone number such as 040-123 stay as they are.
  if (TO[language]) line = line.replace(/(?<![\d/.:,-])([1-9]\d{0,2})\s?[-–]\s?([1-9]\d{0,2})(?![\d/:-])/g, (all, from, to) => (+from < +to ? `${from} ${TO[language]} ${to}` : all));
  return line;
}

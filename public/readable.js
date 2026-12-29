// Writes a line the way the voice can read it. The bug hunt (docs/bugs.md) found these forms read wrongly, again and again,
// and the rewritten lines were recorded and heard back. Only what the voice receives changes: the family still sees its own words.
const TO = { "en-IN": "to", "hi-IN": "से", "te-IN": "నుంచి", "ta-IN": "முதல்", "kn-IN": "ರಿಂದ", "ml-IN": "മുതൽ", "mr-IN": "ते", "bn-IN": "থেকে", "gu-IN": "થી", "pa-IN": "ਤੋਂ", "od-IN": "ରୁ" };
const HALF = { "en-IN": "half", "hi-IN": "आधा", "te-IN": "అర", "ta-IN": "அரை", "kn-IN": "ಅರ್ಧ", "ml-IN": "അര", "mr-IN": "अर्धा", "bn-IN": "আধা", "gu-IN": "અડધો", "pa-IN": "ਅੱਧਾ", "od-IN": "ଅଧା" };
const TELUGU_MONTHS = ["జనవరి", "ఫిబ్రవరి", "మార్చి", "ఏప్రిల్", "మే", "జూన్", "జులై", "ఆగస్టు", "సెప్టెంబర్", "అక్టోబర్", "నవంబర్", "డిసెంబర్"];

// Health and money. "O-" lost its minus, "₹5L" became "five rupees L", and Hindi and Telugu dropped the PM.
const BLOOD = {
  "en-IN": { about: /\bblood\b/i, "+": "positive", "-": "negative" },
  "hi-IN": { about: /ब्लड|खून|ख़ून|रक्त|\bblood\b/i, "+": "पॉजिटिव", "-": "नेगेटिव" },
  "te-IN": { about: /బ్లడ్|రక్త|\bblood\b/i, "+": "పాజిటివ్", "-": "నెగటివ్" },
};
const BIG = {
  "en-IN": (n, unit) => `₹${n} ${unit === "L" ? "lakh" : "crore"}`,
  "hi-IN": (n, unit) => `₹${n} ${unit === "L" ? "लाख" : "करोड़"}`,
  "te-IN": (n, unit) => `${n} ${unit === "L" ? (n === "1" ? "లక్ష" : "లక్షల") : n === "1" ? "కోటి" : "కోట్ల"} రూపాయలు`,
};
const PARTS = { // Morning, midday, evening and night, for a time with AM or PM.
  "hi-IN": ["सुबह", "दोपहर", "शाम", "रात"],
  "te-IN": ["ఉదయం", "మధ్యాహ్నం", "సాయంత్రం", "రాత్రి"],
};
function partOfDay(names, hour, half) {
  if (half === "a") return hour >= 4 && hour < 12 ? names[0] : null; // 12 to 3 AM has no single word, so it stays as it is.
  return hour === 12 || hour < 4 ? names[1] : hour < 7 ? names[2] : names[3];
}
function healthAndMoney(line, language) {
  line = line.replace(/(?<![\d.\p{L}\p{M}])\.(?=\d)/gu, "0."); // ".5 mg" was read as "five milligram", ten times the dose.
  const blood = BLOOD[language], big = BIG[language], parts = PARTS[language];
  if (blood?.about.test(line)) line = line.replace(/\b(AB|A|B|O)([+\-−–])(?:ve\b)?(?![\w+\-−–])/g, (all, group, sign) => `${group} ${blood[sign === "+" ? "+" : "-"]}`);
  if (big) line = line.replace(/(?:₹|\bRs\.?)\s?(\d[\d,]*(?:\.\d+)?)\s?(L|Cr)\b(?=\s|[.,;:!?।)]|$)/g, (all, n, unit) => big(n, unit));
  if (language === "te-IN") line = line.replace(/రూపాయలు\s?కి(?=\s|[.,!?]|$)/g, "రూపాయలకి");
  if (parts) line = line.replace(/(?<![\d:])(\d{1,2})(:[0-5]\d)\s?(?:([ap])\.m\.|([ap])m\b)/gi, (all, hour, minutes, dotted, plain, at, whole) => {
    const word = +hour >= 1 && +hour <= 12 ? partOfDay(parts, +hour, (dotted ?? plain).toLowerCase()) : null;
    if (!word) return all;
    return whole.slice(0, at).trimEnd().endsWith(word) ? `${hour}${minutes}` : `${word} ${hour}${minutes}`;
  });
  return line;
}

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
    // A school year such as 1965-66 stays as it is: our rewrite of it was read digit by digit too.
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
  line = healthAndMoney(line, language);
  for (const [from, to] of OWN[language] ?? []) line = line.replace(from, to);
  if (HALF[language]) {
    line = line.replace(/(?<![\d/.])(\d+)\s1\/2(?![\d/])/g, language === "en-IN" ? "$1 and a half" : "$1.5").replace(/(?<![\d/.])1\/2(?![\d/])/g, HALF[language]);
  }
  // 20-25 people. A score such as 3-2 and a phone number such as 040-123 stay as they are.
  if (TO[language]) line = line.replace(/(?<![\d/.:,-])([1-9]\d{0,2})\s?[-–]\s?([1-9]\d{0,2})(?![\d/:-])/g, (all, from, to) => (+from < +to ? `${from} ${TO[language]} ${to}` : all));
  return line;
}

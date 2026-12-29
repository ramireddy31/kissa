// Writes a line the way the voice can read it. The bug hunt (docs/bugs.md) found these forms read wrongly, again and again,
// and the rewritten lines were recorded and heard back. Only what the voice receives changes: the family still sees its own words.
const TO = { "en-IN": "to", "hi-IN": "से", "te-IN": "నుంచి", "ta-IN": "முதல்", "kn-IN": "ರಿಂದ", "ml-IN": "മുതൽ", "mr-IN": "ते", "bn-IN": "থেকে", "gu-IN": "થી", "pa-IN": "ਤੋਂ", "od-IN": "ରୁ" };
const HALF = { "en-IN": "half", "hi-IN": "आधा", "te-IN": "అర", "ta-IN": "அரை", "kn-IN": "ಅರ್ಧ", "ml-IN": "അര", "mr-IN": "अर्धा", "bn-IN": "আধা", "gu-IN": "અડધો", "pa-IN": "ਅੱਧਾ", "od-IN": "ଅଧା" };
const TELUGU_MONTHS = ["జనవరి", "ఫిబ్రవరి", "మార్చి", "ఏప్రిల్", "మే", "జూన్", "జులై", "ఆగస్టు", "సెప్టెంబర్", "అక్టోబర్", "నవంబర్", "డిసెంబర్"];

// Health and money. "O-" lost its minus, "₹5L" became "five rupees L", and ten languages dropped the PM.
const BLOOD = {
  "en-IN": { about: /\bblood\b/i, "+": "positive", "-": "negative" },
  "hi-IN": { about: /ब्लड|खून|ख़ून|रक्त|\bblood\b/i, "+": "पॉजिटिव", "-": "नेगेटिव" },
  "te-IN": { about: /బ్లడ్|రక్త|\bblood\b/i, "+": "పాజిటివ్", "-": "నెగటివ్" },
  "ta-IN": { about: /ரத்த|பிளட்|\bblood\b/i, "+": "பாசிட்டிவ்", "-": "நெகட்டிவ்" },
  "kn-IN": { about: /ರಕ್ತ|ಬ್ಲಡ್|\bblood\b/i, "+": "ಪಾಸಿಟಿವ್", "-": "ನೆಗೆಟಿವ್" },
  "ml-IN": { about: /രക്ത|ബ്ലഡ്|\bblood\b/i, "+": "പോസിറ്റീവ്", "-": "നെഗറ്റീവ്" },
  "mr-IN": { about: /रक्त|ब्लड|\bblood\b/i, "+": "पॉझिटिव्ह", "-": "निगेटिव्ह" },
  "bn-IN": { about: /রক্ত|ব্লাড|\bblood\b/i, "+": "পজিটিভ", "-": "নেগেটিভ" },
  "gu-IN": { about: /લોહી|બ્લડ|રક્ત|\bblood\b/i, "+": "પોઝિટિવ", "-": "નેગેટિવ" },
  "pa-IN": { about: /ਖੂਨ|ਖ਼ੂਨ|ਬਲੱਡ|\bblood\b/i, "+": "ਪਾਜ਼ੇਟਿਵ", "-": "ਨੈਗੇਟਿਵ" },
  "od-IN": { about: /ରକ୍ତ|ବ୍ଲଡ|\bblood\b/i, "+": "ପଜିଟିଭ", "-": "ନେଗେଟିଭ" },
};
const big = (lakh, crore, rupees) => (n, unit) => `${n} ${unit === "L" ? lakh : crore} ${rupees}`;
const BIG = {
  "en-IN": (n, unit) => `₹${n} ${unit === "L" ? "lakh" : "crore"}`,
  "hi-IN": (n, unit) => `₹${n} ${unit === "L" ? "लाख" : "करोड़"}`,
  "te-IN": (n, unit) => `${n} ${unit === "L" ? (n === "1" ? "లక్ష" : "లక్షల") : n === "1" ? "కోటి" : "కోట్ల"} రూపాయలు`,
  "ta-IN": big("லட்சம்", "கோடி", "ரூபாய்"), "kn-IN": big("ಲಕ್ಷ", "ಕೋಟಿ", "ರೂಪಾಯಿ"), "ml-IN": big("ലക്ഷം", "കോടി", "രൂപ"),
  "mr-IN": big("लाख", "कोटी", "रुपये"), "bn-IN": big("লাখ", "কোটি", "টাকা"), "gu-IN": big("લાખ", "કરોડ", "રૂપિયા"),
  "pa-IN": big("ਲੱਖ", "ਕਰੋੜ", "ਰੁਪਏ"), "od-IN": big("ଲକ୍ଷ", "କୋଟି", "ଟଙ୍କା"),
};
const PARTS = { // Morning, midday, evening and night, for a time with AM or PM. Bengali has its own word from six.
  "hi-IN": ["सुबह", "दोपहर", "शाम", "रात"], "te-IN": ["ఉదయం", "మధ్యాహ్నం", "సాయంత్రం", "రాత్రి"],
  "ta-IN": ["காலை", "மதியம்", "மாலை", "இரவு"], "kn-IN": ["ಬೆಳಿಗ್ಗೆ", "ಮಧ್ಯಾಹ್ನ", "ಸಂಜೆ", "ರಾತ್ರಿ"],
  "ml-IN": ["രാവിലെ", "ഉച്ചയ്ക്ക്", "വൈകുന്നേരം", "രാത്രി"], "mr-IN": ["सकाळी", "दुपारी", "संध्याकाळी", "रात्री"],
  "bn-IN": ["সকাল", "দুপুর", "বিকেল", "রাত", "সন্ধ্যা"], "gu-IN": ["સવારે", "બપોરે", "સાંજે", "રાત્રે"],
  "pa-IN": ["ਸਵੇਰੇ", "ਦੁਪਹਿਰੇ", "ਸ਼ਾਮ", "ਰਾਤ"], "od-IN": ["ସକାଳ", "ମଧ୍ୟାହ୍ନ", "ସନ୍ଧ୍ୟା", "ରାତି"],
};
const MINUS = { "en-IN": "minus", "hi-IN": "माइनस", "te-IN": "మైనస్", "ta-IN": "மைனஸ்", "kn-IN": "ಮೈನಸ್", "ml-IN": "മൈനസ്", "mr-IN": "मायनस", "bn-IN": "মাইনাস", "gu-IN": "માઇનસ", "pa-IN": "ਮਾਈਨਸ", "od-IN": "ମାଇନସ" };
const MICROGRAMS = { "en-IN": "micro grams", "hi-IN": "माइक्रोग्राम", "te-IN": "మైక్రోగ్రాములు", "ta-IN": "மைக்ரோகிராம்", "kn-IN": "ಮೈಕ್ರೋಗ್ರಾಂ", "ml-IN": "മൈക്രോഗ്രാം", "mr-IN": "मायक्रोग्रॅम", "bn-IN": "মাইক্রোগ্রাম", "gu-IN": "માઇક્રોગ્રામ", "pa-IN": "ਮਾਈਕ੍ਰੋਗ੍ਰਾਮ", "od-IN": "ମାଇକ୍ରୋଗ୍ରାମ" };
function partOfDay(names, hour, half) {
  if (half === "a") return hour >= 4 && hour < 12 ? names[0] : null; // 12 to 3 AM has no single word, so it stays as it is.
  return hour === 12 || hour < 4 ? names[1] : hour === 6 ? names[4] ?? names[2] : hour < 7 ? names[2] : names[3];
}
function healthAndMoney(line, language) {
  // Text copied from a chat or a web page can hide characters nobody sees: "₹12,480" was read as "twelve rupees four hundred and eighty".
  // The two joiners shape letters in Indian scripts, so they are removed only beside a number.
  line = line.replace(/[\u200B\u00AD\u2060\uFEFF]|(?<=[\d₹][,.]?)[\u200C\u200D]|[\u200C\u200D](?=[,.]?\d)/g, "");
  line = line.replace(/(\d)\s?½/g, "$1 1/2").replace(/½/g, "1/2"); // "½ tablet" lost its half. HALF, below, writes the word.
  line = line.replace(/(?<![\d.\p{L}\p{M}])\.(?=\d)/gu, "0."); // ".5 mg" was read as "five milligram", ten times the dose.
  line = line.replace(/\b([A-Z]{2})[ -]?(\d{1,2}) (KM|KG|KB|KW|MG|MJ|ML|MM|MB|CM|GB) (\d{4})\b/g, "$1-$2-$3-$4"); // "MH 03 KM 4118" is a scooter, not three kilometres.
  const blood = BLOOD[language], amount = BIG[language], parts = PARTS[language];
  if (language === "en-IN") line = line.replace(/\b(micro)(grams?)\b/gi, "$1 $2"); // As one word, the voice garbled it 4 times in 4.
  if (MICROGRAMS[language]) line = line.replace(/(\d)\s?(?:mcg|[µμ]g)\b/g, `$1 ${MICROGRAMS[language]}`);
  if (MINUS[language]) line = line.replace(/(?<![\p{L}\p{M}\d]|\d\s)[-−–](?=(?:₹|Rs\.?\s?)\d)/gu, `${MINUS[language]} `);
  if (blood?.about.test(line)) line = line.replace(/\b(AB|A|B|O)([+\-−–])(?:ve\b)?(?![\w+\-−–])/g, (all, group, sign) => `${group} ${blood[sign === "+" ? "+" : "-"]}`);
  // ₹800-1,200 a month. The second amount must be the bigger one.
  if (TO[language]) line = line.replace(/₹\s?(\d[\d,]*)\s?[-–]\s?₹?(\d(?:[\d,]*\d)?)(?![\d\/-]|[.,]\d|\s?(?:L|Cr)\b)/g, (all, from, to) => (+from.replace(/,/g, "") < +to.replace(/,/g, "") ? `₹${from} ${TO[language]} ₹${to}` : all));
  if (amount && TO[language]) line = line.replace(/₹\s?(\d+(?:\.\d+)?)\s?[-–]\s?₹?(\d+(?:\.\d+)?)\s?(L|Cr)\b(?=\s|[.,;:!?।)]|$)/g, (all, from, to, unit) => (+from < +to ? `${from} ${TO[language]} ${amount(to, unit)}` : all)); // ₹5-10L
  if (amount) line = line.replace(/(?:₹|\bRs\.?)\s?(\d[\d,]*(?:\.\d+)?)\s?(L|Cr)\b(?=\s|[.,;:!?।)]|$)/g, (all, n, unit) => amount(n, unit));
  if (language === "te-IN") line = line.replace(/రూపాయలు\s?కి(?=\s|[.,!?]|$)/g, "రూపాయలకి");
  if (language === "ta-IN") line = line.replace(/ரூபாய்\s?க்கு(?=\s|[.,!?]|$)/g, "ரூபாய்க்கு");
  if (language === "kn-IN") line = line.replace(/ರೂಪಾಯಿ\s?ಗೆ(?=\s|[.,!?]|$)/g, "ರೂಪಾಯಿಗೆ");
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
    [/\b(\d{1,2})\s?h\s?(\d{1,2})\s?m\b/g, (all, h, m) => `${h} ${h === "1" ? "hour" : "hours"} ${m} ${m === "1" ? "minute" : "minutes"}`], // "2h 45m" was read letter by letter.
  ],
  "hi-IN": [
    [/कि\.\s?मी\./g, "किलोमीटर"], [/रु\.\s?(?=\d)/g, "₹"],
    [/₹\s?44(?![\d,.]*\d|\s?(?:लाख|करोड़|हज़ार|हजार))/g, "चौवालीस रुपये"], [/(?<![\d.,:\/₹–-])44(?![\d:\/–-]|[.,]\d)/g, "चौवालीस"], // The digits 44 were read as चौंतालीस, which is not a word.
  ],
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
    line = line.replace(/(?<![\d/.])(\d+)\s1\/2(?![\d/])/g, language === "en-IN" ? "$1 and a half" : "$1.5").replace(/(?<![\d/.])1\/2(?![\d/])/g, HALF[language])
      .replace(/\bhalf (?=(?:tablet|pill|teaspoon|spoon|cup|glass)\b)/g, "half a ").replace(/आधा (?=गोली)/g, "आधी ").replace(/अर्धा (?=गोळी)/g, "अर्धी ").replace(/અડધો (?=ગોળી)/g, "અડધી ").replace(/ਅੱਧਾ (?=ਗੋਲੀ)/g, "ਅੱਧੀ "); // A tablet is feminine in these four.
  }
  // 20-25 people. A score such as 3-2 and a phone number such as 040-123 stay as they are.
  if (TO[language]) line = line.replace(/(?<![\d/.:,-])([1-9]\d{0,2})\s?[-–]\s?([1-9]\d{0,2})(?![\d/:-])/g, (all, from, to) => (+from < +to ? `${from} ${TO[language]} ${to}` : all));
  return line;
}

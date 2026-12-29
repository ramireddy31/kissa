// What families say and write in their memories: [name, language, text, how many times, voice].
// These are the last three runs: health and money in the other eight languages, new problems, and mistakes made on purpose. Earlier runs are in this file's history.
import { readable } from "../lib/readable.js";

const WRITTEN = [
  ["ta-medicine", "ta-IN", "தாத்தாவுக்கு 8:30 PM க்கு .5 mg கொடுங்கள்."],
  ["kn-medicine", "kn-IN", "ತಾತನಿಗೆ 8:30 PM ಕ್ಕೆ .5 mg ಕೊಡಿ."],
  ["ml-medicine", "ml-IN", "അപ്പൂപ്പന് 8:30 PM ന് .5 mg കൊടുക്കണം."],
  ["mr-medicine", "mr-IN", "आजोबांना 8:30 PM ला .5 mg द्या."],
  ["bn-medicine", "bn-IN", "দাদুকে 8:30 PM এ .5 mg দিও।"],
  ["gu-medicine", "gu-IN", "દાદાને 8:30 PM એ .5 mg આપજો."],
  ["pa-medicine", "pa-IN", "ਦਾਦਾ ਜੀ ਨੂੰ 8:30 PM ਤੇ .5 mg ਦੇਣਾ।"],
  ["od-medicine", "od-IN", "ଜେଜେଙ୍କୁ 8:30 PM ରେ .5 mg ଦେବ।"],
  ["ta-papers", "ta-IN", "தாத்தாவின் ரத்த வகை O-. வீட்டின் விலை ₹5L."],
  ["kn-papers", "kn-IN", "ತಾತನ ರಕ್ತದ ಗುಂಪು O-. ಮನೆಯ ಬೆಲೆ ₹5L."],
  ["ml-papers", "ml-IN", "അപ്പൂപ്പന്റെ രക്ത ഗ്രൂപ്പ് O- ആണ്. വീടിന്റെ വില ₹5L ആയിരുന്നു."],
  ["mr-papers", "mr-IN", "आजोबांचा रक्तगट O- आहे. घराची किंमत ₹5L होती."],
  ["bn-papers", "bn-IN", "দাদুর রক্তের গ্রুপ O-। বাড়ির দাম ছিল ₹5L।"],
  ["gu-papers", "gu-IN", "દાદાનું બ્લડ ગ્રુપ O- છે. ઘરની કિંમત ₹5L હતી."],
  ["pa-papers", "pa-IN", "ਦਾਦਾ ਜੀ ਦਾ ਬਲੱਡ ਗਰੁੱਪ O- ਹੈ। ਘਰ ਦੀ ਕੀਮਤ ₹5L ਸੀ।"],
  ["od-papers", "od-IN", "ଜେଜେଙ୍କ ରକ୍ତ ଗ୍ରୁପ O- ଅଟେ। ଘରର ଦାମ ₹5L ଥିଲା।"],
  ["en-hidden", "en-IN", "We paid ₹12,\u200b480 for the wedding.", 2], // A character nobody can see, as copied from a web page.
  ["en-minus", "en-IN", "Our shop's balance was -₹500.", 2],
  ["hi-minus", "hi-IN", "दुकान का हिसाब -₹500 था।"],
  ["en-tablet", "en-IN", "Give Amma ½ tablet after food.", 2],
  ["hi-tablet", "hi-IN", "अम्मा को खाने के बाद ½ गोली देना।"],
  ["en-mcg", "en-IN", "Thatha takes 50 mcg every morning.", 2],
  ["hi-mcg", "hi-IN", "दादाजी रोज़ सुबह 50 mcg लेते हैं।"],
  ["en-journey", "en-IN", "The bus took 2h 45m to reach our village.", 2],
  ["hi-forty-four", "hi-IN", "दादाजी तब 44 साल के थे।", 2],
  ["en-plate", "en-IN", "Our first scooter was MH 03 KM 4118.", 2],
  ["en-price-range", "en-IN", "Our rent was ₹800-1,200 a month.", 2],
];
// Wrong on purpose. The counting in bug-report.mjs must call every one of these wrong.
const PLANTED = [
  ["planted-dose", "en-IN", "Give Thatha five milligram at night."],
  ["planted-blood", "en-IN", "Thatha's blood group is O."],
  ["planted-lakh", "en-IN", "We sold the land for five rupees in 1998."],
  ["planted-evening", "hi-IN", "दादाजी की दवा आठ बजकर तीस मिनट पर देना।"],
  ["planted-range", "en-IN", "Amma cooked for two zero two five people every day."],
  ["planted-hidden", "en-IN", "We paid twelve rupees four hundred and eighty for the wedding."],
  ["planted-tablet", "en-IN", "Give Amma tablet after food."],
  ["planted-minus", "en-IN", "Our shop's balance was five hundred rupees."],
];

// Run 6 reached the site's daily limit partway, and run 7 read the lines that it missed.
export const BEFORE = [
  ...WRITTEN,
  ...WRITTEN.map(([name, language, text]) => [`${name}-kissa`, language, readable(text, language)]),
  ...PLANTED,
];
// Run 7 showed that the voice garbles even the whole word "micrograms". Run 8 reads that word, and our new way to write it.
const WORD = "Thatha takes 50 micrograms every morning.";
export const LINES = [
  ["en-micrograms", "en-IN", WORD, 3],
  ["en-micrograms-kissa", "en-IN", readable(WORD, "en-IN"), 3],
];

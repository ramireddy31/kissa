// What families say and write in their memories: [name, language, text, how many times, voice].
import { LONG } from "./lab-lines.mjs";

export const LINES = [
  // Lines that went wrong once, read again.
  ["en-son-of", "en-IN", "The letter said Ramu, s/o Venkat.", 2],
  ["en-room", "en-IN", "Six of us slept in a 10x12 room.", 2],
  ["en-shop-hours", "en-IN", "The shop was open 9 a.m.-5 p.m.", 2],
  ["en-colonel", "en-IN", "My uncle was Lt. Col. Reddy.", 2],
  ["en-std", "en-IN", "I was in 5th std. when we moved.", 2],
  ["en-hours", "en-IN", "The bus took 1 1/2 hours.", 2],
  ["te-school-year", "te-IN", "నేను 1965-66లో చదివాను.", 2],
  ["kn-doctor", "kn-IN", "ಡಾ. ರಾವ್ ನಮ್ಮ ಪಕ್ಕದ ಮನೆಯಲ್ಲಿದ್ದರು.", 2],
  ["hi-rupees", "hi-IN", "चाय रु. 2 की मिलती थी।", 2],
  ["te-rupees", "te-IN", "టీ రూ. 2 ఉండేది.", 2],
  ["hi-range", "hi-IN", "रोज़ 20-25 लोग खाना खाते थे।", 2],
  ["te-range", "te-IN", "రోజూ 20-25 మంది భోజనం చేసేవారు.", 2],
  // The same lines, written the way Kissa will send them.
  ["en-range-fixed", "en-IN", "Amma cooked for 20 to 25 people every day.", 2],
  ["hi-range-fixed", "hi-IN", "रोज़ 20 से 25 लोग खाना खाते थे।", 2],
  ["te-range-fixed", "te-IN", "రోజూ 20 నుంచి 25 మంది భోజనం చేసేవారు.", 2],
  ["en-half-fixed", "en-IN", "We bought half kg of sugar and 2 and a half litres of milk.", 2],
  ["hi-half-fixed", "hi-IN", "आधा किलो चीनी लाओ।", 2],
  ["te-half-fixed", "te-IN", "అర కిలో చక్కెర తెచ్చాను.", 2],
  ["en-salary-fixed", "en-IN", "He earned Rs. 250 a month.", 2],
  ["te-salary-fixed", "te-IN", "ఆయన జీతం ₹250 మాత్రమే.", 2],
  ["ta-time-fixed", "ta-IN", "காலை 5:30க்கு கிளம்பினோம்.", 2],
  ["mr-time-fixed", "mr-IN", "आम्ही सकाळी 5:30 ला निघालो.", 2],
  ["gu-time-fixed", "gu-IN", "અમે સવારે 5:30 એ નીકળ્યા.", 2],
  ["bn-time-fixed", "bn-IN", "আমরা ভোর 5:30 এ বেরিয়েছিলাম।", 2],
  ["te-date-fixed", "te-IN", "మా నాన్న 15 ఆగస్టు 1947న పుట్టారు.", 2],
  ["ta-year-fixed", "ta-IN", "நான் 1965 இல் பிறந்தேன்.", 2],
  ["mr-year-fixed", "mr-IN", "माझा जन्म 1965 साली झाला.", 2],
  ["mr-year-other", "mr-IN", "माझा जन्म १९६५ मध्ये झाला.", 2],
  ["te-kilometres-fixed", "te-IN", "మేము రోజూ 3 కిలోమీటర్లు నడిచేవాళ్ళం.", 2],
  ["te-doctor-fixed", "te-IN", "డాక్టర్ రావు గారు మా పక్కింట్లో ఉండేవారు.", 2],
  ["te-rupees-fixed", "te-IN", "టీ ₹2 ఉండేది.", 2],
  ["en-capitals-fixed", "en-IN", "What? You ate all my laddus?", 3],
  // The four acting problems from the Voice Lab, for their request IDs.
  ["te-long-whisper", "te-IN", `<whisper>${LONG["te-IN"]}`, 1],
  ["hi-long-whisper", "hi-IN", `<whisper>${LONG["hi-IN"]}`, 1],
  ["te-cry", "te-IN", "<sad>అందరూ ఇంటికి వచ్చేశారు, భోజనం సిద్ధంగా ఉంది. [CRY]", 4],
];

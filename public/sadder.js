// The last question of the listening test: which of two readings sounds sadder?
// One was asked for with the "sad" feeling. The other was asked for with tears too, and the crying after
// the words was cut off. So both say the same words, and only the voice can tell them apart.
export const WORDS = {
  "en-IN": ["Last one: which voice sounds sadder?", "First voice", "Second voice", "No difference", "Hear both again"],
  "te-IN": ["చివరిది: ఏ గొంతులో బాధ ఎక్కువగా వినిపిస్తోంది?", "మొదటి గొంతు", "రెండో గొంతు", "తేడా లేదు", "రెండూ మళ్ళీ వినండి"],
  "hi-IN": ["आखिरी सवाल: किस आवाज़ में ज़्यादा दुख सुनाई देता है?", "पहली आवाज़", "दूसरी आवाज़", "कोई फ़र्क नहीं", "दोनों फिर से सुनें"],
  "ta-IN": ["கடைசிக் கேள்வி: எந்தக் குரலில் சோகம் அதிகமாகக் கேட்கிறது?", "முதல் குரல்", "இரண்டாவது குரல்", "வித்தியாசம் இல்லை", "இரண்டையும் மீண்டும் கேளுங்கள்"],
  "kn-IN": ["ಕೊನೆಯ ಪ್ರಶ್ನೆ: ಯಾವ ಧ್ವನಿಯಲ್ಲಿ ದುಃಖ ಹೆಚ್ಚು ಕೇಳಿಸುತ್ತದೆ?", "ಮೊದಲ ಧ್ವನಿ", "ಎರಡನೇ ಧ್ವನಿ", "ವ್ಯತ್ಯಾಸ ಇಲ್ಲ", "ಎರಡನ್ನೂ ಮತ್ತೆ ಕೇಳಿ"],
  "ml-IN": ["അവസാന ചോദ്യം: ഏത് ശബ്ദത്തിലാണ് കൂടുതൽ സങ്കടം കേൾക്കുന്നത്?", "ആദ്യത്തെ ശബ്ദം", "രണ്ടാമത്തെ ശബ്ദം", "വ്യത്യാസമില്ല", "രണ്ടും വീണ്ടും കേൾക്കുക"],
  "mr-IN": ["शेवटचा प्रश्न: कोणत्या आवाजात जास्त दुःख ऐकू येते?", "पहिला आवाज", "दुसरा आवाज", "काही फरक नाही", "दोन्ही पुन्हा ऐका"],
  "bn-IN": ["শেষ প্রশ্ন: কোন গলায় বেশি দুঃখ শোনা যায়?", "প্রথম গলা", "দ্বিতীয় গলা", "কোনো তফাত নেই", "দুটোই আবার শুনুন"],
  "gu-IN": ["છેલ્લો પ્રશ્ન: કયા અવાજમાં વધારે દુઃખ સંભળાય છે?", "પહેલો અવાજ", "બીજો અવાજ", "કોઈ ફરક નથી", "બંને ફરી સાંભળો"],
  "pa-IN": ["ਆਖ਼ਰੀ ਸਵਾਲ: ਕਿਹੜੀ ਆਵਾਜ਼ ਵਿੱਚ ਜ਼ਿਆਦਾ ਦੁੱਖ ਸੁਣਾਈ ਦਿੰਦਾ ਹੈ?", "ਪਹਿਲੀ ਆਵਾਜ਼", "ਦੂਜੀ ਆਵਾਜ਼", "ਕੋਈ ਫ਼ਰਕ ਨਹੀਂ", "ਦੋਵੇਂ ਫਿਰ ਸੁਣੋ"],
  "od-IN": ["ଶେଷ ପ୍ରଶ୍ନ: କେଉଁ ସ୍ୱରରେ ଅଧିକ ଦୁଃଖ ଶୁଣାଯାଉଛି?", "ପ୍ରଥମ ସ୍ୱର", "ଦ୍ୱିତୀୟ ସ୍ୱର", "କିଛି ଫରକ ନାହିଁ", "ଦୁଇଟି ପୁଣି ଶୁଣନ୍ତୁ"]
};
// The recordings are kept as two saved stories, with one line for each language.
const CLIPS = { sad: "zAw77abAMaw8TerX4C1TcA", tears: "DDxokV87m1mLms8VsDC4gQ" };
const load = (id) => fetch(`/api/stories?id=${id}`).then((r) => r.json()).then((s) => Object.fromEntries(s.lines.map((l) => [l.text, `data:audio/mpeg;base64,${l.audio}`])));
let clips;
export const getClips = () => (clips ??= Promise.all([load(CLIPS.sad), load(CLIPS.tears)]).catch(() => { clips = undefined; return []; }));

// Asks the question in "box" and gives "sad", "tears" or "same", or nothing if the clips cannot be opened.
export async function askSadder(box, language, page, play, stop) {
  const [sad, tears] = await getClips();
  if (!sad?.[language] || !tears?.[language]) return undefined;
  const pair = [["sad", sad[language]], ["tears", tears[language]]];
  if (Math.random() < 0.5) pair.reverse(); // Neither has a fixed place.
  const [title, first, second, same, again] = WORDS[page] ?? WORDS["en-IN"];
  const make = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
  const heading = make("h2", title), choices = make("div", ""), repeat = make("button", again);
  const buttons = [first, second, same].map((text) => make("button", text));
  choices.className = "choices"; choices.append(...buttons); box.replaceChildren(heading, choices, repeat);
  let turn = 0;
  const both = () => {
    const mine = ++turn;
    const light = (i) => buttons.forEach((b, n) => b.classList.toggle("now", n === i));
    light(0); play(pair[0][1], () => setTimeout(() => { if (mine !== turn) return; light(1); play(pair[1][1], () => { if (mine === turn) light(-1); }); }, 700));
  };
  repeat.onclick = both; both();
  return new Promise((done) => buttons.forEach((b, i) => { b.onclick = () => { turn++; stop(); done(pair[i]?.[0] ?? "same"); }; }));
}

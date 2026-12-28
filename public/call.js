// After the story comes the point of Kissa: a call home. Questions that the memory left open,
// one tap to send one or open the phone, and a reminder for every Sunday.
const $ = (id) => document.getElementById(id);

// Heading, note, send, phone, reminder, and the name of the reminder in the calendar.
const WORDS = {
  "en-IN": ["Now make the call", "Ring them today. One of these can start the talk.", "Send on WhatsApp", "Open the phone", "Remind me every Sunday", "Call home"],
  "te-IN": ["ఇప్పుడు ఫోన్ చేయండి", "ఈ రోజే వాళ్లకు ఫోన్ చేయండి. వీటిలో ఒక ప్రశ్నతో మాట మొదలుపెట్టండి.", "వాట్సాప్‌లో పంపండి", "ఫోన్ తెరవండి", "ప్రతి ఆదివారం గుర్తు చేయండి", "ఇంటికి ఫోన్ చేయాలి"],
  "hi-IN": ["अब फ़ोन कीजिए", "आज ही उन्हें फ़ोन कीजिए। इनमें से एक सवाल से बात शुरू कीजिए।", "व्हाट्सऐप पर भेजिए", "फ़ोन खोलिए", "हर रविवार याद दिलाइए", "घर फ़ोन करना है"],
  "ta-IN": ["இப்போது போன் செய்யுங்கள்", "இன்றே அவர்களுக்கு போன் செய்யுங்கள். இதில் ஒரு கேள்வியோடு பேச்சைத் தொடங்குங்கள்.", "வாட்ஸ்அப்பில் அனுப்புங்கள்", "போனைத் திறங்கள்", "ஒவ்வொரு ஞாயிறும் நினைவூட்டுங்கள்", "வீட்டுக்கு போன் செய்ய வேண்டும்"],
  "kn-IN": ["ಈಗ ಫೋನ್ ಮಾಡಿ", "ಇವತ್ತೇ ಅವರಿಗೆ ಫೋನ್ ಮಾಡಿ. ಇದರಲ್ಲಿ ಒಂದು ಪ್ರಶ್ನೆಯಿಂದ ಮಾತು ಶುರು ಮಾಡಿ.", "ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಕಳುಹಿಸಿ", "ಫೋನ್ ತೆರೆಯಿರಿ", "ಪ್ರತಿ ಭಾನುವಾರ ನೆನಪಿಸಿ", "ಮನೆಗೆ ಫೋನ್ ಮಾಡಬೇಕು"],
  "ml-IN": ["ഇനി ഫോൺ വിളിക്കൂ", "ഇന്നുതന്നെ അവരെ വിളിക്കൂ. ഇതിലൊരു ചോദ്യം ചോദിച്ച് സംസാരം തുടങ്ങാം.", "വാട്സാപ്പിൽ അയക്കൂ", "ഫോൺ തുറക്കൂ", "എല്ലാ ഞായറാഴ്ചയും ഓർമ്മിപ്പിക്കൂ", "വീട്ടിലേക്ക് വിളിക്കണം"],
  "mr-IN": ["आता फोन करा", "आजच त्यांना फोन करा. यातल्या एका प्रश्नाने बोलणं सुरू करा.", "व्हॉट्सॲपवर पाठवा", "फोन उघडा", "दर रविवारी आठवण करून द्या", "घरी फोन करायचा आहे"],
  "bn-IN": ["এবার ফোন করুন", "আজই তাঁদের ফোন করুন। এর একটা প্রশ্ন দিয়ে কথা শুরু করুন।", "হোয়াটসঅ্যাপে পাঠান", "ফোন খুলুন", "প্রতি রবিবার মনে করিয়ে দিন", "বাড়িতে ফোন করতে হবে"],
  "gu-IN": ["હવે ફોન કરો", "આજે જ તેમને ફોન કરો. આમાંથી એક સવાલથી વાત શરૂ કરો.", "વોટ્સએપ પર મોકલો", "ફોન ખોલો", "દર રવિવારે યાદ કરાવો", "ઘરે ફોન કરવાનો છે"],
  "pa-IN": ["ਹੁਣ ਫ਼ੋਨ ਕਰੋ", "ਅੱਜ ਹੀ ਉਨ੍ਹਾਂ ਨੂੰ ਫ਼ੋਨ ਕਰੋ। ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਇੱਕ ਸਵਾਲ ਨਾਲ ਗੱਲ ਸ਼ੁਰੂ ਕਰੋ।", "ਵਟਸਐਪ 'ਤੇ ਭੇਜੋ", "ਫ਼ੋਨ ਖੋਲ੍ਹੋ", "ਹਰ ਐਤਵਾਰ ਯਾਦ ਕਰਵਾਓ", "ਘਰ ਫ਼ੋਨ ਕਰਨਾ ਹੈ"],
  "od-IN": ["ଏବେ ଫୋନ୍ କରନ୍ତୁ", "ଆଜି ହିଁ ତାଙ୍କୁ ଫୋନ୍ କରନ୍ତୁ। ଏଥିରୁ ଗୋଟିଏ ପ୍ରଶ୍ନରୁ କଥା ଆରମ୍ଭ କରନ୍ତୁ।", "ହ୍ୱାଟସଆପରେ ପଠାନ୍ତୁ", "ଫୋନ୍ ଖୋଲନ୍ତୁ", "ପ୍ରତି ରବିବାର ମନେ ପକାଇ ଦିଅନ୍ତୁ", "ଘରକୁ ଫୋନ୍ କରିବାକୁ ହେବ"],
};
// For the finished story, and when a story has no questions of its own. They work for any family.
const ANY = {
  "en-IN": ["What work did your father do when you were small?", "Were you afraid of the dark? Who came to find you?", "Did you have a pet at home? Who named it?"],
  "te-IN": ["మీ చిన్నప్పుడు మీ నాన్న ఏ పని చేసేవారు?", "మీకు చీకటంటే భయం ఉండేదా? మిమ్మల్ని వెతుక్కుంటూ ఎవరు వచ్చేవారు?", "మీ ఇంట్లో పెంపుడు జంతువు ఉండేదా? దానికి పేరు ఎవరు పెట్టారు?"],
  "hi-IN": ["आपके बचपन में आपके पिताजी क्या काम करते थे?", "क्या आपको अंधेरे से डर लगता था? आपको ढूँढने कौन आता था?", "क्या आपके घर में कोई पालतू जानवर था? उसका नाम किसने रखा?"],
  "ta-IN": ["உங்கள் சின்ன வயதில் உங்கள் அப்பா என்ன வேலை செய்தார்?", "உங்களுக்கு இருட்டு என்றால் பயமா? உங்களைத் தேடி யார் வருவார்கள்?", "உங்கள் வீட்டில் செல்லப்பிராணி இருந்ததா? அதற்கு யார் பெயர் வைத்தார்கள்?"],
  "kn-IN": ["ನೀವು ಚಿಕ್ಕವರಿದ್ದಾಗ ನಿಮ್ಮ ಅಪ್ಪ ಏನು ಕೆಲಸ ಮಾಡುತ್ತಿದ್ದರು?", "ನಿಮಗೆ ಕತ್ತಲೆ ಅಂದ್ರೆ ಭಯ ಇತ್ತಾ? ನಿಮ್ಮನ್ನು ಹುಡುಕಿಕೊಂಡು ಯಾರು ಬರುತ್ತಿದ್ದರು?", "ನಿಮ್ಮ ಮನೆಯಲ್ಲಿ ಸಾಕುಪ್ರಾಣಿ ಇತ್ತಾ? ಅದಕ್ಕೆ ಯಾರು ಹೆಸರಿಟ್ಟರು?"],
  "ml-IN": ["നിങ്ങളുടെ കുട്ടിക്കാലത്ത് അച്ഛന് എന്തായിരുന്നു ജോലി?", "നിങ്ങൾക്ക് ഇരുട്ട് പേടിയായിരുന്നോ? നിങ്ങളെ തിരഞ്ഞ് ആരാണ് വന്നിരുന്നത്?", "വീട്ടിൽ വളർത്തുമൃഗം ഉണ്ടായിരുന്നോ? ആരാണ് അതിന് പേരിട്ടത്?"],
  "mr-IN": ["तुमच्या लहानपणी तुमचे बाबा काय काम करायचे?", "तुम्हाला अंधाराची भीती वाटायची का? तुम्हाला शोधायला कोण यायचं?", "तुमच्या घरी पाळीव प्राणी होता का? त्याचं नाव कोणी ठेवलं?"],
  "bn-IN": ["আপনার ছোটবেলায় আপনার বাবা কী কাজ করতেন?", "আপনি কি অন্ধকারে ভয় পেতেন? আপনাকে খুঁজতে কে আসত?", "আপনাদের বাড়িতে কি পোষা প্রাণী ছিল? কে তার নাম রেখেছিল?"],
  "gu-IN": ["તમારા બાળપણમાં તમારા પપ્પા શું કામ કરતા હતા?", "તમને અંધારાની બીક લાગતી હતી? તમને શોધવા કોણ આવતું?", "તમારા ઘરે પાળેલું પ્રાણી હતું? એનું નામ કોણે પાડ્યું?"],
  "pa-IN": ["ਤੁਹਾਡੇ ਬਚਪਨ ਵਿੱਚ ਤੁਹਾਡੇ ਪਿਤਾ ਜੀ ਕੀ ਕੰਮ ਕਰਦੇ ਸਨ?", "ਕੀ ਤੁਹਾਨੂੰ ਹਨੇਰੇ ਤੋਂ ਡਰ ਲੱਗਦਾ ਸੀ? ਤੁਹਾਨੂੰ ਲੱਭਣ ਕੌਣ ਆਉਂਦਾ ਸੀ?", "ਕੀ ਤੁਹਾਡੇ ਘਰ ਕੋਈ ਪਾਲਤੂ ਜਾਨਵਰ ਸੀ? ਉਸ ਦਾ ਨਾਂ ਕਿਸ ਨੇ ਰੱਖਿਆ?"],
  "od-IN": ["ଆପଣଙ୍କ ପିଲାବେଳେ ଆପଣଙ୍କ ବାପା କି କାମ କରୁଥିଲେ?", "ଆପଣଙ୍କୁ ଅନ୍ଧାରକୁ ଡର ଲାଗୁଥିଲା କି? ଆପଣଙ୍କୁ ଖୋଜିବାକୁ କିଏ ଆସୁଥିଲା?", "ଆପଣଙ୍କ ଘରେ ପୋଷା ଜନ୍ତୁ ଥିଲା କି? ତାର ନାଁ କିଏ ଦେଇଥିଲା?"],
};

export const questionsFor = (story) => (story.questions?.length ? story.questions : ANY[story.language].map((text, i) => ({ text, plain: ANY["en-IN"][i] })));

// Six in the evening on the next Sunday, as a calendar writes it: 20270103T180000
export function nextSunday(now = new Date()) {
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + ((7 - now.getDay()) % 7 || 7));
  return `${day.getFullYear()}${String(day.getMonth() + 1).padStart(2, "0")}${String(day.getDate()).padStart(2, "0")}T18`;
}
// Apple phones open a calendar file. Everyone else gets Google Calendar, already filled in.
export function reminder(title, questions, apple, now) {
  const at = nextSunday(now), notes = questions.map((q) => q.text).join("\n");
  if (!apple) return `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: "TEMPLATE", text: title, details: notes, dates: `${at}0000/${at}1500`, recur: "RRULE:FREQ=WEEKLY;BYDAY=SU" })}`;
  const safe = (s) => s.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Kissa//EN", "BEGIN:VEVENT", `UID:${at}@kissa`, `DTSTAMP:${at}0000`, `DTSTART:${at}0000`, `DTEND:${at}1500`, "RRULE:FREQ=WEEKLY;BYDAY=SU", `SUMMARY:${safe(title)}`, `DESCRIPTION:${safe(notes)}`, "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${safe(title)}`, "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR", ""].join("\r\n"))}`;
}

export function showCall(story, page) {
  const [title, note, send, phone, remind, event] = WORDS[page] ?? WORDS["en-IN"], questions = questionsFor(story);
  const link = (text, href, main) => { const a = document.createElement("a"); a.className = main ? "file go" : "file"; a.textContent = text; a.href = href; if (href.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; } return a; };
  $("callTitle").textContent = title; $("callNote").textContent = note;
  $("asks").replaceChildren(...questions.map((q) => {
    const li = document.createElement("li"), words = document.createElement("p"), plain = document.createElement("small");
    words.lang = story.language; words.textContent = q.text;
    plain.lang = "en"; plain.textContent = story.language === "en-IN" ? "" : q.plain ?? "";
    words.append(plain);
    li.append(words, link(send, `https://wa.me/?text=${encodeURIComponent(story.id ? `${q.text}\n${location.origin}/s/${story.id}` : q.text)}`));
    return li;
  }));
  const apple = /iPhone|iPad|Macintosh/.test(navigator.userAgent), later = link(remind, reminder(event, questions, apple));
  if (apple) later.download = "kissa.ics";
  $("callActs").replaceChildren(...(/Android/.test(navigator.userAgent) ? [link(phone, "tel:", true)] : []), later);
  $("call").hidden = false;
}

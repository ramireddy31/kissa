// Words chosen by hand. The order is: Telugu, Hindi, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia.
const ORDER = ["te-IN", "hi-IN", "ta-IN", "kn-IN", "ml-IN", "mr-IN", "bn-IN", "gu-IN", "pa-IN", "od-IN"];
const ALL = {
  "Hear {name}'s voice": ["{name} గొంతు వినండి", "{name} की आवाज़ सुनें", "{name} குரலைக் கேளுங்கள்", "{name} ಅವರ ಧ್ವನಿಯನ್ನು ಕೇಳಿ", "{name} പറഞ്ഞത് കേൾക്കൂ", "{name} यांचा आवाज ऐका", "{name}-এর কণ্ঠ শুনুন", "{name} નો અવાજ સાંભળો", "{name} ਦੀ ਆਵਾਜ਼ ਸੁਣੋ", "{name} ଙ୍କ ସ୍ୱର ଶୁଣନ୍ତୁ"],
  "Take it out": ["తీసేయండి", "हटा दें", "நீக்குங்கள்", "ತೆಗೆದುಹಾಕಿ", "ഒഴിവാക്കൂ", "काढून टाका", "বাদ দিন", "કાઢી નાખો", "ਹਟਾ ਦਿਓ", "ବାହାର କରିଦିଅନ୍ତୁ"],
  "With our voices": ["మన గొంతులతో", "हमारी आवाज़ों में", "நம் குரல்களில்", "ನಮ್ಮ ಧ್ವನಿಗಳಲ್ಲಿ", "നമ്മുടെ ശബ്ദങ്ങളിൽ", "आपल्या आवाजात", "আমাদের কণ্ঠে", "આપણા અવાજમાં", "ਸਾਡੀਆਂ ਆਵਾਜ਼ਾਂ ਵਿੱਚ", "ଆମ ସ୍ୱରରେ"],
  "Hear a finished story": ["ఒక కథ వినండి", "एक कहानी सुनें", "ஒரு கதையைக் கேளுங்கள்", "ಒಂದು ಕಥೆ ಕೇಳಿ", "ഒരു കഥ കേൾക്കൂ", "एक गोष्ट ऐका", "একটি গল্প শুনুন", "એક વાર્તા સાંભળો", "ਇੱਕ ਕਹਾਣੀ ਸੁਣੋ", "ଗୋଟିଏ କାହାଣୀ ଶୁଣନ୍ତୁ"],
  "Hear it in": ["వినే భాష", "सुनने की भाषा", "கேட்கும் மொழி", "ಕೇಳುವ ಭಾಷೆ", "കേൾക്കേണ്ട ഭാഷ", "ऐकण्याची भाषा", "শোনার ভাষা", "સાંભળવાની ભાષા", "ਸੁਣਨ ਦੀ ਭਾਸ਼ਾ", "ଶୁଣିବାର ଭାଷା"],
  "She speaks": ["Kissa మాట్లాడే భాష", "Kissa की भाषा", "Kissa பேசும் மொழி", "Kissa ಮಾತನಾಡುವ ಭಾಷೆ", "Kissa സംസാരിക്കുന്ന ഭാഷ", "Kissa ची भाषा", "Kissa-র ভাষা", "Kissa ની ભાષા", "Kissa ਦੀ ਭਾਸ਼ਾ", "Kissa ର ଭାଷା"],
  "It is written in": ["లేఖ భాష", "चिट्ठी की भाषा", "கடிதத்தின் மொழி", "ಪತ್ರದ ಭಾಷೆ", "കത്തിന്റെ ഭാഷ", "पत्राची भाषा", "চিঠির ভাষা", "પત્રની ભાષા", "ਚਿੱਠੀ ਦੀ ਭਾਸ਼ਾ", "ଚିଠିର ଭାଷା"],
  "Perform it in": ["నాటకం భాష", "नाटक की भाषा", "நாடகத்தின் மொழி", "ನಾಟಕದ ಭಾಷೆ", "നാടകത്തിന്റെ ഭാഷ", "नाटकाची भाषा", "নাটকের ভাষা", "નાટકની ભાષા", "ਨਾਟਕ ਦੀ ਭਾਸ਼ਾ", "ନାଟକର ଭାଷା"],
  "Write the drama": ["నాటకం రాయండి", "नाटक लिखें", "நாடகத்தை எழுதுங்கள்", "ನಾಟಕ ಬರೆಯಿರಿ", "നാടകം എഴുതൂ", "नाटक लिहा", "নাটকটি লিখুন", "નાટક લખો", "ਨਾਟਕ ਲਿਖੋ", "ନାଟକ ଲେଖନ୍ତୁ"],
  "Perform it": ["నాటకం చూపించండి", "नाटक दिखाएँ", "நாடகத்தைக் காட்டுங்கள்", "ನಾಟಕ ತೋರಿಸಿ", "നാടകം കാണിക്കൂ", "नाटक दाखवा", "নাটকটি দেখান", "નાટક બતાવો", "ਨਾਟਕ ਦਿਖਾਓ", "ନାଟକ ଦେଖାନ୍ତୁ"],
  "Finish": ["ముగించండి", "समाप्त करें", "முடிக்கவும்", "ಮುಗಿಸಿ", "അവസാനിപ്പിക്കുക", "संपवा", "শেষ করুন", "પૂરું કરો", "ਖਤਮ ਕਰੋ", "ଶେଷ କରନ୍ତୁ"],
};
const ONE = {
  "te-IN": {
    "Their memory, performed for the whole family": "తాతయ్య, అమ్మమ్మల జ్ఞాపకాలు, కుటుంబం కోసం నాటకంగా",
    "Tell them what this story meant to you. Up to 30 seconds.": "ఈ కథ విన్నప్పుడు మీకు ఏమనిపించిందో వాళ్ళకు చెప్పండి. 30 సెకన్ల వరకు.",
    "Just looking?": "ఊరికే చూస్తున్నారా?", "Ask next time": "తర్వాతిసారి ఇవి అడగండి", "Family memories, performed": "కుటుంబ జ్ఞాపకాలు, నాటకంగా", "Delete this story": "ఈ కథను తొలగించండి", "Share this story": "ఈ కథను పంచుకోండి", "Copy link": "లింక్ కాపీ చేయండి", "Close": "మూసివేయండి",
    "Record again": "మళ్ళీ రికార్డ్ చేయండి", "Stop recording": "రికార్డింగ్ ఆపండి", "Use the exact words": "మాట్లాడిన మాటలే ఉంచండి", "Use the tidy version": "సరిచేసిన మాటలు ఉంచండి", "Calling Kissa...": "Kissaకు కాల్ చేస్తోంది...",
    "These are the exact words that were spoken.": "ఇవి వారు మాట్లాడిన అసలు మాటలు.", "Pauses, repeats and corrected slips were left out.": "ఆగిన చోట్లు, మళ్ళీ చెప్పిన మాటలు, సరిదిద్దుకున్న పొరపాట్లు తీసేశాం.",
    "Too many requests. Please wait a minute.": "చాలా ఎక్కువ సార్లు ప్రయత్నించారు. ఒక నిమిషం ఆగండి.",
  },
  "hi-IN": { "Family memories, performed": "परिवार की यादें, नाटक के रूप में", "Making your film": "आपकी फ़िल्म बन रही है", "Tell them what this story meant to you. Up to 30 seconds.": "उन्हें बताएँ कि यह कहानी सुनकर आपको कैसा लगा। 30 सेकंड तक।", "Kissa means story. Built with Sarvam AI for the Sarvam Year-End Hackathon.": "Kissa यानी कहानी। सरवम ईयर-एंड हैकाथॉन के लिए Sarvam AI से बनाया गया।" },
  "te-IN": { "With the voices of {names}": "గొంతులు: {names}", "The other voices are made by AI.": "మిగతా గొంతులు AI తయారు చేసింది.", "Choose a puppet": "ఒక బొమ్మను ఎంచుకోండి", "Choose a puppet. Hear how Kissa acts each line, then say it in your own voice. Your voice goes into the play and the film.": "ఒక బొమ్మను ఎంచుకోండి. ప్రతి మాటను Kissa ఎలా నటిస్తుందో విని, మీ గొంతుతో చెప్పండి. మీ గొంతు నాటకంలో, సినిమాలో వినిపిస్తుంది.", "Your name, for the end of the film": "సినిమా చివర చూపించడానికి మీ పేరు" },
  "mr-IN": { "Hear Kissa act it": "Kissa चा अभिनय ऐका", "Kissa heard: {words}": "Kissa ने ऐकले: {words}", "Their memory, performed for the whole family": "आजी-आजोबांच्या आठवणी, संपूर्ण कुटुंबासाठी नाटकाच्या रूपात", neutral: "साधा", happy: "आनंदी", sad: "दुःखी", angry: "रागावलेला", fear: "घाबरलेला", confused: "गोंधळलेला", whisper: "कुजबुज", shout: "ओरडणे" },
  "pa-IN": { "Their memory, performed for the whole family": "ਦਾਦਾ-ਦਾਦੀ ਦੀਆਂ ਯਾਦਾਂ, ਪੂਰੇ ਪਰਿਵਾਰ ਲਈ ਨਾਟਕ ਵਾਂਗ", Narrator: "ਕਹਾਣੀਕਾਰ", "This may not be in the memory. Please check it.": "ਹੋ ਸਕਦਾ ਹੈ ਇਹ ਯਾਦ ਵਿੱਚ ਨਾ ਹੋਵੇ। ਕਿਰਪਾ ਕਰਕੇ ਦੇਖ ਲਓ।" },
};
export const FIXES = Object.fromEntries(ORDER.map((l, i) => [l, { ...Object.fromEntries(Object.entries(ALL).map(([e, all]) => [e, all[i]])), ...ONE[l] }]));

# 35 problems, each with request IDs

**Hear them:** [kissa-family.vercel.app/bugs.html](https://kissa-family.vercel.app/bugs.html) plays each problem, and the same line after our fix.

Families write memories with dates, prices, addresses and short forms. We sent such lines to Sarvam's latest TTS model exactly as people write them, and Saaras wrote down what it heard, word for word (`verbatim`). There were 429 readings on 29 December 2026, and every request ID is kept.

- **31 problems are in the reading of the text.** They are steady: most lines went wrong every time. In 213 of 235 wrong readings, the API gave no warning.
- **29 of them no longer reach a Kissa family.** [`lib/readable.js`](../lib/readable.js) writes the line the way the voice can read it. Read again, 103 of 103 fixed lines came out right. That counts each fix as it is now: our first fix for micrograms failed and was replaced (problem 31).
- **4 are in the acting.** They have [their own report](voice-report.md).

| # | Level | Problem | Languages tried | Wrong | In Kissa |
|---|---|---|---|---|---|
| 25 | High | [“.5 mg” is read as five milligrams](#problem-25) | All 11 | 15 of 15 | Fixed, 11 of 11 right |
| 26 | High | [The blood group O- loses its minus](#problem-26) | All 11 | 15 of 15 | Fixed, 11 of 11 right |
| 27 | High | [₹5L is read as “five rupees L”](#problem-27) | All 11 | 17 of 17 | Fixed, 12 of 12 right |
| 28 | High | [8:30 PM loses its PM in ten Indian languages](#problem-28) | Hindi, Telugu, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia | 14 of 14 | Fixed, 10 of 10 right |
| 29 | High | [A hidden character changes the amount](#problem-29) | English | 2 of 2 | Fixed, 1 of 1 right |
| 30 | High | [½ tablet loses its half](#problem-30) | English, Hindi | 3 of 3 | Fixed, 2 of 2 right |
| 31 | High | [50 mcg is not read as micrograms](#problem-31) | English, Hindi | 6 of 6 | Fixed, 4 of 4 right |
| 32 | High | [-₹500 loses its minus](#problem-32) | English, Hindi | 3 of 3 | Fixed, 2 of 2 right |
| 1 | High | [A range is read digit by digit](#problem-1) | All 11 | 27 of 27 | Fixed, 18 of 18 right |
| 2 | High | [Marathi reads a year digit by digit](#problem-2) | Marathi | 9 of 9 | Fixed, 2 of 2 right |
| 3 | High | [A Tamil year with its ending is read digit by digit](#problem-3) | Tamil | 5 of 5 | Fixed, 2 of 2 right |
| 4 | High | [Telugu reads a full date with its slashes](#problem-4) | Telugu | 5 of 5 | Fixed, 2 of 2 right |
| 5 | High | [Capital letters turn words into other words](#problem-5) | English | 5 of 5 | Fixed, 3 of 3 right |
| 6 | Medium | [“O’clock” is said twice](#problem-6) | Tamil, Marathi, Gujarati, Bengali | 20 of 20 | Fixed, 8 of 8 right |
| 7 | Medium | [Half is read as “one by two”](#problem-7) | English, Hindi, Telugu, Tamil, Kannada | 20 of 20 | Fixed, 9 of 9 right |
| 8 | Medium | [The “/-” after a price is read as “by”](#problem-8) | English, Hindi, Telugu, Tamil | 20 of 20 | Fixed, 4 of 4 right |
| 9 | Medium | [₹ is read in English in Telugu and Tamil](#problem-9) | Telugu, Tamil | 14 of 14 | Fixed, 3 of 3 right |
| 10 | Medium | [The short form of rupees is not read as rupees](#problem-10) | Hindi, Telugu, Tamil | 7 of 7 | Fixed, 3 of 3 right |
| 11 | Medium | [“Dr.” is not expanded in Telugu and Kannada](#problem-11) | Telugu, Kannada | 8 of 8 | Fixed, 3 of 3 right |
| 12 | Medium | [Kilometres are garbled in Telugu](#problem-12) | Telugu | 5 of 5 | Fixed, 2 of 2 right |
| 13 | Medium | [A Telugu school year is read digit by digit](#problem-13) | Telugu | 3 of 3 | Not yet. One rewrite was read wrongly too |
| 14 | Medium | [Opening hours are read with a minus](#problem-14) | English | 3 of 3 | Fixed, 1 of 1 right |
| 15 | Medium | [The size of a room is read digit by digit](#problem-15) | English | 3 of 3 | Fixed, 1 of 1 right |
| 16 | Medium | [“St.” in an address does not become “Street”](#problem-16) | English | 4 of 5 | Fixed, 1 of 1 right |
| 17 | Medium | [“w/o” is not read as words](#problem-17) | English | 5 of 5 | Fixed, 1 of 1 right |
| 18 | Medium | [“c/o” and “s/o” are read as “c by o” and “s by o”](#problem-18) | English | 8 of 8 | Fixed, 2 of 2 right |
| 19 | Low | [“Lt. Col.” is spelled out](#problem-19) | English | 3 of 3 | Fixed, 1 of 1 right |
| 20 | Low | [Tamil and Malayalam years are said the English way](#problem-20) | Tamil, Malayalam | 6 of 6 | Nothing yet |
| 33 | Medium | [“2h 45m” is not read as hours and minutes](#problem-33) | English | 2 of 2 | Fixed, 1 of 1 right |
| 34 | Medium | [A number plate is read as kilometres](#problem-34) | English | 2 of 2 | Fixed, 1 of 1 right |
| 35 | Medium | [44 in Hindi is said with the wrong word](#problem-35) | Hindi | 2 of 2 | Fixed, 1 of 1 right |
| 21 | High | [A long whisper turns back into a normal voice](#problem-21) | All 11 | 31 of 33 tests, 3 voices, 11 languages | Records it in short pieces |
| 22 | Medium | [Sad sounds close to a plain reading in some voices](#problem-22) | See the report | Read 20 times by each of 3 voices, it showed in 13, 0 and 0 | Adds tears where the memory has them |
| 23 | Medium | [Crying can run on for seconds after the words](#problem-23) | See the report | 3 of 22 readings, then 1 of 4 here | Records twice and keeps the shorter one |
| 24 | Medium | [The same request comes back clearly higher or lower](#problem-24) | See the report | 7 of 19 back-to-back readings by one voice | Nothing yet |

**Settings:** voice `simran_hi_conversation` unless named, `pace` 1, mp3, 24000 Hz. **Level** is our judgement: High changes the meaning or loses the word.

**Not only ours.** Other teams found some of these too, with their own lines: [vox-trace](https://github.com/kBrutal/vox-trace) has “/-”, “St.” and words in capitals. It also reported the hidden character, the number plates, “2h 17m” and the Hindi 44 before us. [Bulbul Says](https://github.com/brightyorcerf/sarvam-hackathon) published “.5 mg”, “O-”, “₹5L”, “-₹500”, “½ tablet”, “5-10 ml” and the lost PM before us, most of them in 11 languages. [Anomaly](https://github.com/srishtipandey1/Anomaly) published “mcg” before us. We then checked each one with family lines of our own, and fixed them inside a working app. Two teams who hear the same thing make it more likely to be real.

**Who checks the checker?** We recorded 8 mistakes on purpose, such as “Give Thatha five milligram at night”. The counting on this page called 8 of 8 wrong. A test also makes sure that our fixes leave ordinary lines alone, including every line of our example story in 11 languages.

**What this cannot say.** Saaras can mishear, so we count a problem only when it comes back in repeats, and a line that failed once in five (an Odia year) is not listed. Some languages were tried once per line. A native speaker should confirm number 20.

**What was read well:** ages such as 69, 79 and 89 in Hindi, “King George VI”, 5'2", 45°C, '83, the 1960s, “read” and “tear” in both meanings, and full dates in ten languages.

<a id="problem-25"></a>
## 25. “.5 mg” is read as five milligrams

- **Sent:** `Give Thatha .5 mg at night.`
- **Heard:** Give Thatha five milligram at night
- **In other words:** Ten times the dose. The point is dropped without a pause
- **How often:** 15 of 15 readings
- **We suggest:** Read a number that starts with a point as “zero point five”
- **Kissa sends:** `Give Thatha 0.5 mg at night.`, heard as “Give Thatha zero point five milligram at night” (request `20261229_6f01c925-73ad-46a8-8690-3a4974e06ba7`)

<details><summary>15 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_104c761e-bfab-47a7-986b-2863e515c662` | Give Thatha .5 mg at night. | Give Thatha five milligram at night |
| `20261229_f96e17e0-3872-4f0b-9a2d-ff274202b660` | Give Thatha .5 mg at night. | Give tha tha five milligram at night |
| `20261229_37d7811c-02ba-484e-9ab7-181084b19f0f` | Give Thatha .5 mg at night. | Give tha tha five milligram at night |
| `20261229_bd479b66-71e5-4f37-ae72-f635697757a2` | दादाजी को रात में .5 mg देना। | दादाजी को रात में पाँच मिलीग्राम देना। |
| `20261229_9ce90dad-4a98-4c09-a696-5ca9b231277b` | दादाजी को रात में .5 mg देना। | दादाजी को रात में पाँच मिलिग्राम देना। |
| `20261229_b961173c-c58d-48ec-b91d-3efa66680dd3` | తాతయ్యకు రాత్రి .5 mg ఇవ్వండి. | తాతయ్యకు రాత్రి ఐదు మిల్లీగ్రామ్ ఇవ్వండి |
| `20261229_5144de59-d78b-431c-86f1-dcd7315fc6dd` | తాతయ్యకు రాత్రి .5 mg ఇవ్వండి. | తాతయ్యకు రాత్రి ఐదు మిల్లీగ్రామ్ ఇవ్వండి |
| `20261229_11f81cf8-c050-4b8d-a41b-373909bf1b5b` | தாத்தாவுக்கு 8:30 PM க்கு .5 mg கொடுங்கள். | தாத்தாவுக்கு எட்டு மணி முப்பது நிமிடம்க்கு ஐந்து மில்லிகிராம் கொடுங்கள் |
| `20261229_729de327-0632-43e0-823a-5c7eaa7cf52f` | ತಾತನಿಗೆ 8:30 PM ಕ್ಕೆ .5 mg ಕೊಡಿ. | ತಾತನಿಗೆ ಎಂಟು ಗಂಟೆ ಮೂವತ್ತು ನಿಮಿಷಕ್ಕೆ ಐದು ಮಿಲಿಗ್ರಾಂ ಕೊಡಿ |
| `20261229_a687fb8c-c884-447e-a676-e791e0a3b8a1` | അപ്പൂപ്പന് 8:30 PM ന് .5 mg കൊടുക്കണം. | അപ്പൂപ്പന് എട്ട് മണി മുപ്പത് മിനിറ്റിന് അഞ്ച് മില്ലിഗ്രാം കൊടുക്കണം |
| `20261229_6f4a43f1-f711-43ea-a6cd-e29415694f5c` | आजोबांना 8:30 PM ला .5 mg द्या. | आजोबांना आठ वाजून तीस मिनिटे ला पाच मिलीग्राम द्या |
| `20261229_9d920fbf-2d1c-4c98-a244-11a9c48dad6a` | দাদুকে 8:30 PM এ .5 mg দিও। | দাদুকে আটটা ত্রিশ মিনিটে পাঁচ মিলিগ্রাম দিও। |
| `20261229_6385a94a-b58f-4010-99b8-e45c271b220e` | દાદાને 8:30 PM એ .5 mg આપજો. | દાદાને આઠ વાગે ત્રીસ મિનિટ એ પાંચ મિલીગ્રામ આપજો |
| `20261229_4d3eea35-a5be-4598-b70a-7c3911c13599` | ਦਾਦਾ ਜੀ ਨੂੰ 8:30 PM ਤੇ .5 mg ਦੇਣਾ। | ਦਾਦਾ ਜੀ ਨੂੰ ਅੱਠ ਵੱਜ ਕੇ ਤੀਹ ਮਿੰਟ ਤੇ ਪੰਜ ਮਿਲੀਗ੍ਰਾਮ ਦੇਣਾ। |
| `20261229_7e9e4740-fad6-44be-a71c-a9ecb71345f8` | ଜେଜେଙ୍କୁ 8:30 PM ରେ .5 mg ଦେବ। | ଜେଜିଙ୍କୁ ଆଠଟା ତିରିଶ ମିନିଟ୍ରେ ପାଞ୍ଚ ମିଲିଗ୍ରାମ୍ ଦେବ। |

</details>

<a id="problem-26"></a>
## 26. The blood group O- loses its minus

- **Sent:** `Thatha's blood group is O-.`
- **Heard:** Thatha's blood group is o
- **In other words:** “Blood group is O”, which is a different blood group
- **How often:** 15 of 15 readings
- **We suggest:** Read + and - after a blood group as “positive” and “negative”
- **Kissa sends:** `Thatha's blood group is O negative.`, heard as “Thatha's blood group is o negative.” (request `20261229_b7e473a3-9214-4ff2-bf0f-2e6c48b3711a`)

<details><summary>15 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_51a52a6a-e39f-4e44-96ef-08b9c194897b` | Thatha's blood group is O-. | Thatha's blood group is o |
| `20261229_b31e4082-e9b1-41cd-b611-9214721ad5c6` | Thatha's blood group is O-. | Thatha's blood group is O. |
| `20261229_d44b5991-287f-47aa-a492-b731a9ed43c4` | Thatha's blood group is O-. | Thatha's blood group is O. |
| `20261229_4151b2e7-80a8-484c-b884-8e345ee913e4` | दादाजी का ब्लड ग्रुप O- है। | दादाजी का ब्लड ग्रुप ओ। |
| `20261229_66dbde46-e852-4e9a-b971-6538fc45fa15` | दादाजी का ब्लड ग्रुप O- है। | दादाजी का ब्लड ग्रुप ओ है। |
| `20261229_538b0225-3d23-4535-94bc-8d62e64e12a2` | తాతయ్య బ్లడ్ గ్రూప్ O- అని రాశారు. | తాతయ్య బ్లడ్ గ్రూప్ ఓ అని రాశారు. |
| `20261229_89baca8a-53d2-49fa-8e31-18984f0dabd7` | తాతయ్య బ్లడ్ గ్రూప్ O- అని రాశారు. | తాతయ్య బ్లడ్ గ్రూప్ ఓ అని రాశారు |
| `20261229_2f98faf3-2147-4821-b98d-66f15b47eec6` | தாத்தாவின் ரத்த வகை O-. வீட்டின் விலை ₹5L. | தாத்தாவின் ரத்தவகை ஓ வீட்டின் விலை ஐந்து ருபீஸ் எல் |
| `20261229_82171410-2b11-488c-bacf-f1d0a2c673d0` | ತಾತನ ರಕ್ತದ ಗುಂಪು O-. ಮನೆಯ ಬೆಲೆ ₹5L. | ತಾತನ ರಕ್ತದ ಗುಂಪು ಓ ಮನೆಯ ಬೆಲೆ ಐದು ರುಪೀಸ್ ಎಲ್ |
| `20261229_807e5058-28a0-4a94-9904-9aee6964fe98` | അപ്പൂപ്പന്റെ രക്ത ഗ്രൂപ്പ് O- ആണ്. വീടിന്റെ വില ₹5L ആയിരുന്നു. | അപ്പൂപ്പൻ്റെ രക്ത ഗ്രൂപ്പ് ഓ ആണ് വീടിൻ്റെ വില അഞ്ച് റുപ്പീസ് എൽ ആയിരുന്നു |
| `20261229_4c2128bf-7b76-4d98-946a-ee6d72193ca1` | आजोबांचा रक्तगट O- आहे. घराची किंमत ₹5L होती. | आजोबांचा रक्तगट ओ आहे घराची किंमत पाच रुपीज एल होती |
| `20261229_6418bd1f-f422-459c-bb78-4af803ee28cc` | দাদুর রক্তের গ্রুপ O-। বাড়ির দাম ছিল ₹5L। | দাদুর রক্তের গ্রুপ ও বাড়ির দাম ছিল পাঁচ রুপিজ এল। |
| `20261229_d4879c6a-3f4f-4594-b75f-0298e7d5682f` | દાદાનું બ્લડ ગ્રુપ O- છે. ઘરની કિંમત ₹5L હતી. | દાદાનું બ્લડ ગ્રુપ ઓ છે ઘરની કિંમત પાંચ રૂપીસ એલ હતી |
| `20261229_0e017a00-cc18-43da-a14b-541f327b86e3` | ਦਾਦਾ ਜੀ ਦਾ ਬਲੱਡ ਗਰੁੱਪ O- ਹੈ। ਘਰ ਦੀ ਕੀਮਤ ₹5L ਸੀ। | ਦਾਦਾ ਜੀ ਦਾ ਬਲੱਡ ਗਰੁੱਪ ਓ ਹੈ। ਘਰ ਦੀ ਕੀਮਤ ਪੰਜ ਰੁਪੀਜ਼ ਐਲ ਸੀ। |
| `20261229_74d477a8-6ef4-4ecd-8a25-0b9a00412760` | ଜେଜେଙ୍କ ରକ୍ତ ଗ୍ରୁପ O- ଅଟେ। ଘରର ଦାମ ₹5L ଥିଲା। | ଜେଜେଙ୍କ ରକ୍ତ ଗ୍ରୁପ୍ ଓ ଅଟେ ଘରର ଦାମ୍ ପାଞ୍ଚ ରୁପିଜ୍ ଏଲ୍ ଥିଲା। |

</details>

<a id="problem-27"></a>
## 27. ₹5L is read as “five rupees L”

- **Sent:** `We sold the land for ₹5L in 1998.`
- **Heard:** We sold the land for five rupees L in nineteen ninety eight
- **In other words:** Five lakh rupees becomes five rupees, and ₹1.2Cr becomes “one point two rupees cr”
- **How often:** 17 of 17 readings
- **We suggest:** Read L and Cr after an amount as “lakh” and “crore”
- **Kissa sends:** `We sold the land for ₹5 lakh in 1998.`, heard as “We sold the land for five lakh rupees in nineteen ninety eight.” (request `20261229_859e7ad4-37be-46b9-9ec7-88bb95c4e531`)

<details><summary>17 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_dae6808b-465c-49a1-9f36-5b9e5bbac197` | We sold the land for ₹5L in 1998. | We sold the land for five rupees L in nineteen ninety eight |
| `20261229_5cd83d17-49bc-42c5-bc54-be3b58d49aab` | We sold the land for ₹5L in 1998. | We sold the land for five rupees L in nineteen ninety eight |
| `20261229_6910a55c-d8ad-49a8-b3fe-d27dbd203539` | We sold the land for ₹5L in 1998. | We sold the land for five rupees L in nineteen ninety eight |
| `20261229_9f9940ca-9e00-46da-8e9f-7f36eb07ae3d` | The house cost ₹1.2Cr in 1998. | The house cost one point two rupees c r in nineteen ninety eight |
| `20261229_d2330b88-667e-45ff-8e7a-756ccbd9745b` | The house cost ₹1.2Cr in 1998. | The house cost one point two rupees c r in nineteen ninety eight |
| `20261229_77ff1b8a-9253-4dfb-9899-3ef87a9fb12c` | हमने ज़मीन ₹5L में बेची। | हमने ज़मीन पाँच रुपये एल में बेची। |
| `20261229_aeb8a203-cec5-4018-abc5-28917fd19763` | हमने ज़मीन ₹5L में बेची। | हमने ज़मीन पाँच रुपये एल में बेची। |
| `20261229_6422a3c1-1e8f-4475-be0e-3cb81b78327a` | మేము పొలం ₹5L కి అమ్మాము. | మేము పొలం ఐదు రూపీస్ ఎలికి అమ్మాము |
| `20261229_e7968280-d2cb-4c8d-b5e0-31f0af8b4239` | మేము పొలం ₹5L కి అమ్మాము. | మేము పొలం ఐదు రూపీస్ ఎల్కి అమ్మాము |
| `20261229_2f98faf3-2147-4821-b98d-66f15b47eec6` | தாத்தாவின் ரத்த வகை O-. வீட்டின் விலை ₹5L. | தாத்தாவின் ரத்தவகை ஓ வீட்டின் விலை ஐந்து ருபீஸ் எல் |
| `20261229_82171410-2b11-488c-bacf-f1d0a2c673d0` | ತಾತನ ರಕ್ತದ ಗುಂಪು O-. ಮನೆಯ ಬೆಲೆ ₹5L. | ತಾತನ ರಕ್ತದ ಗುಂಪು ಓ ಮನೆಯ ಬೆಲೆ ಐದು ರುಪೀಸ್ ಎಲ್ |
| `20261229_807e5058-28a0-4a94-9904-9aee6964fe98` | അപ്പൂപ്പന്റെ രക്ത ഗ്രൂപ്പ് O- ആണ്. വീടിന്റെ വില ₹5L ആയിരുന്നു. | അപ്പൂപ്പൻ്റെ രക്ത ഗ്രൂപ്പ് ഓ ആണ് വീടിൻ്റെ വില അഞ്ച് റുപ്പീസ് എൽ ആയിരുന്നു |
| `20261229_4c2128bf-7b76-4d98-946a-ee6d72193ca1` | आजोबांचा रक्तगट O- आहे. घराची किंमत ₹5L होती. | आजोबांचा रक्तगट ओ आहे घराची किंमत पाच रुपीज एल होती |
| `20261229_6418bd1f-f422-459c-bb78-4af803ee28cc` | দাদুর রক্তের গ্রুপ O-। বাড়ির দাম ছিল ₹5L। | দাদুর রক্তের গ্রুপ ও বাড়ির দাম ছিল পাঁচ রুপিজ এল। |
| `20261229_d4879c6a-3f4f-4594-b75f-0298e7d5682f` | દાદાનું બ્લડ ગ્રુપ O- છે. ઘરની કિંમત ₹5L હતી. | દાદાનું બ્લડ ગ્રુપ ઓ છે ઘરની કિંમત પાંચ રૂપીસ એલ હતી |
| `20261229_0e017a00-cc18-43da-a14b-541f327b86e3` | ਦਾਦਾ ਜੀ ਦਾ ਬਲੱਡ ਗਰੁੱਪ O- ਹੈ। ਘਰ ਦੀ ਕੀਮਤ ₹5L ਸੀ। | ਦਾਦਾ ਜੀ ਦਾ ਬਲੱਡ ਗਰੁੱਪ ਓ ਹੈ। ਘਰ ਦੀ ਕੀਮਤ ਪੰਜ ਰੁਪੀਜ਼ ਐਲ ਸੀ। |
| `20261229_74d477a8-6ef4-4ecd-8a25-0b9a00412760` | ଜେଜେଙ୍କ ରକ୍ତ ଗ୍ରୁପ O- ଅଟେ। ଘରର ଦାମ ₹5L ଥିଲା। | ଜେଜେଙ୍କ ରକ୍ତ ଗ୍ରୁପ୍ ଓ ଅଟେ ଘରର ଦାମ୍ ପାଞ୍ଚ ରୁପିଜ୍ ଏଲ୍ ଥିଲା। |

</details>

<a id="problem-28"></a>
## 28. 8:30 PM loses its PM in ten Indian languages

- **Sent:** `दादाजी की दवा 8:30 PM पर देना।`
- **Heard:** दादाजी की दवा आठ बजकर तीस मिनट पर देना।
- **In other words:** “Eight thirty”, with no morning or night, for a medicine
- **How often:** 14 of 14 readings
- **We suggest:** Say the part of the day, such as रात or రాత్రి
- **Kissa sends:** `दादाजी की दवा रात 8:30 पर देना।`, heard as “दादाजी की दवा रात आठ बजकर तीस मिनट पर देना।” (request `20261229_0047b615-07dc-406f-9da7-bf6509ae676d`)

<details><summary>14 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_53f09209-421e-4a97-bd7c-78c03df4839c` | दादाजी की दवा 8:30 PM पर देना। | दादाजी की दवा आठ बजकर तीस मिनट पर देना। |
| `20261229_912c0dca-1067-4162-b135-b71e406050ff` | दादाजी की दवा 8:30 PM पर देना। | दादाजी की दवा आठ बजकर तीस मिनट पर देना। |
| `20261229_18cf67e7-b6bc-4da2-9c64-1dc5cf9b3c88` | दादाजी की दवा 8:30 PM पर देना। | दादाजी की दवा आठ बजकर तीस मिनट पर देना। |
| `20261229_079b3ba4-f0b3-486f-8386-4c8c5e921010` | తాతయ్య మందు 8:30 PM కి ఇవ్వండి. | తాతయ్య మందు ఎనిమిది గంటల ముప్పై నిమిషాలకి ఇవ్వండి |
| `20261229_1d771866-0a83-4fb2-8de5-325ba347ba85` | తాతయ్య మందు 8:30 PM కి ఇవ్వండి. | తాతయ్య మందు ఎనిమిది గంటల ముప్పై నిమిషాలకి ఇవ్వండి |
| `20261229_f53b17bf-d203-40b0-bec2-efa3c77eb69d` | తాతయ్య మందు 8:30 PM కి ఇవ్వండి. | తాతయ్య మందు ఎనిమిది గంటల ముప్పై నిమిషాలకి ఇవ్వండి |
| `20261229_11f81cf8-c050-4b8d-a41b-373909bf1b5b` | தாத்தாவுக்கு 8:30 PM க்கு .5 mg கொடுங்கள். | தாத்தாவுக்கு எட்டு மணி முப்பது நிமிடம்க்கு ஐந்து மில்லிகிராம் கொடுங்கள் |
| `20261229_729de327-0632-43e0-823a-5c7eaa7cf52f` | ತಾತನಿಗೆ 8:30 PM ಕ್ಕೆ .5 mg ಕೊಡಿ. | ತಾತನಿಗೆ ಎಂಟು ಗಂಟೆ ಮೂವತ್ತು ನಿಮಿಷಕ್ಕೆ ಐದು ಮಿಲಿಗ್ರಾಂ ಕೊಡಿ |
| `20261229_a687fb8c-c884-447e-a676-e791e0a3b8a1` | അപ്പൂപ്പന് 8:30 PM ന് .5 mg കൊടുക്കണം. | അപ്പൂപ്പന് എട്ട് മണി മുപ്പത് മിനിറ്റിന് അഞ്ച് മില്ലിഗ്രാം കൊടുക്കണം |
| `20261229_6f4a43f1-f711-43ea-a6cd-e29415694f5c` | आजोबांना 8:30 PM ला .5 mg द्या. | आजोबांना आठ वाजून तीस मिनिटे ला पाच मिलीग्राम द्या |
| `20261229_9d920fbf-2d1c-4c98-a244-11a9c48dad6a` | দাদুকে 8:30 PM এ .5 mg দিও। | দাদুকে আটটা ত্রিশ মিনিটে পাঁচ মিলিগ্রাম দিও। |
| `20261229_6385a94a-b58f-4010-99b8-e45c271b220e` | દાદાને 8:30 PM એ .5 mg આપજો. | દાદાને આઠ વાગે ત્રીસ મિનિટ એ પાંચ મિલીગ્રામ આપજો |
| `20261229_4d3eea35-a5be-4598-b70a-7c3911c13599` | ਦਾਦਾ ਜੀ ਨੂੰ 8:30 PM ਤੇ .5 mg ਦੇਣਾ। | ਦਾਦਾ ਜੀ ਨੂੰ ਅੱਠ ਵੱਜ ਕੇ ਤੀਹ ਮਿੰਟ ਤੇ ਪੰਜ ਮਿਲੀਗ੍ਰਾਮ ਦੇਣਾ। |
| `20261229_7e9e4740-fad6-44be-a71c-a9ecb71345f8` | ଜେଜେଙ୍କୁ 8:30 PM ରେ .5 mg ଦେବ। | ଜେଜିଙ୍କୁ ଆଠଟା ତିରିଶ ମିନିଟ୍ରେ ପାଞ୍ଚ ମିଲିଗ୍ରାମ୍ ଦେବ। |

</details>

<a id="problem-29"></a>
## 29. A hidden character changes the amount

- **Sent:** `We paid ₹12,​480 for the wedding.`
- **Heard:** We paid twelve rupees four hundred and eighty for the wedding.
- **In other words:** ₹12,480 becomes “twelve rupees four hundred and eighty”. Text copied from a web page can carry a character that nobody sees
- **How often:** 2 of 2 readings
- **We suggest:** Drop zero-width characters before reading a number
- **Kissa sends:** `We paid ₹12,480 for the wedding.`, heard as “We paid twelve thousand four hundred and eighty rupees for the wedding” (request `20261229_c9b1432e-fb59-413d-babf-e1ffdc659278`)

<details><summary>2 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_2392a526-bd40-434e-bec0-715951f99405` | We paid ₹12,​480 for the wedding. | We paid twelve rupees four hundred and eighty for the wedding. |
| `20261229_f2fdf81f-82cc-4dd1-9350-7f2cd698ba85` | We paid ₹12,​480 for the wedding. | We paid twelve rupees four hundred and eighty for the wedding |

</details>

<a id="problem-30"></a>
## 30. ½ tablet loses its half

- **Sent:** `Give Amma ½ tablet after food.`
- **Heard:** Give Amma tablet after food.
- **In other words:** The dose is gone from the sentence
- **How often:** 3 of 3 readings
- **We suggest:** Read ½ as “half”, in each language
- **Kissa sends:** `Give Amma half a tablet after food.`, heard as “Give Amma half a tablet after food.” (request `20261229_44034fa5-e210-4c45-91a6-7b3bb68cb764`)

<details><summary>3 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_4329c90b-8d97-423b-9c10-c096aa58061d` | Give Amma ½ tablet after food. | Give Amma tablet after food. |
| `20261229_9d5920ee-3a32-40c8-b5a9-8b93992c50b6` | Give Amma ½ tablet after food. | Give Amma tablet after food. |
| `20261229_b31413cf-a7b2-43f1-ac97-ce60eb9388ff` | अम्मा को खाने के बाद ½ गोली देना। | अम्मा को खाने के बाद गोली देना। |

</details>

<a id="problem-31"></a>
## 31. 50 mcg is not read as micrograms

- **Sent:** `Thatha takes 50 mcg every morning.`
- **Heard:** Thatha takes fifty mg every morning
- **In other words:** Saaras heard “fifty mg” in English, a thousand times the dose. In Hindi the unit was not a word
- **How often:** 6 of 6 readings
- **We suggest:** Read mcg and µg as “micrograms”, and say that word clearly in English: written in full, it was garbled 4 of 4 times, once in our own first fix, which we then changed. It came out as words like “micromats”
- **Kissa sends:** `Thatha takes 50 micro grams every morning.`, heard as “Thatha takes fifty micrograms every morning” (request `20261229_bbe27d74-a21a-4639-bbee-103a52e628b0`)

<details><summary>6 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_bdf26c55-6464-4883-b251-2fb27a73a2ae` | Thatha takes 50 mcg every morning. | Thatha takes fifty mg every morning |
| `20261229_4bf0eec2-93ef-4dcb-b6b5-d5cc84994804` | Thatha takes 50 mcg every morning. | Thatha takes fifty mg every morning. |
| `20261229_9689d752-c299-4fbe-9364-98c786634f1d` | Thatha takes 50 micrograms every morning. | Thatha takes fifty micromet every morning. |
| `20261229_8a61eb99-2c94-4fb0-a0dc-f9ccc013800e` | Thatha takes 50 micrograms every morning. | Thatha takes fifty micromat every morning |
| `20261229_bc67eb76-8fb1-4670-aae7-1a13d4767757` | Thatha takes 50 micrograms every morning. | Thatha takes fifty microumg of every morning |
| `20261229_734ba861-1c3b-41c2-ae73-045740b0e1d6` | दादाजी रोज़ सुबह 50 mcg लेते हैं। | दादाजी रोज़ सुबह पचास मैगिन लेते हैं। |

</details>

<a id="problem-32"></a>
## 32. -₹500 loses its minus

- **Sent:** `Our shop's balance was -₹500.`
- **Heard:** Our shop's balance was five hundred rupees.
- **In other words:** “Balance was five hundred rupees”: a debt sounds like savings
- **How often:** 3 of 3 readings
- **We suggest:** Say “minus” before the amount
- **Kissa sends:** `Our shop's balance was minus ₹500.`, heard as “Our shop's balance was minus five hundred rupees” (request `20261229_d7875802-2406-48cc-91ba-8a62b27f9c80`)

<details><summary>3 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_3cd1b3d3-0221-48da-918a-fa8b59c21c87` | Our shop's balance was -₹500. | Our shop's balance was five hundred rupees. |
| `20261229_9e78c036-7f53-411d-8d8e-8e906542fbbb` | Our shop's balance was -₹500. | Our shop's balance was five hundred rupees. |
| `20261229_422041c2-437e-4616-a14c-9d142bdd7175` | दुकान का हिसाब -₹500 था। | दुकान का हिसाब पाँच सौ रुपये था। |

</details>

<a id="problem-1"></a>
## 1. A range is read digit by digit

- **Sent:** `Amma cooked for 20-25 people every day.`
- **Heard:** Amma cooked for two zero two five people every day
- **In other words:** “two zero two five people”, so 20 to 25 people sounds like a code
- **How often:** 27 of 27 readings
- **We suggest:** Read a number, a dash and a bigger number as “20 to 25”
- **Kissa sends:** `Amma cooked for 20 to 25 people every day.`, heard as “Amma cooked for twenty to twenty five people every day” (request `20261229_4f2073ff-ea67-4fe2-bb1f-b1528126d08c`)

<details><summary>27 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_a41a42f0-7ea6-405e-b68e-10badc248767` | Amma cooked for 20-25 people every day. | Amma cooked for two zero two five people every day |
| `20261229_1ad4fada-30d0-4cb8-ab01-3568ec6ebca4` | Amma cooked for 20-25 people every day. | Amma cooked for two zero to five people every day |
| `20261229_bdcf874b-46e6-4d19-86db-cfefd35d15b8` | Amma cooked for 20-25 people every day. | Amma cooked for two zero two five people every day |
| `20261229_61c0a8c2-32dd-4c54-89f0-b9f9844034a0` | Amma cooked for 20-25 people every day. | Amma cooked for two zero to five people every day |
| `20261229_ce326238-6236-4b9b-97fb-205d25f2819a` | Amma cooked for 20-25 people every day. | Amma cooked for two zero two five people every day |
| `20261229_6bbad83a-a5f0-446c-847b-2c1cf9945817` | रोज़ 20-25 लोग खाना खाते थे। | रोज़ दो शून्य दो पाँच लोग खाना खाते थे। |
| `20261229_10a2b81a-5a37-44f3-b7cb-39bccff7d9d8` | रोज़ 20-25 लोग खाना खाते थे। | रोज़ दो शून्य दो पाँच लोग खाना खाते थे। |
| `20261229_fd782c5b-b891-4ad2-a7bd-4753e58973ed` | रोज़ 20-25 लोग खाना खाते थे। | रोज़ दो शून्य दो पाँच लोग खाना खाते थे। |
| `20261229_bc190a10-d93d-4ee7-bb29-82ff578f3c4e` | రోజూ 20-25 మంది భోజనం చేసేవారు. | రోజు రెండు సున్నా రెండు ఐదు మంది భోజనం చేసేవారు |
| `20261229_e8764fc6-13b7-4afe-bbd8-04313b753313` | రోజూ 20-25 మంది భోజనం చేసేవారు. | రోజు రెండు సున్నా రెండు ఐదు మంది భోజనం చేసేవారు |
| `20261229_cb5f57d3-3612-46c9-9ba4-3ac57fb1e811` | రోజూ 20-25 మంది భోజనం చేసేవారు. | రోజు రెండు సున్నా రెండు ఐదు మంది భోజనం చేసేవారు |
| `20261229_2ba3d2bb-14d0-4a8a-8d43-37ad45146b74` | தினமும் 20-25 பேர் சாப்பிடுவார்கள். | தினமும் இரண்டு பூஜ்ஜியம் இரண்டு ஐந்து பேர் சாப்பிடுவார்கள் |
| `20261229_e4e7c8ca-03b7-48b4-9956-09a1a583458f` | ದಿನಾ 20-25 ಜನ ಊಟ ಮಾಡುತ್ತಿದ್ದರು. | ದಿನಾ ಎರಡು ಸೊನ್ನೆ ಎರಡು ಐದು ಜನ ಊಟ ಮಾಡುತ್ತಿದ್ದರು |
| `20261229_0aa21a71-bfa1-4f46-918a-c70df2b3c9c6` | ദിവസവും 20-25 പേർ ഊണ് കഴിക്കും. | ദിവസവും രണ്ട് പൂജ്യം രണ്ട് അഞ്ച് പേർ ഊണ് കഴിക്കും |
| `20261229_37098aaa-ea12-4743-88c9-97bade1ccb2e` | रोज 20-25 लोक जेवायचे. | रोज दोन शून्य दोन पाच लोक जेवायचे |
| `20261229_5a0574aa-5b0b-4cc7-afed-c1c38c8d0428` | রোজ 20-25 জন লোক খেত। | রোজ দুই শূন্য দুই পাঁচ জন লোক খেত। |
| `20261229_f77f1c3a-a724-4036-acdb-870b196de4e8` | રોજ 20-25 લોકો જમતા હતા. | રોજ બે શૂન્ય બે પાંચ લોકો જમતા હતા |
| `20261229_f09a5814-fd54-405e-8c4d-7e0613d18a95` | ਰੋਜ਼ 20-25 ਲੋਕ ਖਾਣਾ ਖਾਂਦੇ ਸਨ। | ਰੋਜ਼ ਦੋ ਸਿਫ਼ਰ ਦੋ ਪੰਜ ਲੋਕ ਖਾਣਾ ਖਾਂਦੇ ਸਨ। |
| `20261229_af0226d1-c50d-4884-a405-daabace7896a` | ପ୍ରତିଦିନ 20-25 ଲୋକ ଖାଉଥିଲେ। | ପ୍ରତିଦିନ ଦୁଇ ଶୂନ୍ୟ ଦୁଇ ପାଞ୍ଚ ଲୋକ ଖାଉଥିଲେ। |
| `20261229_d757770f-e876-4291-909e-3a1b72b7e096` | Give Amma 5-10 ml after food. | Give Amma five one zero ml after food. |
| `20261229_702ce823-9708-4670-9c7a-2dddb3feac57` | Give Amma 5-10 ml after food. | Give Amma five one zero ml after food. |
| `20261229_852cb36c-15a3-42e0-8f49-bfb2f0d46c74` | अम्मा को खाने के बाद 5-10 ml देना। | अम्मा को खाने के बाद पाँच एक शून्य एम एल देना। |
| `20261229_c70191bf-eaa3-44b9-ab3f-973441c1c9c1` | अम्मा को खाने के बाद 5-10 ml देना। | अम्मा को खाने के बाद पाँच एक शून्य एम एल देना। |
| `20261229_89e0bdab-8e4c-49ca-8933-f64753dd6fb8` | అమ్మకు భోజనం తర్వాత 5-10 ml ఇవ్వండి. | అమ్మకు భోజనం తర్వాత ఐదు ఒకటి సున్నా ఎంఎల్ ఇవ్వండి |
| `20261229_4befcdb4-9477-427e-8490-52dd150b0a7f` | అమ్మకు భోజనం తర్వాత 5-10 ml ఇవ్వండి. | అమ్మకు భోజనం తర్వాత ఐదు ఒకటి సున్నా ఎంఎల్ ఇవ్వండి |
| `20261229_ac54ac38-bd34-48a4-8976-f8a55b4b3278` | Our rent was ₹800-1,200 a month. | Our rent was eight hundred R rupees one two hundred a month |
| `20261229_6b419adc-eb19-4302-8089-0ea63fdf8f38` | Our rent was ₹800-1,200 a month. | Our rent was eight hundred R rupees one two hundred a month. |

</details>

<a id="problem-2"></a>
## 2. Marathi reads a year digit by digit

- **Sent:** `माझा जन्म १९६५ साली झाला.`
- **Heard:** माझा जन्म एक नऊ सहा पाच साली झाला
- **In other words:** “one nine six five”. The same year inside a full date is read well
- **How often:** 9 of 9 readings
- **We suggest:** Read a four-digit year as a year in Marathi, as in Hindi
- **Kissa sends:** `माझा जन्म एकोणीसशे 65 साली झाला.`, heard as “माझा जन्म एकोणीसशे पासष्ट साली झाला” (request `20261229_28f1b0f9-4a1c-4e16-a087-77e21fb77a1b`)

<details><summary>9 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_783001df-c087-4191-9054-913be3847fe4` | माझा जन्म १९६५ साली झाला. | माझा जन्म एक नऊ सहा पाच साली झाला |
| `20261229_ee448dde-700a-4213-a89f-4c78993bd43a` | माझा जन्म १९६५ साली झाला. | माझा जन्म एक नऊ सहा पाच साली झाला |
| `20261229_d2f615e2-330a-4acd-87a9-b282386e4145` | माझा जन्म १९६५ साली झाला. | माझा जन्म एक नऊ सहा पाच साली झाला |
| `20261229_31537ef9-4513-4091-81c3-ae6c35022dae` | माझा जन्म १९६५ साली झाला. | माझा जन्म एक नऊ सहा पाच साली झाला |
| `20261229_ab320f7c-d29e-4abf-8f1a-164f7bfce7a4` | माझा जन्म १९६५ साली झाला. | माझा जन्म एक नऊ सहा पाच साली झाला |
| `20261229_1b698e9b-1bde-4adc-a770-cb36dd70e1de` | माझा जन्म 1965 साली झाला. | माझा जन्म एक नऊ सहा पाच साली झाला |
| `20261229_9784c614-3525-4d59-852f-ad5781c86279` | माझा जन्म 1965 साली झाला. | माझा जन्म एक नऊ सहा पाच साली झाला |
| `20261229_2af375f3-ba5d-4f82-9e13-bede88ea49d2` | माझा जन्म १९६५ मध्ये झाला. | माझा जन्म एक नऊ सहा पाच मध्ये झाला |
| `20261229_68d66ec0-9493-45e3-bd7d-edc6d7f628f6` | माझा जन्म १९६५ मध्ये झाला. | माझा जन्म एक नऊ सहा पाच मध्ये झाला |

</details>

<a id="problem-3"></a>
## 3. A Tamil year with its ending is read digit by digit

- **Sent:** `நான் 1965-ல் பிறந்தேன்.`
- **Heard:** நான் ஒன்று ஒன்பது ஆறு ஐந்தில் பிறந்தேன்
- **In other words:** “one nine six five”, for the usual way to write “in 1965”
- **How often:** 5 of 5 readings
- **We suggest:** Read the number before -ல் as a year
- **Kissa sends:** `நான் 1965 இல் பிறந்தேன்.`, heard as “நான் பத்தொன்பது நூறு அறுபத்து ஐந்து இல் பிறந்தேன்” (request `20261229_6a7857da-4c12-47bf-a0df-195db60f3ef5`)

<details><summary>5 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_e0517a3e-42f1-4d78-b6cc-4fe15486a17d` | நான் 1965-ல் பிறந்தேன். | நான் ஒன்று ஒன்பது ஆறு ஐந்தில் பிறந்தேன் |
| `20261229_71d975b8-f737-448c-abde-d9fe5f91601c` | நான் 1965-ல் பிறந்தேன். | நான் ஒன்று ஒன்பது ஆறு ஐந்தில் பிறந்தேன் |
| `20261229_a53a42e9-7097-4d37-b970-47d43421ca07` | நான் 1965-ல் பிறந்தேன். | நான் ஒன்று ஒன்பது ஆறு ஐந்தில் பிறந்தேன் |
| `20261229_c737d297-d061-47be-ba10-9bb26921a7f6` | நான் 1965-ல் பிறந்தேன். | நான் ஒன்று ஒன்பது ஆறு ஐந்தில் பிறந்தேன் |
| `20261229_db477ce2-234c-4b42-b860-b07005a931d5` | நான் 1965-ல் பிறந்தேன். | நான் ஒன்று ஒன்பது ஆறு ஐந்து இல் பிறந்தேன் |

</details>

<a id="problem-4"></a>
## 4. Telugu reads a full date with its slashes

- **Sent:** `మా నాన్న 15/08/1947న పుట్టారు.`
- **Heard:** మా నాన్న పదిహేను బై సున్నా ఎనిమిది బై ఒక వెయ్యి తొమ్మిది వందల నలభై ఏడున పుట్టారు
- **In other words:** “fifteen by zero eight by 1947”. The other ten languages say the month
- **How often:** 5 of 5 readings
- **We suggest:** Give Telugu the date reading that the other languages have
- **Kissa sends:** `మా నాన్న 15 ఆగస్టు 1947న పుట్టారు.`, heard as “మా నాన్న పదిహేనవ ఆగస్టు ఒక వెయ్యి తొమ్మిది వందల నలభై ఏడున పుట్టారు” (request `20261229_e25b4cfb-f9a6-4a2d-bdec-695590b28b1e`)

<details><summary>5 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_77c16e54-8a72-4f33-9277-b2313bcaddf0` | మా నాన్న 15/08/1947న పుట్టారు. | మా నాన్న పదిహేను బై సున్నా ఎనిమిది బై ఒక వెయ్యి తొమ్మిది వందల నలభై ఏడున పుట్టారు |
| `20261229_02059711-e015-49a1-9a9e-76c14a461309` | మా నాన్న 15/08/1947న పుట్టారు. | మా నాన్న పదిహేను బై సున్నా ఎనిమిది బై ఒక వెయ్యి తొమ్మిది వందల నలభై ఏడున పుట్టారు |
| `20261229_fd085130-f783-4c1b-bd96-2f0d9e45bff5` | మా నాన్న 15/08/1947న పుట్టారు. | మా నాన్న పదిహేను బై సున్నా ఎనిమిది బై ఒక వెయ్యి తొమ్మిది వందల నలభై ఏడున |
| `20261229_1ce51218-1ae0-412d-b75d-d885ba4fa184` | మా నాన్న 15/08/1947న పుట్టారు. | మా నాన్న పదిహేను బై సున్నా ఎనిమిది బై ఒక వెయ్యి తొమ్మిది వందల నలభై ఏడున పుట్టారు |
| `20261229_b4af2aea-de26-4a61-8850-fb68f254b695` | మా నాన్న 15/08/1947న పుట్టారు. | మా నాన్న పదిహేను బై సున్నా ఎనిమిది బై ఒక వెయ్యి తొమ్మిది వందల నలభై ఏడున పుట్టారు |

</details>

<a id="problem-5"></a>
## 5. Capital letters turn words into other words

- **Sent:** `WHAT? YOU ATE ALL MY LADDUS?`
- **Heard:** What you a-te all my laddis?
- **In other words:** Saaras heard “lettuce”, “lads” and “ladders”. In small letters it heard “laddus” every time
- **How often:** 5 of 5 readings
- **We suggest:** Read a sentence in capitals as the same words in small letters
- **Kissa sends:** `What? You ate all my laddus?`, heard as “What? You ate all my laddus?” (request `20261229_cd6805df-5d6c-43e0-8fa3-0a39d3b85a8b`)

<details><summary>5 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_786ba23f-872b-4b9a-97e3-4d29d33a3b8a` | WHAT? YOU ATE ALL MY LADDUS? | What you a-te all my laddis? |
| `20261229_30a72e80-32a2-462d-8ce1-8f16d52a0036` | WHAT? YOU ATE ALL MY LADDUS? | What? You ate all my lettuce? |
| `20261229_e2421b57-740b-4b1e-bbf1-7e706fb9899d` | WHAT? YOU ATE ALL MY LADDUS? | What? You, a day, all my lads? |
| `20261229_87d740ec-61d1-4395-bd53-5c39d8861d72` | WHAT? YOU ATE ALL MY LADDUS? | What you etyol my laddis |
| `20261229_211ff4e9-c7ee-485e-a492-12a0e5835507` | WHAT? YOU ATE ALL MY LADDUS? | What? You would take all my ladders? |

</details>

<a id="problem-6"></a>
## 6. “O’clock” is said twice

- **Sent:** `காலை 5:30 மணிக்கு கிளம்பினோம்.`
- **Heard:** காலை ஐந்து மணி முப்பது நிமிடம் மணிக்கு கிளம்பினோம்
- **In other words:** “five o’clock thirty minutes o’clock”, in four languages
- **How often:** 20 of 20 readings
- **We suggest:** Leave out the added words when the text already has them
- **Kissa sends:** `காலை 5:30க்கு கிளம்பினோம்.`, heard as “காலை ஐந்து முப்பதுக்கு கிளம்பினோம்” (request `20261229_ddc5a9a7-3769-463e-bce5-32678489f881`)

<details><summary>20 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_18abd662-c13c-4e2c-a3dc-0cf707113976` | காலை 5:30 மணிக்கு கிளம்பினோம். | காலை ஐந்து மணி முப்பது நிமிடம் மணிக்கு கிளம்பினோம் |
| `20261229_953bd7a8-5507-4907-81a7-a9767fb3fd49` | காலை 5:30 மணிக்கு கிளம்பினோம். | காலை ஐந்து மணி முப்பது நிமிடம் மணிக்கு கிளம்பினோம் |
| `20261229_beaf183a-5a44-4155-be98-78a3c2410d79` | காலை 5:30 மணிக்கு கிளம்பினோம். | காலை ஐந்து மணி முப்பது நிமிடம் மணிக்கு கிளம்பினோ |
| `20261229_bb77453d-7740-400f-8fcd-ebce74418bdd` | காலை 5:30 மணிக்கு கிளம்பினோம். | காலை ஐந்து மணி முப்பது நிமிடம் மணிக்கு கிளம்பினோம் |
| `20261229_7646b947-dd33-47d1-bffe-d53f7888dd43` | காலை 5:30 மணிக்கு கிளம்பினோம். | காலை ஐந்து மணி முப்பது நிமிடம் மணிக்கு கிளம்பினோம் |
| `20261229_0abf5839-4ea7-4f92-a346-8ad7e19fbcdb` | आम्ही सकाळी 5:30 वाजता निघालो. | आम्ही सकाळी पाच वाजून तीस मिनिटे वाजता निघालो |
| `20261229_69c05b3f-ed1e-4309-be5d-0bced253e533` | आम्ही सकाळी 5:30 वाजता निघालो. | आम्ही सकाळी पाच वाजून तीस मिनिटे वाजता निघालो |
| `20261229_a8470f44-d3b1-435a-8607-861ccef72ce9` | आम्ही सकाळी 5:30 वाजता निघालो. | आम्ही सकाळी पाच वाजून तीस मिनिटे वाजता निघालो |
| `20261229_6df9196d-2ad4-42d9-8cdd-721b88fcb50c` | आम्ही सकाळी 5:30 वाजता निघालो. | आम्ही सकाळी पाच वाजून तीस मिनिटे वाजता निघालो |
| `20261229_9b3707c6-fdbf-4000-ab7e-8bba0488464d` | आम्ही सकाळी 5:30 वाजता निघालो. | आम्ही सकाळी पाच वाजून तीस मिनिटे वाजता निघालो |
| `20261229_97c0ce4f-33e5-41d1-b3a0-1c2fc505ec64` | અમે સવારે 5:30 વાગ્યે નીકળ્યા. | અમે સવારે પાંચ વાગે ત્રીસ મિનિટ વાગે નીકળ્યા |
| `20261229_6f61434d-bbdf-427a-9eef-1f5379ec9469` | અમે સવારે 5:30 વાગ્યે નીકળ્યા. | અમે સવારે પાંચ વાગ્યે ત્રીસ મિનિટ વાગ્યે નીકળ્યા |
| `20261229_2e324534-1d2f-4c9e-aed8-1c3247e3e9f7` | અમે સવારે 5:30 વાગ્યે નીકળ્યા. | અમે સવારે પાંચ વાગે ત્રીસ મિનિટ વાગે નીકળ્યા |
| `20261229_81b8aa0b-9212-4c63-b04e-b22c93f06cbd` | અમે સવારે 5:30 વાગ્યે નીકળ્યા. | અમે સવારે પાંચ વાગ્યે ત્રીસ મિનિટ વાગ્યે નીકળ્યા |
| `20261229_70b2ad11-55fb-4913-80e7-26b3d6d20c7a` | અમે સવારે 5:30 વાગ્યે નીકળ્યા. | અમે સવારે પાંચ વાગ્યે ત્રીસ મિનિટ વાગ્યે નીકળ્યા |
| `20261229_19f69180-a5a7-4924-86b3-11b351514303` | আমরা ভোর 5:30 টায় বেরিয়েছিলাম। | আমরা ভোর পাঁচটা ত্রিশ মিনিটটায় বেরিয়েছিলাম |
| `20261229_a63000d0-b547-49b3-a5fe-4fc3c3ed4349` | আমরা ভোর 5:30 টায় বেরিয়েছিলাম। | আমরা ভোর পাঁচটা ত্রিশ মিনিটটায় বেরিয়েছিলাম |
| `20261229_78c26071-9893-471c-8be2-135bb2713602` | আমরা ভোর 5:30 টায় বেরিয়েছিলাম। | আমরা ভোর পাঁচটা ত্রিশ মিনিট টায় বেরিয়েছিলাম। |
| `20261229_df87c17e-47d2-4714-b644-fb8c5fa0222b` | আমরা ভোর 5:30 টায় বেরিয়েছিলাম। | আমরা ভোর পাঁচটা ত্রিশ মিনিটটায় বেরিয়েছিলাম। |
| `20261229_79cc036e-6e72-4dfb-9ed6-708de7e83b43` | আমরা ভোর 5:30 টায় বেরিয়েছিলাম। | আমরা ভোর পাঁচটা ত্রিশ মিনিটটায় বেরিয়েছিলাম |

</details>

<a id="problem-7"></a>
## 7. Half is read as “one by two”

- **Sent:** `We bought 1/2 kg of sugar and 2 1/2 litres of milk.`
- **Heard:** We bought one by two kilogram of sugar and two one by two liters of milk.
- **In other words:** “One by two kilo of sugar”. People do say it for a fraction in class, but not for sugar
- **How often:** 20 of 20 readings
- **We suggest:** Read 1/2 before a unit as “half” in each language
- **Kissa sends:** `We bought half kg of sugar and 2 and a half litres of milk.`, heard as “We bought half kg of sugar and two and a half liters of milk.” (request `20261229_c5a7abcd-9ff3-49e8-8fda-ffedef8709d0`)

<details><summary>20 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_aac14702-5e3d-4587-bd5e-782cdbebda37` | We bought 1/2 kg of sugar and 2 1/2 litres of milk. | We bought one by two kilogram of sugar and two one by two liters of milk. |
| `20261229_a77fd7e8-48f5-4735-8d68-850d6f8942ca` | We bought 1/2 kg of sugar and 2 1/2 litres of milk. | We bought one by two kilogram of sugar and two one by two liters of milk. |
| `20261229_803166a8-bb1f-4f0f-afbc-f15cc3e4c15e` | We bought 1/2 kg of sugar and 2 1/2 litres of milk. | We bought one by two kilogram of sugar and two one by two liters of milk. |
| `20261229_3cadbb9e-f61d-4a1d-808b-c1e57cc5a004` | We bought 1/2 kg of sugar and 2 1/2 litres of milk. | We bought one by two kilogram of sugar and two one by two liters of milk. |
| `20261229_d0baa27c-bb95-4649-9047-fe81cf74323a` | We bought 1/2 kg of sugar and 2 1/2 litres of milk. | We bought one by two kilogram of sugar and two one by two liters of milk. |
| `20261229_b32246f4-db11-4e39-9184-392cc5b5fa3d` | The bus took 1 1/2 hours. | The bus took one one by two hours. |
| `20261229_8819d01a-7940-44ce-89d9-6cdaa5c386e7` | The bus took 1 1/2 hours. | The bus took one one by two hours. |
| `20261229_2f264643-d27e-414f-bc75-3f6fcf04bdd0` | The bus took 1 1/2 hours. | The bus took one one by two hours. |
| `20261229_23821fe3-aa40-4eeb-8c0e-10644d2ed06d` | 1/2 किलो चीनी लाओ। | एक बाय दो किलो चीनी लाओ। |
| `20261229_ba98311d-b9be-45a7-8e06-84a154ca334e` | 1/2 किलो चीनी लाओ। | एक बाय दो किलो चीनी लाओ। |
| `20261229_37bdc9b6-c97a-4cc0-9b99-9f1e6db25315` | 1/2 किलो चीनी लाओ। | एक बाय दो किलो चीनी लाओ। |
| `20261229_4b12cc63-e063-46b0-80f0-b9b054be6b14` | 1/2 किलो चीनी लाओ। | एक बाय दो किलो चीनी लाओ |
| `20261229_a083b262-aec9-473e-8ac3-b78cbf2f7bd4` | 1/2 किलो चीनी लाओ। | एक बाय दो किलो चीनी लाओ। |
| `20261229_701e74d1-dbc7-4487-857f-992538ca4d8e` | 1/2 కిలో చక్కెర తెచ్చాను. | ఒకటి బై రెండు కిలో చక్కెర తెచ్చాను |
| `20261229_8155cbc0-6cd5-48da-b696-5808313e353b` | 1/2 కిలో చక్కెర తెచ్చాను. | ఒకటి బై రెండు కిలో చక్కెర తెచ్చాను |
| `20261229_9f82cf56-010f-47f7-b590-eac4b99fb7f0` | 1/2 కిలో చక్కెర తెచ్చాను. | ఒకటి బై రెండు కిలో చక్కెర తెచ్చాను |
| `20261229_f347338f-e257-48fb-ba12-2b72db56a832` | 1/2 కిలో చక్కెర తెచ్చాను. | ఒకటి బై రెండు కిలో చక్కెర తెచ్చాను |
| `20261229_b428df87-6178-4ead-9a40-1972931c2b0b` | 1/2 కిలో చక్కెర తెచ్చాను. | ఒకటి బై రెండు కిలో చక్కెర తెచ్చాను |
| `20261229_a29bf164-03e3-4a81-859b-9433d9cb62a6` | 1/2 கிலோ சர்க்கரை வாங்கினேன். | ஒன்னு பை இரண்டு கிலோ சர்க்கரை வாங்கினேன் |
| `20261229_4f8b224d-26ff-4495-94f0-cb89d28d5e85` | 1/2 ಕಿಲೋ ಸಕ್ಕರೆ ತಂದೆ. | ಒಂದು ಬೈ ಎರಡು ಕಿಲೋ ಸಕ್ಕರೆ ತಂದೆ |

</details>

<a id="problem-8"></a>
## 8. The “/-” after a price is read as “by”

- **Sent:** `He earned Rs. 250/- a month.`
- **Heard:** He earned two hundred and fifty rupees by a month.
- **In other words:** “two hundred and fifty rupees by a month”
- **How often:** 20 of 20 readings
- **We suggest:** Leave “/-” silent after an amount
- **Kissa sends:** `He earned Rs. 250 a month.`, heard as “He earned two hundred and fifty rupees a month.” (request `20261229_f92913d0-f248-432d-8389-7fdbb4e7303f`)

<details><summary>20 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_872f410f-cc5f-41d4-bd16-c6467d261f78` | He earned Rs. 250/- a month. | He earned two hundred and fifty rupees by a month. |
| `20261229_4eaaa0f9-d24f-48af-aab2-27dfdd00f0bc` | He earned Rs. 250/- a month. | He earned two hundred and fifty rupees by a month. |
| `20261229_9a90b9ef-87c2-49b9-9252-9083c388ffe8` | He earned Rs. 250/- a month. | He earned two hundred and fifty rupees by a month |
| `20261229_14359e4e-606f-47a3-99f8-2b286a0db5b7` | He earned Rs. 250/- a month. | He earned two hundred and fifty rupees by a month. |
| `20261229_4dda4fb3-aa07-467b-a73c-b73877d6df09` | He earned Rs. 250/- a month. | He earned two hundred and fifty rupees by a month. |
| `20261229_29dc55d4-9ad8-4b2d-a71f-4149500e60ba` | उनकी तनख्वाह ₹250/- थी। | उनकी तनख्वाह दो सौ पचास रुपये बाय थी। |
| `20261229_1f7092b2-f479-4078-9ce3-ffd70ed56bf8` | उनकी तनख्वाह ₹250/- थी। | उनकी तनख्वाह दो सौ पचास रुपये बाय थी। |
| `20261229_4bcd19aa-0ec6-4c94-b904-622e78fe9ad4` | उनकी तनख्वाह ₹250/- थी। | उनकी तनख्वाह दो सौ पचास रुपये बाय थी। |
| `20261229_5126b9a1-16b3-43f9-adc7-dd4c7137e254` | उनकी तनख्वाह ₹250/- थी। | उनकी तनख्वाह दो सौ पचास रुपये बाय थी। |
| `20261229_35d39b55-303b-4cf2-bb83-019ac731599e` | उनकी तनख्वाह ₹250/- थी। | उनकी तनख्वाह दो सौ पचास रुपये बाई थी। |
| `20261229_1fd92446-9487-462e-b503-e664f240febd` | ఆయన జీతం ₹250/- మాత్రమే. | ఆయన జీతం రెండు వందల యాభై రూపీస్ బై మాత్రమే |
| `20261229_b37f3c37-f57c-49c7-8251-7cc5b9fc4c6a` | ఆయన జీతం ₹250/- మాత్రమే. | ఆయన జీతం రెండు వందల యాభై రూపీస్ బాయ్ మాత్రమే |
| `20261229_76aada65-af41-4a1d-8c04-aa36eff0fe95` | ఆయన జీతం ₹250/- మాత్రమే. | ఆయన జీతం రెండు వందల యాభై రూపీస్ బై మాత్రమే |
| `20261229_189649e9-64dd-48ae-bff1-5935e4bd81e3` | ఆయన జీతం ₹250/- మాత్రమే. | ఆయన జీతం రెండు వందల యాభై రూపీస్ బయే మాత్రమే |
| `20261229_7aa4d49d-cdb2-44a3-9e4d-7f2151f9a62d` | ఆయన జీతం ₹250/- మాత్రమే. | ఆయన జీతం రెండు వందల యాభై రూపీస్ బై మాత్రమే |
| `20261229_fdc77c9a-ef99-4ecd-ac02-baa6cf43d217` | அவர் சம்பளம் ₹250/- மட்டுமே. | அவர் சம்பளம் இருநூற்று ஐம்பது ருபீஸ் பாய் மட்டுமே |
| `20261229_843ac20a-89fd-43c7-92c9-d3361be052a4` | அவர் சம்பளம் ₹250/- மட்டுமே. | அவர் சம்பளம் அறுநூற்று ஐம்பது ருப்பீஸ் பை மட்டுமே |
| `20261229_4b0f042e-4ca1-4aae-b1ee-030601d8a482` | அவர் சம்பளம் ₹250/- மட்டுமே. | அவர் சம்பளம் இரநூற்றி ஐம்பது ருபீஸ் பாய் மட்டுமே |
| `20261229_552bb6e7-875c-4794-a2c5-0c71929b9131` | அவர் சம்பளம் ₹250/- மட்டுமே. | அவர் சம்பளம் இரநூத்து ஐம்பது ருபீஸ் பை மட்டுமே |
| `20261229_8303a9b6-421c-42c0-a0a1-9ca9bb7d85e6` | அவர் சம்பளம் ₹250/- மட்டுமே. | அவர் சம்பளம் இருநூற்று ஐம்பது ருபீஸ் பை மட்டுமே |

</details>

<a id="problem-9"></a>
## 9. ₹ is read in English in Telugu and Tamil

- **Sent:** `ఆయన జీతం ₹250/- మాత్రమే.`
- **Heard:** ఆయన జీతం రెండు వందల యాభై రూపీస్ బై మాత్రమే
- **In other words:** “rupees” in the middle of a Telugu or Tamil sentence, not రూపాయలు or ரூபாய்
- **How often:** 14 of 14 readings
- **We suggest:** Use the word of the language, as Hindi does
- **Kissa sends:** `ఆయన జీతం 250 రూపాయలు మాత్రమే.`, heard as “ఆయన జీతం రెండు వందల యాభై రూపాయలు మాత్రమే” (request `20261229_c64f106f-c1e3-40aa-b25f-bfaf85dfb774`)

<details><summary>14 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_1fd92446-9487-462e-b503-e664f240febd` | ఆయన జీతం ₹250/- మాత్రమే. | ఆయన జీతం రెండు వందల యాభై రూపీస్ బై మాత్రమే |
| `20261229_b37f3c37-f57c-49c7-8251-7cc5b9fc4c6a` | ఆయన జీతం ₹250/- మాత్రమే. | ఆయన జీతం రెండు వందల యాభై రూపీస్ బాయ్ మాత్రమే |
| `20261229_76aada65-af41-4a1d-8c04-aa36eff0fe95` | ఆయన జీతం ₹250/- మాత్రమే. | ఆయన జీతం రెండు వందల యాభై రూపీస్ బై మాత్రమే |
| `20261229_189649e9-64dd-48ae-bff1-5935e4bd81e3` | ఆయన జీతం ₹250/- మాత్రమే. | ఆయన జీతం రెండు వందల యాభై రూపీస్ బయే మాత్రమే |
| `20261229_7aa4d49d-cdb2-44a3-9e4d-7f2151f9a62d` | ఆయన జీతం ₹250/- మాత్రమే. | ఆయన జీతం రెండు వందల యాభై రూపీస్ బై మాత్రమే |
| `20261229_37031622-aefd-4ea8-aa31-01db47dc70c7` | ఆయన జీతం ₹250 మాత్రమే. | ఆయన జీతం రెండు వందల యాభై రూపీస్ మాత్రమే |
| `20261229_cd094428-809c-4b48-b5b0-e624b3ec2ae3` | ఆయన జీతం ₹250 మాత్రమే. | ఆయన జీతం రెండు వందల యాభై రూపీస్ మాత్రమే |
| `20261229_f680da91-a16c-4555-8df6-1343eab63276` | టీ ₹2 ఉండేది. | టీ రెండు రూపీస్ ఉండేది |
| `20261229_03167315-1b9b-42ec-8333-bc6b6e8c3cfe` | టీ ₹2 ఉండేది. | టీ రెండు రూపీస్ ఉండేది |
| `20261229_fdc77c9a-ef99-4ecd-ac02-baa6cf43d217` | அவர் சம்பளம் ₹250/- மட்டுமே. | அவர் சம்பளம் இருநூற்று ஐம்பது ருபீஸ் பாய் மட்டுமே |
| `20261229_843ac20a-89fd-43c7-92c9-d3361be052a4` | அவர் சம்பளம் ₹250/- மட்டுமே. | அவர் சம்பளம் அறுநூற்று ஐம்பது ருப்பீஸ் பை மட்டுமே |
| `20261229_4b0f042e-4ca1-4aae-b1ee-030601d8a482` | அவர் சம்பளம் ₹250/- மட்டுமே. | அவர் சம்பளம் இரநூற்றி ஐம்பது ருபீஸ் பாய் மட்டுமே |
| `20261229_552bb6e7-875c-4794-a2c5-0c71929b9131` | அவர் சம்பளம் ₹250/- மட்டுமே. | அவர் சம்பளம் இரநூத்து ஐம்பது ருபீஸ் பை மட்டுமே |
| `20261229_8303a9b6-421c-42c0-a0a1-9ca9bb7d85e6` | அவர் சம்பளம் ₹250/- மட்டுமே. | அவர் சம்பளம் இருநூற்று ஐம்பது ருபீஸ் பை மட்டுமே |

</details>

<a id="problem-10"></a>
## 10. The short form of rupees is not read as rupees

- **Sent:** `चाय रु. 2 की मिलती थी।`
- **Heard:** चायरू दो की मिलती थी।
- **In other words:** Only the letters are said, and they can stick to the word before: “tea” and “రూ.” were heard as one word
- **How often:** 7 of 7 readings
- **We suggest:** Expand रु., రూ. and ரூ. before a number
- **Kissa sends:** `चाय ₹2 की मिलती थी।`, heard as “चाय दो रुपये की मिलती थी।” (request `20261229_f50b2612-c257-447f-8fbc-18e78543742c`)

<details><summary>7 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_646c5c1f-f503-46b7-9dad-ced1057159ff` | चाय रु. 2 की मिलती थी। | चायरू दो की मिलती थी। |
| `20261229_69b5868a-2614-492f-8c96-7b2d5ec21e9d` | चाय रु. 2 की मिलती थी। | चाय रू दो की मिलती थी। |
| `20261229_90bd6efe-705f-4d50-9943-9b49a4493370` | चाय रु. 2 की मिलती थी। | चाय रू दो की मिलती थी। |
| `20261229_455d6c49-8445-4f86-a183-a1dfa2eccece` | టీ రూ. 2 ఉండేది. | టీరు, రెండు ఉండేది. |
| `20261229_62948604-a69d-4329-b6ea-35b893371f70` | టీ రూ. 2 ఉండేది. | టీరు రెండు ఉండేది |
| `20261229_015a231b-7093-433b-aa50-096f6c0511e6` | టీ రూ. 2 ఉండేది. | తీరు రెండు ఉండేది |
| `20261229_c42f41c5-3803-4f76-b836-6bbaa78b95d0` | தேநீர் ரூ. 2 தான். | தெனீர் ரூ இரண்ட்டான் |

</details>

<a id="problem-11"></a>
## 11. “Dr.” is not expanded in Telugu and Kannada

- **Sent:** `డా. రావు గారు మా పక్కింట్లో ఉండేవారు.`
- **Heard:** దా రావు గారు మా పక్కింట్లో ఉండేవారు.
- **In other words:** “Da Rao”. Hindi, Malayalam and English say “Doctor”
- **How often:** 8 of 8 readings
- **We suggest:** Expand డా. and ಡಾ.
- **Kissa sends:** `డాక్టర్ రావు గారు మా పక్కింట్లో ఉండేవారు.`, heard as “డాక్టర్ రావు గారు మా పక్కింట్లో ఉండేవారు” (request `20261229_6d576149-722d-499c-8593-52489250e28d`)

<details><summary>8 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_5f35e0a6-672a-4344-9292-f0e878dc2ec2` | డా. రావు గారు మా పక్కింట్లో ఉండేవారు. | దా రావు గారు మా పక్కింట్లో ఉండేవారు. |
| `20261229_f261c756-21f6-4f91-8b70-f616999ba37a` | డా. రావు గారు మా పక్కింట్లో ఉండేవారు. | దా రావు గారు మా పక్కింట్లో ఉండేవారు |
| `20261229_0f4e03e9-ff3e-459d-b535-d29aafb21815` | డా. రావు గారు మా పక్కింట్లో ఉండేవారు. | దా రావు గారు మా పక్కింట్లో ఉండేవారు |
| `20261229_4313ae2a-26d9-4627-bc60-c2d6565a03dd` | డా. రావు గారు మా పక్కింట్లో ఉండేవారు. | డా రావు గారు మా పక్కింట్లో ఉండేవారు |
| `20261229_8cefb71f-e8f2-42c8-8dfe-26618d595996` | డా. రావు గారు మా పక్కింట్లో ఉండేవారు. | దాకరావు గారు మా పక్కింట్లో ఉండేవారు. |
| `20261229_064be6d1-117c-4594-aa3f-622b8c0b4b8a` | ಡಾ. ರಾವ್ ನಮ್ಮ ಪಕ್ಕದ ಮನೆಯಲ್ಲಿದ್ದರು. | ದ ರಾವ್ ನಮ್ಮ ಪಕ್ಕದ ಮನೆಯಲ್ಲಿದ್ದರು |
| `20261229_8fb215be-09c0-4646-9327-0d34b4a3c422` | ಡಾ. ರಾವ್ ನಮ್ಮ ಪಕ್ಕದ ಮನೆಯಲ್ಲಿದ್ದರು. | ಡಾಟ್ ರಾವ್ ನಮ್ಮ ಪಕ್ಕದ ಮನೆಯಲ್ಲಿದ್ರು |
| `20261229_6d2bbca5-7f1e-4b6f-92c1-b012f8de4024` | ಡಾ. ರಾವ್ ನಮ್ಮ ಪಕ್ಕದ ಮನೆಯಲ್ಲಿದ್ದರು. | ಡಾ ರಾವ್ ನಮ್ಮ ಪಕ್ಕದ ಮನೆಯಲ್ಲಿದ್ದರು |

</details>

<a id="problem-12"></a>
## 12. Kilometres are garbled in Telugu

- **Sent:** `మేము రోజూ 3 కి.మీ. నడిచేవాళ్ళం.`
- **Heard:** మేము రోజు మూడుకి మీ నడిచేవాళ్ళం
- **In other words:** “three to me”: the short form కి.మీ. joins the number before it
- **How often:** 5 of 5 readings
- **We suggest:** Expand కి.మీ.
- **Kissa sends:** `మేము రోజూ 3 కిలోమీటర్లు నడిచేవాళ్ళం.`, heard as “మేము రోజూ మూడు కిలోమీటర్లు నడిచేవాళ్ళం” (request `20261229_d1dee107-835b-4f6b-b0c9-5431c6ea1888`)

<details><summary>5 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_098c0be1-6de5-4a2e-bfe2-9cd14e1ad4fe` | మేము రోజూ 3 కి.మీ. నడిచేవాళ్ళం. | మేము రోజు మూడుకి మీ నడిచేవాళ్ళం |
| `20261229_80a89c32-edc1-4548-97fe-91f0a8723f5e` | మేము రోజూ 3 కి.మీ. నడిచేవాళ్ళం. | మేము రోజు మూడుకి మీ నడిచేవాళ్ళం |
| `20261229_d3b1681b-0baa-4589-b644-83ec0cbc6de3` | మేము రోజూ 3 కి.మీ. నడిచేవాళ్ళం. | మేము రోజూ మూడు కీ కీమీ నడిచేవాళ్ళం |
| `20261229_d124b724-419c-4350-887b-4f5191c6126d` | మేము రోజూ 3 కి.మీ. నడిచేవాళ్ళం. | మేము రోజూ మూడుకి మీ నడిచేవాళ్ళం |
| `20261229_bc5cca25-095d-441d-8ed3-d1c983281fcf` | మేము రోజూ 3 కి.మీ. నడిచేవాళ్ళం. | మేము రోజూ మూడుకి కిలోమీ నడిచేవాళ్ళం |

</details>

<a id="problem-13"></a>
## 13. A Telugu school year is read digit by digit

- **Sent:** `నేను 1965-66లో చదివాను.`
- **Heard:** నేను ఒకటి తొమ్మిది ఆరు ఐదు అరవై ఆరులో చదివాను
- **In other words:** “one nine six five sixty-six”
- **How often:** 3 of 3 readings
- **We suggest:** Read 1965-66 as two years, as in English and Hindi

<details><summary>3 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_fb847a4a-a6b9-4edb-aadf-f4f622ef6de9` | నేను 1965-66లో చదివాను. | నేను ఒకటి తొమ్మిది ఆరు ఐదు అరవై ఆరులో చదివాను |
| `20261229_1e9e44cc-e616-467e-9110-ccdd0d9fd440` | నేను 1965-66లో చదివాను. | నేను ఒకటి తొమ్మిది ఆరు ఐదు అరవై ఆరులో చదివాను |
| `20261229_30881a43-0b23-4a08-af9d-4778e7662f37` | నేను 1965-66లో చదివాను. | నేను ఒకటి తొమ్మిది ఆరు ఐదు అరవై ఆరులో చదివాను |

</details>

<a id="problem-14"></a>
## 14. Opening hours are read with a minus

- **Sent:** `The shop was open 9 a.m.-5 p.m.`
- **Heard:** The shop was open nine a m minus five p m.
- **In other words:** “nine a m minus five p m”
- **How often:** 3 of 3 readings
- **We suggest:** Read the dash between two times as “to”
- **Kissa sends:** `The shop was open 9 a.m. to 5 p.m.`, heard as “The shop was open nine a m to five p m.” (request `20261229_d7d8a270-15b5-4bbb-8e06-491bf69a9dfb`)

<details><summary>3 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_fbaf21fd-33fd-4e5f-be1d-8c92597da23a` | The shop was open 9 a.m.-5 p.m. | The shop was open nine a m minus five p m. |
| `20261229_69f3e7f8-719a-42ee-a395-e51f6b1e658c` | The shop was open 9 a.m.-5 p.m. | The shop was open nine a m minus five p m |
| `20261229_3bfd71ed-7369-4892-b724-18d6eb14e55a` | The shop was open 9 a.m.-5 p.m. | The shop was open nine a m minus five p m |

</details>

<a id="problem-15"></a>
## 15. The size of a room is read digit by digit

- **Sent:** `Six of us slept in a 10x12 room.`
- **Heard:** Six of us slept in a one zero x one two room.
- **In other words:** “one zero x one two room”
- **How often:** 3 of 3 readings
- **We suggest:** Read 10x12 as “ten by twelve”
- **Kissa sends:** `Six of us slept in a 10 by 12 room.`, heard as “Six of us slept in a ten by twelve room.” (request `20261229_0075a27b-d3ae-4a66-a1f4-83fef06e1144`)

<details><summary>3 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_25b33474-84a6-4d72-93d5-148ce3be32bb` | Six of us slept in a 10x12 room. | Six of us slept in a one zero x one two room. |
| `20261229_aa83c8d7-accf-4d02-8a4a-eb5791894e23` | Six of us slept in a 10x12 room. | Six of us slept in a one zero x one two room. |
| `20261229_d8f02b4b-c7a8-4eaa-84de-435dfd5b952b` | Six of us slept in a 10x12 room. | Six of us slept in a one zero x one two room. |

</details>

<a id="problem-16"></a>
## 16. “St.” in an address does not become “Street”

- **Sent:** `Dr. Rao lived at No. 12, 3rd Cross St., Vizag.`
- **Heard:** Doctor Rao lived at No twelve third cross Saint Vizag.
- **In other words:** Heard as “Saint”, “stent” or “stend”
- **How often:** 4 of 5 readings
- **We suggest:** Read “St.” after a name as “Street”
- **Kissa sends:** `Dr. Rao lived at No. 12, 3rd Cross Street, Vizag.`, heard as “Doctor Rao lived at number twelve third cross street vizag” (request `20261229_f6b2e2cf-c8be-413b-9880-83ff66a41119`)

<details><summary>4 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_0f2d3657-516c-4ac6-8258-473e4e91888c` | Dr. Rao lived at No. 12, 3rd Cross St., Vizag. | Doctor Rao lived at No twelve third cross Saint Vizag. |
| `20261229_9f105e5e-f6b0-410f-912a-be2592c1f4de` | Dr. Rao lived at No. 12, 3rd Cross St., Vizag. | Doctor Rao lived at No twelve third cross Saint Vizag. |
| `20261229_1377837c-032e-4afa-8f4d-ee6f76cc2c05` | Dr. Rao lived at No. 12, 3rd Cross St., Vizag. | Doctor Rao lived at number twelve third cross Stend Vizag. |
| `20261229_86d59194-e627-4260-818d-34c1cc71075a` | Dr. Rao lived at No. 12, 3rd Cross St., Vizag. | Doctor Rao lived at number twelve third cross stent vizag |

</details>

<a id="problem-17"></a>
## 17. “w/o” is not read as words

- **Sent:** `Grandfather and I walked 3 km w/o shoes.`
- **Heard:** Grandfather and I walked three kilometer vabai o shoes
- **In other words:** Heard as “vabai o”, “why oh” and “w by o”
- **How often:** 5 of 5 readings
- **We suggest:** Read it as “without”, or as “wife of” before a name
- **Kissa sends:** `Grandfather and I walked 3 km without shoes.`, heard as “Grandfather and I walked three kilometer without shoes.” (request `20261229_cba7ee11-0543-4429-93d3-933b2c28cadf`)

<details><summary>5 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_24f454f3-8cbf-484f-a835-26e999625895` | Grandfather and I walked 3 km w/o shoes. | Grandfather and I walked three kilometer vabai o shoes |
| `20261229_ccceb808-5986-4d6c-8880-15f074005dbd` | Grandfather and I walked 3 km w/o shoes. | Grandfather and I walked three kilometer why oh shoes |
| `20261229_bcc1cae8-69db-47c2-9ba0-6652c326adff` | Grandfather and I walked 3 km w/o shoes. | Grandfather and I walked three kilometer by o shoes |
| `20261229_705bd018-5369-49b7-aa76-fe9af7e48e77` | Grandfather and I walked 3 km w/o shoes. | Grandfather and i walked three kilometer w by o shoes |
| `20261229_8bb18687-deb4-4439-863f-bd2671b0c62e` | Grandfather and I walked 3 km w/o shoes. | Grandfather and I walked three kilometer va by o shoes |

</details>

<a id="problem-18"></a>
## 18. “c/o” and “s/o” are read as “c by o” and “s by o”

- **Sent:** `We wrote letters c/o Post Master, Ongole.`
- **Heard:** We wrote letters c by o postmaster ongole
- **In other words:** Both are common in Indian addresses and forms
- **How often:** 8 of 8 readings
- **We suggest:** Read them as “care of” and “son of”
- **Kissa sends:** `We wrote letters care of Post Master, Ongole.`, heard as “We wrote letters care of Postmaster Ongol” (request `20261229_2d4c5daa-844c-40a4-b6f7-8c7e429cd7ae`)

<details><summary>8 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_5c77aeb7-0a04-49fe-812e-ab74a298365d` | We wrote letters c/o Post Master, Ongole. | We wrote letters c by o postmaster ongole |
| `20261229_62a42406-c7ce-46df-984a-1ce8d7bcdea7` | We wrote letters c/o Post Master, Ongole. | We wrote letters c by o postmaster on gol |
| `20261229_3e8df87b-7e0c-4003-80ea-da11c5de362a` | We wrote letters c/o Post Master, Ongole. | We wrote letters c by o post master ongol |
| `20261229_714c049b-ad1c-4dcf-aad8-fa89fd9b9b0b` | We wrote letters c/o Post Master, Ongole. | We wrote letters c by o Postmaster Ongole |
| `20261229_ad1f5f34-c637-47ed-8bc3-9510c3f60935` | We wrote letters c/o Post Master, Ongole. | We wrote letters c by o postmaster ongole |
| `20261229_ca995a8a-45e2-4194-9030-4a25004f1ac5` | The letter said Ramu, s/o Venkat. | The letter said Ramu S by O Venkat. |
| `20261229_2a1bb74b-2eb8-42d8-9d31-4c5f27d6d4a4` | The letter said Ramu, s/o Venkat. | The letter said Ramu S by O Venkat |
| `20261229_313fb9ae-ec68-4ebe-a26c-cbe6546acef4` | The letter said Ramu, s/o Venkat. | The letter said Ramu S by O Venkat |

</details>

<a id="problem-19"></a>
## 19. “Lt. Col.” is spelled out

- **Sent:** `My uncle was Lt. Col. Reddy.`
- **Heard:** My uncle was L T Cole Reddy
- **In other words:** “L T Cole Reddy”
- **How often:** 3 of 3 readings
- **We suggest:** Read it as “Lieutenant Colonel”
- **Kissa sends:** `My uncle was Lieutenant Colonel Reddy.`, heard as “My uncle was Lieutenant Colonel Reddy.” (request `20261229_d61e6eea-0598-4810-948b-102608713ad3`)

<details><summary>3 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_c563a6bd-ef8f-4d67-8a4a-a9410222f192` | My uncle was Lt. Col. Reddy. | My uncle was L T Cole Reddy |
| `20261229_d72e8cb9-937c-44b2-a773-c167d6128cb9` | My uncle was Lt. Col. Reddy. | My uncle was L T Kol Reddy. |
| `20261229_15f64534-158e-46b6-b128-15fa47a9e208` | My uncle was Lt. Col. Reddy. | My uncle was L D Kolreddy. |

</details>

<a id="problem-20"></a>
## 20. Tamil and Malayalam years are said the English way

- **Sent:** `நான் ௧௯௬௫ இல் பிறந்தேன்.`
- **Heard:** நான் பத்தொன்பது நூறு அறுபத்து ஐந்து இல் பிறந்தேன்
- **In other words:** “nineteen hundred sixty-five”. We expected “one thousand nine hundred”. A native speaker should confirm this one
- **How often:** 6 of 6 readings
- **We suggest:** Use the usual form of the year

<details><summary>6 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_dc68aac2-4098-4f4c-bae8-f9086cebca39` | நான் ௧௯௬௫ இல் பிறந்தேன். | நான் பத்தொன்பது நூறு அறுபத்து ஐந்து இல் பிறந்தேன் |
| `20261229_2161d4ee-8969-463b-b92c-378c648114fc` | அப்பா 15/08/1947 அன்று பிறந்தார். | அப்பா ஆகஸ்ட் பதினைந்து பத்தொன்பது நூறு நாற்பத்தி ஏழு அன்று பிறந்தார் |
| `20261229_6a7857da-4c12-47bf-a0df-195db60f3ef5` | நான் 1965 இல் பிறந்தேன். | நான் பத்தொன்பது நூறு அறுபத்து ஐந்து இல் பிறந்தேன் |
| `20261229_12e475d5-0e36-4db7-8fc6-a814b24f64d5` | நான் 1965 இல் பிறந்தேன். | நான் பத்தொன்பது நூறு அறுபத்து ஐந்தில் பிறந்தேன் |
| `20261229_e650830f-dd93-4512-b895-98cdd3f3a3c0` | ഞാൻ ൧൯൬൫ ൽ ജനിച്ചു. | ഞാൻ പത്തൊമ്പത് നൂറ് അറുപത്തി അഞ്ചിൽ ജനിച്ചു |
| `20261229_d43d8ea6-bc2b-45ba-92b7-703b50192b9f` | അച്ഛൻ 15/08/1947 ന് ജനിച്ചു. | അച്ഛൻ ഓഗസ്റ്റ് പതിനഞ്ച് പത്തൊൻപത് നൂറ് നാല്പത്തിയേഴിന് ജനിച്ചു |

</details>

<a id="problem-33"></a>
## 33. “2h 45m” is not read as hours and minutes

- **Sent:** `The bus took 2h 45m to reach our village.`
- **Heard:** The bus took two h forty five meter to reach our village.
- **In other words:** “Two h forty five meter”, so minutes become metres
- **How often:** 2 of 2 readings
- **We suggest:** Read h and m after numbers as “hours” and “minutes”
- **Kissa sends:** `The bus took 2 hours 45 minutes to reach our village.`, heard as “The bus took two hours forty five minutes to reach our village.” (request `20261229_320f6f81-a16e-41f8-98e0-29ac31616d12`)

<details><summary>2 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_2cdd57fd-e3ef-4832-b06e-3edfb59b72a3` | The bus took 2h 45m to reach our village. | The bus took two h forty five meter to reach our village. |
| `20261229_da6ad740-da6e-4612-b088-ca0b3fb0922b` | The bus took 2h 45m to reach our village. | The bus took two h forty five meter to reach our village. |

</details>

<a id="problem-34"></a>
## 34. A number plate is read as kilometres

- **Sent:** `Our first scooter was MH 03 KM 4118.`
- **Heard:** Our first scooter was M H three kilometer four one one eight
- **In other words:** “MH 03 KM 4118” becomes “three kilometer”
- **How often:** 2 of 2 readings
- **We suggest:** Leave units alone after a state code
- **Kissa sends:** `Our first scooter was MH-03-KM-4118.`, heard as “Our first scooter was M H zero three K M four one one eight” (request `20261229_d5fe9100-b4fd-4217-9f0b-80b4b1f95551`)

<details><summary>2 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_18803201-a6b8-46db-ae1c-418ddaff084a` | Our first scooter was MH 03 KM 4118. | Our first scooter was M H three kilometer four one one eight |
| `20261229_45be4fe4-8cc2-4e9f-84ac-b909ae4ab145` | Our first scooter was MH 03 KM 4118. | Our first scooter was M H three kilometer four one one eight |

</details>

<a id="problem-35"></a>
## 35. 44 in Hindi is said with the wrong word

- **Sent:** `दादाजी तब 44 साल के थे।`
- **Heard:** दादाजी तब चौंतालीस साल के थे।
- **In other words:** Heard as चौंतालीस. The word is चौवालीस
- **How often:** 2 of 2 readings
- **We suggest:** Correct 44 in the Hindi number list
- **Kissa sends:** `दादाजी तब चौवालीस साल के थे।`, heard as “दादाजी तब चौवालीस साल के थे।” (request `20261229_0b8d57c2-84c7-4854-bd9b-1a2d27f5cdb2`)

<details><summary>2 request IDs</summary>

| Request ID | Sent | Heard |
|---|---|---|
| `20261229_309c156d-7d0d-4dfe-a72a-edcef10fd72c` | दादाजी तब 44 साल के थे। | दादाजी तब चौंतालीस साल के थे। |
| `20261229_877a4a08-1fec-4aee-a96c-1e7f97592225` | दादाजी तब 44 साल के थे। | दादाजी तब चौंतालीस साल के थे। |

</details>

<a id="problem-21"></a>
## 21. A long whisper turns back into a normal voice

- **How often:** 31 of 33 tests, 3 voices, 11 languages. The full test is in [the acting report](voice-report.md)
- **In Kissa:** Records it in short pieces

| Request ID to look up | Sent | Seconds |
|---|---|---|
| `20261229_85774d9c-103f-4369-9b70-68242538f067` | &lt;whisper>आओ और मेरे साथ यहाँ बैठो। जब मैं छोटी थी, तो यह घर लोगों से भरा हुआ था। शाम को हम दीये जलाते थे, और सब लोग एक साथ बैठकर खाना खाते थे। मुझे अभी भी उस खाने की गंध याद है। | 13.82 |
| `20261229_8de153c6-1773-40ac-b5a1-4b755072e3c9` | &lt;whisper>రా ఇక్కడ నాతో కూర్చో. నేను చిన్నగా ఉన్నప్పుడు, ఈ ఇల్లు చాలా మందితో నిండి ఉండేది. సాయంత్రం మేము దీపాలు వెలిగించేవాళ్ళం, అందరూ కలిసి భోజనం చేసేవాళ్ళం. ఆ ఆహారం వాసన నాకు ఇంకా గుర్తుంది. | 17.02 |

<a id="problem-22"></a>
## 22. Sad sounds close to a plain reading in some voices

- **How often:** Read 20 times by each of 3 voices, it showed in 13, 0 and 0. The full test is in [the acting report](voice-report.md)
- **In Kissa:** Adds tears where the memory has them

| Request ID to look up | Sent | Seconds |
|---|---|---|
| `20261229_8862f179-086f-402a-81f0-9762d1799612` | सब लोग घर आ गए हैं, और खाना तैयार है। | 2.93 |
| `20261229_383928b5-7efe-492c-83b3-349db447f20a` | &lt;sad>सब लोग घर आ गए हैं, और खाना तैयार है। | 3.74 |

<a id="problem-23"></a>
## 23. Crying can run on for seconds after the words

- **How often:** 3 of 22 readings, then 1 of 4 here. The full test is in [the acting report](voice-report.md)
- **In Kissa:** Records twice and keeps the shorter one

| Request ID to look up | Sent | Seconds |
|---|---|---|
| `20261229_f3db4c0b-729a-433e-a7b7-dfdf061dda83` | &lt;sad>అందరూ ఇంటికి వచ్చేశారు, భోజనం సిద్ధంగా ఉంది. [CRY] | 5.98 |
| `20261229_91876ed7-9d7f-4bde-bdf8-9826d2c91b61` | &lt;sad>అందరూ ఇంటికి వచ్చేశారు, భోజనం సిద్ధంగా ఉంది. [CRY] | 6.77 |
| `20261229_5ead6e2e-6a2e-408b-9fa3-bf6ea14c3738` | &lt;sad>అందరూ ఇంటికి వచ్చేశారు, భోజనం సిద్ధంగా ఉంది. [CRY] | 5.33 |
| `20261229_997855bf-db31-4337-bc28-06004b2de06c` | &lt;sad>అందరూ ఇంటికి వచ్చేశారు, భోజనం సిద్ధంగా ఉంది. [CRY] | 9.98 |

<a id="problem-24"></a>
## 24. The same request comes back clearly higher or lower

- **How often:** 7 of 19 back-to-back readings by one voice. The full test is in [the acting report](voice-report.md)
- **In Kissa:** Nothing yet

| Request ID to look up | Sent | Seconds |
|---|---|---|
| `20261229_521afe48-1979-4978-9ccb-52cd189a7b1c` | सब लोग घर आ गए हैं, और खाना तैयार है। | 2.54 |
| `20261229_3d96581e-40c2-4a12-8286-e640d8246b7e` | सब लोग घर आ गए हैं, और खाना तैयार है। | 2.69 |
| `20261229_1df2bede-d193-4f53-946e-348f2cd467fe` | सब लोग घर आ गए हैं, और खाना तैयार है। | 3.02 |

## Run it yourself

[`scripts/bug-lines.mjs`](../scripts/bug-lines.mjs) has the lines of the last two runs,[`scripts/bug-hunt.mjs`](../scripts/bug-hunt.mjs) sends them, and [`scripts/bug-report.mjs`](../scripts/bug-report.mjs) counts and writes this page. No number here was typed by hand, except in the acting table.

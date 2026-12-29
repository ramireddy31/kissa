# Test report for Sarvam's voice team

**In short:** the latest TTS model acts whispers, shouts and anger well in all 11 languages. Three things get in the way of telling a story with it, and a transcript cannot show any of them, because almost every word is right. Each one below has the exact text to send, how often it happened, and what we suggest.

**Hear problem 1 in under a minute:** [the whisper in one piece](https://kissa-family.vercel.app/lab-clips/te-IN-long-whisper.mp3), then [the same words, sentence by sentence](https://kissa-family.vercel.app/lab-clips/te-IN-long-fixed.mp3).

| First | Problem | How often | What we suggest | What Kissa does today |
|---|---|---|---|---|
| **1** | A long whisper turns back into a normal voice | 11 of 11 languages | Carry the feeling to the end of a request, or start it again at each sentence | Records each sentence on its own |
| **2** | Sad sounds close to a plain reading | 11 of 11 languages. In our listening test it was heard in 5 of 20 | Bring some of what `[CRY]` does to the words into `<sad>`, or add a strength setting | Adds tears where the memory has them |
| **3** | Crying runs on for seconds after the words | 3 of 22 readings (95% range: 5 to 33%) | A limit on how long a sound may last | Records twice, keeps the shorter one, and tries twice more if both ran on |

Made by [Kissa](https://kissa-family.vercel.app), a family story app, with its [Voice Lab](https://kissa-family.vercel.app/lab), December 2026.

**The same settings everywhere:** voice `simran_hi_conversation`, `pace` 1, `output_audio_codec` mp3, `speech_sample_rate` 24000, and nothing else set. Feelings are asked for with a tag at the start of the text, sounds with a tag in capital letters.

## 1. A long whisper wears off

**Send** (Telugu, `te-IN`):

```
<whisper>రా ఇక్కడ నాతో కూర్చో. నేను చిన్నగా ఉన్నప్పుడు, ఈ ఇల్లు చాలా మందితో నిండి ఉండేది. సాయంత్రం మేము దీపాలు వెలిగించేవాళ్ళం, అందరూ కలిసి భోజనం చేసేవాళ్ళం. ఆ ఆహారం వాసన నాకు ఇంకా గుర్తుంది.
```

**Expected:** a whisper to the end. **What happens:** it starts closer to a whisper, and by the second half the normal voice is back.

A whisper has no sounding voice, so we measured how much of the second half has one. Lower is better.

| Language | Plain reading | Whisper, in one piece | Whisper, sentence by sentence |
|---|---|---|---|
| Telugu | 80% | 82% | 26% |
| Hindi | 57% | 63% | 31% |
| Tamil | 79% | 78% | 61% |
| Kannada | 72% | 79% | 59% |
| Malayalam | 75% | 82% | 37% |
| Marathi | 79% | 67% | 37% |
| Bengali | 73% | 72% | 37% |
| Gujarati | 71% | 79% | 31% |
| Punjabi | 78% | 75% | 33% |
| Odia | 76% | 68% | 26% |
| English | 76% | 67% | 57% |

Repeating the tag before every sentence of one request did not help. Sending each sentence as its own request did, in all 11 languages: on average the second half went from 74% to 40%, where a plain reading has 74%. That suggests the feeling fades as the audio gets longer, though we cannot see inside the model. Code: [`lib/perform.js`](../lib/perform.js).

**Hear it:** [Telugu, in one piece](https://kissa-family.vercel.app/lab-clips/te-IN-long-whisper.mp3) and [Telugu, sentence by sentence](https://kissa-family.vercel.app/lab-clips/te-IN-long-fixed.mp3).

## 2. Sad, fear and confused are hard to tell from plain

**Send** `<sad>`, `<fear>` or `<confused>` before the same Telugu line, and compare with the line without a tag.

The number is how far a feeling moved the voice from a plain reading, in pitch, melody, loudness, speed and breath. **1 is what you get by chance**, when the same line is simply read again.

| Language | Sad | Fear | Confused | Angry | Whisper | Shout |
|---|---|---|---|---|---|---|
| Telugu | 1.3 | 1.1 | 1.0 | 2.6 | 5.7 | 3.2 |
| Hindi | 0.6 | 1.2 | 0.7 | 1.8 | 2.5 | 2.5 |
| Tamil | 1.1 | 1.2 | 1.1 | 2.1 | 3.5 | 2.6 |
| Kannada | 0.6 | 0.9 | 0.8 | 2.8 | 3.5 | 2.7 |
| Malayalam | 0.9 | 0.8 | 0.7 | 2.3 | 4.3 | 2.9 |
| Marathi | 0.9 | 1.3 | 0.8 | 1.8 | 3.6 | 2.2 |
| Bengali | 0.6 | 1.2 | 1.6 | 2.9 | 4.3 | 3.0 |
| Gujarati | 0.8 | 0.8 | 0.9 | 2.2 | 2.8 | 2.3 |
| Punjabi | 0.9 | 1.3 | 1.5 | 2.3 | 4.5 | 2.8 |
| Odia | 1.2 | 0.8 | 1.0 | 1.8 | 4.6 | 2.0 |
| English | 0.6 | 1.1 | 0.9 | 1.4 | 2.3 | 1.8 |

Angry, whisper and shout pass chance in both readings in all 11 languages. Sad does in none: on average it is about a quarter slower, at about the same pitch.

**One clue:** adding `[CRY]` raised the pitch of the words themselves in all 11 languages, by about 5 semitones, before any crying was heard. Adding `[SIGH]` changed almost nothing. So the model can sound different when it is sad, but `<sad>` alone does not bring it out. The numbers are in [`tears.json`](../public/lab-clips/tears.json).

**People hear it the same way.** In our listening test, taken 20 times so far, the whisper was heard 19 times (95% range: 76 to 99%) and the sad reading 5 times (11 to 47%). One guess in eight would be right by luck. When people compared a sad line with and without tears, all 11 answers said the tears made it sadder. [Same Words](https://github.com/pritpatel2412/same-words), another team in this hackathon, ran its own blind test with its own recordings, and sad came last there too: 4 of 18.

## 3. Crying that does not stop

**Send** (Telugu, `te-IN`), a few times, because it does not happen every time:

```
<sad>అందరూ ఇంటికి వచ్చేశారు, భోజనం సిద్ధంగా ఉంది. [CRY]
```

**Expected:** a short cry after the words. **What happens:** usually 1 to 2 seconds of crying, but in 3 of 22 readings it went on for 4 to 8 seconds, longer than the sentence itself in the worst case.

| Language | Crying after the words, first reading | Second reading |
|---|---|---|
| Telugu | 2.3 s | **7.5 s** |
| Hindi | 1.5 s | 1.1 s |
| Tamil | 1.5 s | 1.1 s |
| Kannada | 1.4 s | 0.9 s |
| Malayalam | 0.7 s | **4.0 s** |
| Marathi | 1.9 s | 1.9 s |
| Bengali | 1.1 s | 1.1 s |
| Gujarati | 1.9 s | **6.5 s** |
| Punjabi | 1.1 s | 0.9 s |
| Odia | 1.9 s | 1.2 s |
| English | 1.4 s | 0.8 s |

**What would help:** a limit on how long a sound may last, or a setting for it.

## What worked well

- Whisper, shout and anger are clear in all 11 languages.
- The words survive the acting: all 176 short clips matched their sentence by at least 94% when Saaras wrote them down.

## What this test cannot say

- One voice, one everyday sentence and one long passage per language. Other voices may behave differently.
- Two readings of each short line, and one of each long passage. The ranges above show how unsure the small numbers are.
- Measurements show that a voice changed, not that it moved anyone. People judge that in the [listening test](https://kissa-family.vercel.app/lab), and [their answers](https://kissa-family.vercel.app/api/lab) are open to everyone.

## Run it yourself

`node scripts/voice-tests.mjs` records and measures parts 1 and 2 again. It needs a key with access to the model and about 30 credits. The lines are in [`scripts/lab-lines.mjs`](../scripts/lab-lines.mjs), the measuring in [`lib/measure.js`](../lib/measure.js), and the raw numbers in [`results.json`](../public/lab-clips/results.json).

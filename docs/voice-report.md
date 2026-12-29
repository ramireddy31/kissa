# Test report for Sarvam's voice team

**In short:** the latest TTS model acts whispers, shouts and anger well in all 11 languages. Four things get in the way of telling a story with it, and a transcript cannot show any of them, because almost every word is right. Each one below has the text to send, how often it happened, and what we suggest. Sarvam's own guide already warns about part of problem 1, and we say which part is new. We also built a free tool that catches the first three.

**Hear problem 1 in under a minute:** [the whisper in one piece](https://kissa-family.vercel.app/lab-clips/te-IN-long-whisper.mp3), then [the same words, sentence by sentence](https://kissa-family.vercel.app/lab-clips/te-IN-long-fixed.mp3).

| First | Problem | How often | What we suggest | What Kissa does today |
|---|---|---|---|---|
| **1** | A long whisper turns back into a normal voice, **even inside one long sentence** | 31 of 33 tests: 3 voices, 11 languages | Carry the feeling to the end of a request, or start it again at each sentence | Records each sentence on its own, and cuts long ones at commas |
| **2** | Sad sounds close to a plain reading in some voices | Read 20 times by each of 3 voices, it showed in 13, 0 and 0. In our listening test it was heard in 31 of 50 | Make `<sad>` do in every voice what it does in `mohit_hi_conversational`, or add a strength setting | Adds tears where the memory has them |
| **3** | Crying runs on for seconds after the words | 3 of 22 readings (95% range: 5 to 33%) | A limit on how long a sound may last | Records twice, keeps the shorter one, and tries twice more if both ran on |
| **4** | In some voices, the same plain request comes back clearly higher or lower | 7 of 19 back-to-back readings by one voice, none by two others | Less variation by default, or a seed | Nothing yet |

**Check your own clips:** the [Feeling Check](https://kissa-family.vercel.app/check.html) shows the second a whisper breaks. It runs in the browser, uploads nothing and needs no key. The same check works in a build: `node scripts/feeling-check.mjs whisper clip.mp3`. The page also cuts a long line into pieces that a whisper can last, and lets you whisper against the AI.

**31 more problems, in how the voice reads doses, blood groups, dates, prices and short forms:** [the bug report](bugs.md) has them with every request ID, and [this page](https://kissa-family.vercel.app/bugs.html) plays them.

Made by [Kissa](https://kissa-family.vercel.app), a family story app, with its [Voice Lab](https://kissa-family.vercel.app/lab), December 2026. 626 recordings in this report, 429 in the other.

**The same settings everywhere:** voice `simran_hi_conversation` unless another is named, `pace` 1, `output_audio_codec` mp3, `speech_sample_rate` 24000, and nothing else set. Feelings are asked for with a tag at the start of the text, sounds with a tag in capital letters.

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

**What was known, and what is new.** Sarvam's guide says that a whisper fades after its first sentence, that repeating the tag does not stop it, and that each sentence should be its own request. Our tests agree. New here: how far it fades (all the way back to a plain reading), that it happens in all 11 languages, that one long sentence fades too, and a tool that shows the second it happens.

Repeating the tag before every sentence of one request did not help. Sending each sentence as its own request did, in all 11 languages: on average the second half went from 74% to 40%, where a plain reading has 74%. That suggests the feeling fades as the audio gets longer, though we cannot see inside the model. Code: [`lib/perform.js`](../lib/perform.js).

**Two more voices do the same.** We sent the passage as one long sentence, with commas in place of the full stops, to `mohit_hi_conversational` (a man) and `suman_hi_companion` (an older woman). The whisper was lost in 10 of 11 languages with each.

| Normal voice in the second half, average of 11 languages | Plain reading | Whisper, in one piece | Whisper, cut at the commas |
|---|---|---|---|
| Man | 39% | 47% | 17% |
| Older woman | 73% | 70% | 20% |

That test also caught a gap in our own fix, which cut only at full stops. Kissa now cuts long sentences at commas too. The result was better in 22 of 22 tests, and the clips that pass the Feeling Check went from 1 of 22 to 17 of 22. Tamil and Kannada still fail with both voices, so this is a way around the problem, not a cure.

**Hear it:** [Telugu, in one piece](https://kissa-family.vercel.app/lab-clips/te-IN-long-whisper.mp3) and [Telugu, sentence by sentence](https://kissa-family.vercel.app/lab-clips/te-IN-long-fixed.mp3).

## 2. Sad, fear and confused can be hard to tell from plain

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

**It depends on the voice.** With `suman_hi_companion`, sad passed chance in both readings in 1 of 11 languages. With `mohit_hi_conversational` it passed in 8: he gets 23% slower and almost 3 semitones lower. So the model can sound sad, and some voices do not get there. The numbers are in [`voices.json`](../public/lab-clips/voices.json).

**Then we repeated it.** Each voice read one Hindi line 20 times plainly and 20 times with `<sad>`. We counted the sad readings that the Feeling Check could tell from a plain one ([`repeats.json`](../public/lab-clips/repeats.json)).

| Voice | Sad shows | 95% range | Plain readings taken for a feeling |
|---|---|---|---|
| `mohit_hi_conversational` | **13 of 20** | 43 to 82% | 0 of 20 |
| `simran_hi_conversation` | **0 of 20** | 0 to 16% | 0 of 20 |
| `suman_hi_companion` | **0 of 20** | 0 to 16% | 0 of 20 |

**One clue:** adding `[CRY]` raised the pitch of the words themselves in all 11 languages, by about 5 semitones, before any crying was heard. Adding `[SIGH]` changed almost nothing. In this voice, `<sad>` alone does not bring that out. The numbers are in [`tears.json`](../public/lab-clips/tears.json).

**People hear it better than our measurements do, but not always.** In our listening test, taken 50 times so far, the whisper was heard 46 times (95% range: 81 to 97%) and the sad reading 31 times (48 to 74%). One guess in eight would be right by luck. The sad reading was taken for plain 7 times, fear 5, confused 5, happy once and a whisper once. The confused reading was heard least, 7 times. When people compared a sad line with and without tears, 34 of 41 answers said the tears made it sadder. **The two halves of the test disagree:** sad was heard in 8 of the first 23 tests and in 23 of the next 27. We save nothing about who listened, so we cannot say why, or whether someone took the test twice. [Same Words](https://github.com/pritpatel2412/same-words), another team in this hackathon, ran its own blind test with its own recordings, and sad came last there: 4 of 18.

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

## 4. The same request, a different pitch

**Send** the same line with no tag twice, and compare the middle pitch of the two.

| Voice | Language | First | Second |
|---|---|---|---|
| Man | Hindi | 170 Hz | 140 Hz |
| Man | Malayalam | 129 Hz | 160 Hz |
| Older woman | Telugu | 258 Hz | 211 Hz |
| Older woman | Odia | 250 Hz | 205 Hz |

These 4 of 22 pairs differ by 3 semitones or more. The other 18 are closer. A story is recorded line by line, so a jump like this can make one character sound like two. The guide advises two or three takes of important lines, and this shows how much they can differ.

**Then we repeated it.** In 20 plain readings of one Hindi line, `mohit_hi_conversational` went from 114 to 170 Hz, and 7 of 19 times the next reading was 3 semitones or more away from the last one. `simran_hi_conversation` and `suman_hi_companion` never jumped that far. So this too depends on the voice: the one that acts sadness best is also the least steady.

## What worked well

- Whisper, shout and anger measure clearly in all 11 languages. People are less sure about two of them: in 26 of 100 answers they took anger for a shout or a shout for anger. A long shout mostly holds: it starts 9.5 semitones above a plain reading and is still 7.5 above in the second half.
- The words survive the acting: all 176 short clips matched their sentence by at least 94% when Saaras wrote them down.

## What this test cannot say

- Three voices, one everyday sentence and one long passage per language. Other voices may behave differently.
- Fear, confusion, crying and the listening test were tried with the first voice only.
- Sarvam's guide lists some voices as better at whispering. We tested story and conversation voices, not those.
- Two readings of each short line, and one of each long passage. The 20 repeats are one Hindi line. The ranges above show how unsure the small numbers are.
- Measurements show that a voice changed, not that it moved anyone. People judge that in the [listening test](https://kissa-family.vercel.app/lab), and [their answers](https://kissa-family.vercel.app/api/lab) are open to everyone.
- The Feeling Check hears how a voice sounds, not whether it moves anyone. We set it with two voices and tried it on the third: it caught all 77 clips that were not whispers, and passed 8 of 11 short whispers. In the other 3 the normal voice sounded for a third of the time or more.

## Run it yourself

`node scripts/voice-tests.mjs` records and measures parts 1 and 2 again. It needs a key with access to the model and about 30 credits. The lines are in [`scripts/lab-lines.mjs`](../scripts/lab-lines.mjs), the measuring in [`lib/measure.js`](../lib/measure.js), and the raw numbers in [`results.json`](../public/lab-clips/results.json). The recordings of the two extra voices are not in the project, only their numbers.

# Kissa

[![Tests](https://github.com/ramireddy31/kissa/actions/workflows/test.yml/badge.svg)](https://github.com/ramireddy31/kissa/actions/workflows/test.yml)

**Record a grandparent's memory. Hear it performed as an audio drama, in the grandchild's language.**

**[Watch the 2-minute demo](https://youtu.be/umxET9CYhdw)** · **[Try Kissa live](https://kissa-family.vercel.app)** · **[Take the listening test](https://kissa-family.vercel.app/lab)** · **[Check any AI voice](https://kissa-family.vercel.app/check.html)** · **[Watch the one-minute family film](https://x.com/KurraRamireddy/status/2137038063385907431)**

Built solo for the Sarvam Year-End Hackathon, December 2026, **Beta Testers** track. We tested how Sarvam's newest voice acts, found where the feeling breaks, fixed what we could inside a real family app, and measured the fix.

| | What we did | See it |
|---|---|---|
| **Tested** | 1055 recordings in 11 languages: how the voice acts, and how it reads what families write | [Raw numbers](public/lab-clips) |
| **Found** | 35 problems, each with the exact text, what we suggest and request IDs that Sarvam can look up | [Hear them](https://kissa-family.vercel.app/bugs.html), [bug report](docs/bugs.md), [acting report](docs/voice-report.md) |
| **Fixed** | 29 of the 31 reading problems no longer reach a family, and 103 of 103 fixed lines came out right. Long whispers hold much better too: the normal voice in the second half fell from 59% to 19% | [`lib/readable.js`](lib/readable.js), [`lib/perform.js`](lib/perform.js) |
| **Shared** | A free checker that shows the second a whisper breaks, in the browser or in a build, with no key | [Feeling Check](https://kissa-family.vercel.app/check.html) |
| **Asked people** | A blind listening test, taken 50 times so far, with live results | [Voice Lab](https://kissa-family.vercel.app/lab) |
| **Used it** | A working app in 11 languages, built on 11 Sarvam products | [Kissa](https://kissa-family.vercel.app) |

```mermaid
flowchart LR
  A[A family memory] --> B[Acted by the Sarvam voice]
  B --> C[Voice Lab measures it]
  C --> D[People judge it blind]
  D --> E[Problem found]
  E --> F[Fix built into Kissa]
  F --> B
  E --> G[Report and free checker for Sarvam]
```

No memory ready? Press **Hear a finished story**. It plays in one tap, in all 11 languages, with English subtitles. It is an example story we wrote. A first-time tester did not know what to press first, so this button now says so, and the next step waits right under the story. The next first-time tester, a stranger at my college, pressed it within seconds.

Many families have grandparents who tell their best stories in one language and grandchildren who live in another. Kissa turns a short spoken memory into an acted scene with a narrator, characters and feeling. The family appears as leather shadow puppets, inspired by *tholu bommalata*, the shadow theatre of Andhra Pradesh.

![Four moments of the same story: the grandmother begins at the rainy station, the girl runs with her lantern, Father laughs under his umbrella with the puppy, and the puppy gets the first glass of milk](docs/scenes.jpg)

## Try it in one minute

No sign-up, no key, nothing to type.

1. Open [Kissa](https://kissa-family.vercel.app) and press **Hear a finished story**. Watch who enters, what they hold, and how the mouths follow the voices.
2. Under the story, change **Hear it in** to another language. The same scene is acted again.
3. In **Act in the play**, pick a puppet and press **Say it**. Your own voice takes the part. Nothing is saved.
4. Open the [Voice Lab](https://kissa-family.vercel.app/lab) and guess the feeling in Sarvam's latest TTS voice.
5. Open [Hear the bug, then hear the fix](https://kissa-family.vercel.app/bugs.html). In the first one, “.5 mg” becomes “five milligram”, ten times the dose.
6. Open the [Feeling Check](https://kissa-family.vercel.app/check.html), press **Telugu, asked for in one piece** and see the whisper break at 2.5 seconds. Then try to whisper better than the AI.
7. Have a memory? Press **Tell your own memory**, then type or say two or three sentences.

## How it works

1. **Tell.** Talk to Kissa, who asks a few gentle questions. Or record up to 3 minutes, use a voice note, photograph an old letter or diary page, or type.
2. **Check.** Kissa writes a script and compares every line with the memory. Lines that may be invented are marked, so the family can fix them.
3. **Perform.** Each character gets a voice, and each line its own emotion. Behind the puppets, the stage shows where the memory happened: a rainy station at night, a temple full of lamps, the sea at sunrise. Only what the memory says is painted. A small director ([`public/scenes.js`](public/scenes.js)) reads every line and decides who is on stage, what they hold and whether they run: Father enters only when he is found, under his umbrella, with the puppy at his feet. Mouths follow the real loudness of each voice.
4. **Call.** When the story ends, Kissa offers up to three questions for a call home, about things the memory leaves out. Send one on WhatsApp, or set a reminder for every Sunday.
5. **Share.** Relatives open one private link, choose their language, and reply in their own voice. A grandchild can reply in Hindi, and Ammamma hears it in Telugu, still in the grandchild's voice.
6. **Act.** Relatives take the parts. Each one picks a puppet, hears how Kissa acts the line, and says it in their own voice, from their own phone. Saaras checks the words, and their voices replace the AI ones in the play and the film, with their names at the end. Try it on the finished story: nothing is saved.
7. **Keep.** One tap turns the story into a film for the family chat, with puppets, places, subtitles and the acted voices. Another makes a picture book in two languages, with words to learn and questions to ask next time, ready to print.

Works with Telugu, Hindi, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia and English. The page itself is in all 11 too, so a grandparent never has to read English. Sarvam 105B wrote those words, a second model proofread them, and a test makes sure none is missing.

## Voice Lab: we tested the new voice, and Kissa got better

**[Take the listening test](https://kissa-family.vercel.app/lab)**: one voice says the same everyday words in eight feelings. Can you tell which is which? It works in 11 languages, and every listener's answers are added to the results, without a name.

**[Feeling Check](https://kissa-family.vercel.app/check.html)**: drop in a clip from any AI voice and see the second its whisper breaks. A transcript cannot show that, because the words are right. It also cuts a long line into pieces that a whisper can last, and lets you whisper against the AI. It runs in the browser, uploads nothing and needs no key. [`scripts/feeling-check.mjs`](scripts/feeling-check.mjs) does the same on the command line, and fails a build when a feeling is lost.

Behind both are 626 recordings by Sarvam's latest TTS model, in 11 languages. Every feeling was recorded twice, so a change only counts when it is bigger than the difference between two readings of the same line. We measure pitch, melody, loudness, speed and breath, and Saaras checks that no words are lost.

| What we found | What Kissa does about it |
|---|---|
| **A long whisper wears off,** with three voices, in 31 of 33 tests. Sarvam's guide warns that it fades between sentences. We found that it goes all the way back to a plain reading, and that one long sentence fades too | Whispers are recorded sentence by sentence, as the guide advises. Kissa also cuts long sentences at commas, which was better in 22 of 22 tests: the normal voice in the second half fell from 59% to 19% ([`lib/perform.js`](lib/perform.js)) |
| **Whisper, shout and anger measure clearly** in all 11 languages. People know the whisper, but in 26 of 100 answers they took anger for a shout or a shout for anger | Nothing yet |
| **Whether sadness shows depends on the voice.** Read 20 times by each of three voices, a sad line showed 13 times in a man's voice and never in two women's voices. In the younger woman's voice, tears lift the pitch of the words in all 11 languages, while a sigh changes almost nothing | Where the memory has tears, Kissa adds them, so a sad line does not depend on the feeling alone |
| **Crying can run on.** In 3 of 22 readings it went on for 4 to 8 seconds after the words | A line with tears is recorded twice and the shorter reading is kept. If both ran on, it is recorded twice more |
| **The words survive the acting.** All 176 short clips matched their sentence by at least 94% | |

**What people heard.** The test has been taken 50 times so far, in Telugu, English, Hindi, Tamil, Kannada and Marathi. The whisper was heard 46 times out of 50, the sad reading 31 times and the confused one only 7 times. Of 41 answers that compared a sad line with and without tears, 34 said the tears made it sadder. This is a small group, and [the live results](https://kissa-family.vercel.app/lab) keep growing.

**What we would ask Sarvam to improve:** keep a long whisper to the end without cutting the text, make sadness work in every voice, and pull fear and confusion further away from a plain reading.

The measurements show that a voice changed, not that it moved anyone, which is why people listen too. Each long passage was recorded once per language and voice. Code: [`scripts/voice-tests.mjs`](scripts/voice-tests.mjs), [`lib/measure.js`](lib/measure.js), raw numbers in [`results.json`](public/lab-clips/results.json), [`voices.json`](public/lab-clips/voices.json) and [`repeats.json`](public/lab-clips/repeats.json). A test checks that every claim on the page matches the numbers.

## Sarvam at the heart

| Product | What it does in Kissa | Code |
|---|---|---|
| Voice Agents | "Talk to Kissa": a gentle voice interviews the grandparent about one memory, in 11 languages. The answers become the memory | [`api/interview.js`](api/interview.js), [`public/interview.js`](public/interview.js) |
| Dictate | Hears the spoken memory and tidies it: "I was seven, no no, eight" becomes "I was eight". The exact words are one tap away | [`lib/sarvam.js`](lib/sarvam.js), [`api/transcribe.js`](api/transcribe.js) |
| Saaras | Checks the words when a relative acts a line, writes down spoken replies, and steps in if Dictate is unavailable | [`lib/sarvam.js`](lib/sarvam.js), [`api/parts.js`](api/parts.js), [`api/replies.js`](api/replies.js) |
| Document AI | Reads old letters and diary pages, printed or handwritten | [`api/letter.js`](api/letter.js) |
| Token Factory | An open model plans the scene (who speaks, when, and with what feeling) and proofreads the finished lines | [`lib/script.js`](lib/script.js) |
| Sarvam 105B | Writes the scene the way families speak in each language, and the questions for the call home | [`lib/script.js`](lib/script.js) |
| Sarvam Prism | Gives the probability that each line is faithful to the memory. Doubtful lines are marked, and invented narration is removed. It also drops a question that the memory already answers | [`lib/script.js`](lib/script.js) |
| Bulbul and Sarvam's latest TTS model | Acts every line, and shows relatives how a line can sound before they say it | [`api/speak.js`](api/speak.js), [`lib/voices.js`](lib/voices.js) |
| Sarvam Translate | Works beside Sarvam 105B when a relative picks another language. Prism compares both with the original, line by line, and the faithful one is used | [`api/translate.js`](api/translate.js), [`lib/script.js`](lib/script.js) |
| Dubbing (Content Studio) | Says a family reply again in another language, in the sender's own voice. Only for replies whose sender agreed | [`api/dub.js`](api/dub.js), [`lib/sarvam.js`](lib/sarvam.js) |
| Cowork (Managed Agents) | `kissa-bookmaker`, our agent in [Cowork](docs/cowork-agent.jpg), makes the storybook. The site gives it work through the Managed Agents API. It divides the story into pages by place, writes them in two languages, picks words to learn, and finds questions about what the memory leaves out. A book that misses a line is refused | [`api/book.js`](api/book.js), [`scripts/make-bookmaker.mjs`](scripts/make-bookmaker.mjs) |

## Run it

You need [Node.js](https://nodejs.org) 20.12 or later and a [Sarvam API key](https://indus.sarvam.ai/key-management). There is nothing to install.

```bash
git clone https://github.com/ramireddy31/kissa.git
cd kissa
cp .env.example .env    # then add your key to .env
npm start               # http://localhost:3000
```

To look around without a key, run `node test/demo.mjs` and open http://localhost:3111. It uses made-up answers and a hum instead of voices.

```bash
npm install             # only for the live-site tests
npm test                # the tests need no key
npm run voice-lab       # compare voices and emotions by ear
node scripts/voice-tests.mjs   # record and measure the Voice Lab (uses credits)
node scripts/make-words.mjs    # write the page in 10 languages again (uses credits)
node scripts/make-sample.mjs   # record the finished story again (uses credits)
```

**Talking to Kissa** is optional. Make an agent in [Sarvam Voice Agents](https://indus.sarvam.ai/samvaad/build/my-agents), create a Voice Agents key (it is separate), and set `VOICE_AGENTS_KEY` and `VOICE_AGENT` (`org/workspace/app`). The server asks Sarvam for a short-lived address for each call, so the browser never sees the key. Without them, the button stays hidden.

**Storybooks** are optional too. Run `node scripts/make-bookmaker.mjs` once to create the agent, and set the `BOOK_AGENT` it prints. The agent then also appears in Cowork, under Agents. Films need no setup: they are made in the visitor's own browser.

## Put it online

The live site runs on [Vercel](https://vercel.com), and keeps shared stories in a small Redis database from Upstash. Both have free plans. In your own copy, create the database in Vercel's Marketplace and connect it to the project, then:

```sh
npx vercel login
npx vercel link
node vercel/keys.mjs                      # copies the settings from .env, showing only their names
npx vercel env add TTS_EXPRESSIVE production   # 1, if your voice model can act
node vercel/build.mjs
npx vercel deploy --prebuilt --prod
```

Kissa also runs on [Netlify](https://www.netlify.com), and its free plan is enough for a demo. Shared stories are kept in Netlify Blobs, which needs no setup.

```bash
npm install
npx netlify-cli login
npx netlify-cli sites:create
```

In the new project's settings, add `SARVAM_API_KEY` under Environment variables, along with `TTS_MODEL` and `TTS_EXPRESSIVE` if you use them. Then publish:

```bash
npx netlify-cli deploy --prod
```

**Daily limits protect your credits.** Every request that costs credits is counted before it runs. The live site can use 300 credits a day and each visitor 60, and the count starts again at midnight in India. Set `DAILY_CREDITS` and `VISITOR_CREDITS` to change them. On your own computer there is no limit unless you set one. The code is in [`lib/budget.js`](lib/budget.js).

## Privacy

- Your API keys stay on the server.
- Recordings, photos and text are sent to Sarvam AI to make the story. Kissa does not keep the original recording. A talk with Kissa goes through Sarvam Voice Agents, which keeps call logs in the site owner's Sarvam account.
- A story is saved only when you share it. Anyone with its link can listen, and only its maker can delete it. Deleting a story deletes its replies too.
- Shared stories ask search engines not to list them.
- To keep the daily limits, the live site saves a scrambled code for each visitor, not their address. The code changes every day.
- The voices in a story are AI-generated and do not copy the teller's voice.
- A reply is translated in a copy of the sender's voice only if they tick the box when they send it. Deleting the story deletes the translated replies too.

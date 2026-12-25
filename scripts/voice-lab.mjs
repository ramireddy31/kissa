// Performs one line in every emotion and several voices, so you can choose by ear.
//   npm run voice-lab                 a small Telugu test
//   npm run voice-lab -- hi-IN 2      Hindi, two takes of each clip
import "../lib/env.js";
import { mkdir, writeFile } from "node:fs/promises";
import { speak } from "../lib/sarvam.js";
import { performanceText } from "../lib/voices.js";

const LINES = {
  "te-IN": { happy: ["నువ్వు వచ్చేశావా! నాకు తెలుసు, నువ్వు వస్తావని!", "laugh"], sad: ["ఆ ఇల్లు... ఇప్పుడు లేదు.", "cry"], fear: ["తలుపు... తెరిచి ఉంది. నేను తాళం వేశాను!", "none"], whisper: ["నెమ్మదిగా... అమ్మ నిద్రపోతోంది.", "none"], shout: ["నాన్నా! ఎక్కడున్నారు?", "none"], neutral: ["ఆ రాత్రి వర్షం ఆగలేదు.", "sigh"] },
  "hi-IN": { happy: ["तुम आ गए! मुझे पता था, तुम आओगे!", "laugh"], sad: ["वो घर... अब नहीं रहा।", "cry"], fear: ["दरवाज़ा... खुला है। मैंने ताला लगाया था!", "none"], whisper: ["धीरे... माँ सो रही है।", "none"], shout: ["पापा! आप कहाँ हैं?", "none"], neutral: ["उस रात बारिश नहीं रुकी।", "sigh"] },
};
const VOICES = { "te-IN": ["kavitha_te_narration", "suman_hi_companion", "chhavi_hi_kids"], "hi-IN": ["roopa_hi_narration", "suman_hi_companion", "chhavi_hi_kids"] };

const language = process.argv[2] ?? "te-IN";
const takes = Math.min(Number(process.argv[3] ?? 1), 3);
if (!LINES[language]) { console.error("Choose te-IN or hi-IN."); process.exit(1); }
const model = process.env.TTS_MODEL || "bulbul:v4-flash";
const expressive = process.env.TTS_EXPRESSIVE === "1";
const out = new URL("../voice-lab-out/", import.meta.url);
await mkdir(out, { recursive: true });

const rows = [];
for (const voice of VOICES[language]) {
  for (const [emotion, [text, sound]] of Object.entries(LINES[language])) {
    for (let take = 1; take <= takes; take++) {
      const name = `${language}_${voice}_${emotion}_${take}.mp3`;
      const began = Date.now();
      try {
        const r = await speak({ text: performanceText({ text, emotion, sound }, expressive), voice, language, model });
        await writeFile(new URL(name, out), Buffer.from(r.audio, "base64"));
        rows.push([name, `${((Date.now() - began) / 1000).toFixed(1)}s`, r.warnings.length ? JSON.stringify(r.warnings) : "ok"]);
      } catch (e) {
        rows.push([name, "-", `failed: ${e.message}`]);
        if ([402, 403, 422].includes(e.upstream) || e.status === 503) { console.error(e.message); process.exit(1); }
      }
      console.log(rows.at(-1).join("  "));
    }
  }
}
await writeFile(new URL("notes.csv", out), "clip,time,result,emotion clear? (0-5),sounds natural? (0-5),notes\n" + rows.map((r) => r.map((c) => `"${c.replaceAll('"', '""')}"`).join(",") + ",,,").join("\n"));
console.log(`\n${expressive ? "Tags on." : "Tags off."} Listen to the clips in voice-lab-out and score them in notes.csv.`);

// Casting: maps each role to a Bulbul voice. We measured the pitch of every voice here,
// because some names mislead: one "kids" voice is a grown man reading to children.

// The teller, looking back. "narrator" is for a teller we know nothing about.
const NARRATORS = {
  elder_woman: {
    "te-IN": "kavitha_te_narration", "kn-IN": "suchitra_kn_narration", "mr-IN": "mrunal_mr_narration",
    "bn-IN": "roopa_bn_conversational", "gu-IN": "pooja_gu_conversational", "en-IN": "chandrika_en_stories",
  },
  elder_man: {
    "te-IN": "tarun_te_narration", "ta-IN": "gokul_ta_narration", "mr-IN": "soham_mr_narration",
    "pa-IN": "harpreet_pa_narration", "en-IN": "shubh_en_narration_gentle",
  },
};
const ANY_LANGUAGE = { elder_woman: "roopa_hi_narration", elder_man: "shubh_hi_stories_mixed" };

// Native speakers come first in a scene, where Bulbul has them.
const NATIVE = {
  "te-IN": { woman: ["pooja_te_conversation"], man: ["tarun_te_narration"] },
  "ta-IN": { man: ["vijay_ta_narration"] },
  "kn-IN": { woman: ["chaitra_kn_conversation"], man: ["chetan_kn_conversation"] },
  "mr-IN": { woman: ["ishita_mr_conversational"], man: ["nilesh_mr_conversation"] },
  "bn-IN": { man: ["arnab_bn_conversation"] },
  "gu-IN": { man: ["bhavik_gu_conversation"] },
  "pa-IN": { man: ["anand_pa_conversation"] },
  "en-IN": { woman: ["simran_en_conversation"] },
};

// Several voices per role, so two women in one scene do not sound the same.
const CAST = {
  woman: ["simran_hi_conversation", "sarika_hi_conversation", "shalini_hi_companion"],
  man: ["mohit_hi_conversational", "aayan_hi_conversational", "chirag_hi_social"],
  elder_woman: ["suman_hi_companion", "roopa_hi_companion"],
  elder_man: ["anand_hi_documentary", "mahesh_hi_documentary"],
  girl: ["chhavi_hi_kids", "ritu_hi_kids"],
  boy: ["advait_hi_character", "nupur_en_kids"],
};

export const CHARACTER_ROLES = Object.keys(CAST);
export const EMOTIONS = ["neutral", "happy", "sad", "angry", "fear", "confused", "whisper", "shout"];
// What the stage can show behind the puppets.
export const PLACES = ["home", "village", "road", "station", "school", "temple", "sea", "market", "field"];
export const TIMES = ["day", "evening", "night"];
export const SOUNDS = ["none", "laugh", "cry", "sigh", "cough"];

export const ALL_VOICES = new Set([
  ...Object.values(ANY_LANGUAGE),
  ...Object.values(NARRATORS).flatMap(Object.values),
  ...Object.values(NATIVE).flatMap((roles) => Object.values(roles).flat()),
  ...Object.values(CAST).flat(),
]);

const isTeller = (c) => c.id === "narrator" || c.role === "narrator";

export function castVoices(characters, language) {
  const used = new Set();
  const teller = characters.find(isTeller);
  const narrator = teller?.role === "elder_man" ? "elder_man" : "elder_woman";
  const tellerVoice = NARRATORS[narrator][language] ?? ANY_LANGUAGE[narrator];
  if (teller) used.add(tellerVoice);
  return characters.map((c) => {
    if (c === teller) return { ...c, voice: tellerVoice };
    const pool = [...(NATIVE[language]?.[c.role] ?? []), ...(CAST[c.role] ?? CAST.woman)];
    const voice = pool.find((v) => !used.has(v)) ?? pool[0];
    used.add(voice);
    return { ...c, voice };
  });
}

// Only our own tags may reach the voice model: anything else would be read aloud.
export const cleanText = (text) =>
  String(text ?? "").replace(/<[^>]*>|\[[^\]]*\]/g, "").replace(/[<>[\]*_#`]/g, "").replace(/।{2,}/g, "।").replace(/\s+/g, " ").trim();

export function performanceText({ text, emotion = "neutral", sound = "none" }, expressive) {
  const line = cleanText(text);
  if (!expressive) return line;
  const open = emotion !== "neutral" && EMOTIONS.includes(emotion) ? `<${emotion}>` : "";
  const tag = sound !== "none" && SOUNDS.includes(sound) ? `[${sound.toUpperCase()}]` : "";
  // A sigh or a cough comes before the words; laughter and tears spill out after them.
  return ["sigh", "cough"].includes(sound)
    ? `${open}${tag} ${line}`.trim()
    : `${open}${line} ${tag}`.trim();
}

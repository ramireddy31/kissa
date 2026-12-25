// Casting: maps a role in the script to a Bulbul voice.
const NARRATORS = {
  "te-IN": "kavitha_te_narration",
  "ta-IN": "gokul_ta_narration",
  "kn-IN": "suchitra_kn_narration",
  "mr-IN": "mrunal_mr_narration",
  "pa-IN": "harpreet_pa_narration",
  "en-IN": "chandrika_en_stories",
};

// Several voices per role, so two women in one scene do not sound the same.
const CAST = {
  woman: ["simran_hi_conversation", "sarika_hi_conversation", "shalini_hi_companion"],
  man: ["mohit_hi_conversational", "dev_en_conversational", "deven_en_conversation"],
  elder_woman: ["suman_hi_companion", "roopa_hi_companion"],
  elder_man: ["anand_hi_documentary", "mahesh_hi_documentary"],
  girl: ["chhavi_hi_kids", "ritu_hi_kids"],
  boy: ["kunal_hi_kids", "advait_hi_character"],
};

export const CHARACTER_ROLES = Object.keys(CAST);
export const EMOTIONS = ["neutral", "happy", "sad", "angry", "fear", "confused", "whisper", "shout"];
export const SOUNDS = ["none", "laugh", "cry", "sigh", "cough"];

export const ALL_VOICES = new Set([
  "roopa_hi_narration",
  ...Object.values(NARRATORS),
  ...Object.values(CAST).flat(),
]);

export function castVoices(characters, language) {
  const used = {};
  return characters.map((c) => {
    if (c.role === "narrator") return { ...c, voice: NARRATORS[language] ?? "roopa_hi_narration" };
    const pool = CAST[c.role] ?? CAST.woman;
    const n = used[c.role] ?? 0;
    used[c.role] = n + 1;
    return { ...c, voice: pool[n % pool.length] };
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

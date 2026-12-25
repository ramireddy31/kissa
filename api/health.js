import "../lib/env.js";
import { LANGUAGES } from "../lib/languages.js";
import { json } from "../lib/http.js";

export const GET = async () =>
  json({
    ready: Boolean(process.env.SARVAM_API_KEY),
    expressive: process.env.TTS_EXPRESSIVE === "1",
    languages: LANGUAGES,
  });

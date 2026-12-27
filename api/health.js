import { LANGUAGES } from "../lib/languages.js";
import { hasBookmaker } from "./book.js";
import { hasInterviewer } from "./interview.js";
import { json } from "../lib/http.js";

export const GET = async () =>
  json({
    ready: Boolean(process.env.SARVAM_API_KEY),
    expressive: process.env.TTS_EXPRESSIVE === "1",
    bookmaker: hasBookmaker(),
    interviewer: hasInterviewer(),
    languages: LANGUAGES,
  });

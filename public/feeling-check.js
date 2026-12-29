// The Feeling Check: did an AI voice keep the feeling it was asked for? A transcript cannot tell, because the words are right.
// It works from the sound alone, in the browser and in Node, and costs nothing.
import { listen, measure } from "./measure.js";

// Set with two voices (a man and an older woman, 220 clips in 11 languages), then tried on a third voice that it had not met.
const WHISPER = 0.27; // More sounding voice than this is not a whisper.
const CHANCE = { pitch: 4.3, range: 3.7, loud: 1.5, pace: 1.94, voiced: 0.92 }; // How much two readings of one line differ.
const MOVED = 1.5;

// 1. A whisper should stay a whisper. Also returns the clip in slices, to draw it.
export function whisperHolds(samples, rate, slice = 0.25) {
  const { r, spoken } = listen(samples, rate), share = (list) => list.filter((f) => f.pitch).length / (list.length || 1);
  const slices = [];
  for (const f of spoken) (slices[Math.floor(f.i / r / slice)] ??= []).push(f);
  const line = Array.from({ length: Math.ceil(samples.length / rate / slice) }, (_, i) => (slices[i]?.length > 2 ? share(slices[i]) : null));
  const voiced = share(spoken), ok = spoken.length > 0 && voiced < WHISPER;
  // It breaks where the voice first sounds for most of a second.
  const heard = line.map((v, i) => [v, i]).filter(([v]) => v !== null), at = heard.findIndex((_, i) => i + 3 < heard.length && heard.slice(i, i + 4).reduce((n, [v]) => n + v, 0) / 4 >= 0.6);
  return { ok, voiced: +voiced.toFixed(2), breaksAt: ok || at < 0 ? null : heard[at][1] * slice, line, slice };
}

// 2. A feeling should change the voice. Needs the same line without the feeling.
const NOTE = { pitch: (m) => 12 * Math.log2(m.pitch / 100), range: (m) => m.range, loud: (m) => m.loud, pace: (m) => 10 * Math.log2(m.seconds), voiced: (m) => m.voiced * 10 };
export function feelingShows(felt, plain) {
  const gaps = Object.entries(NOTE).map(([name, of]) => [name, (of(felt) - of(plain)) / CHANCE[name]]);
  const change = Math.sqrt(gaps.reduce((n, [, g]) => n + g * g, 0) / gaps.length);
  return { ok: change >= MOVED, change: +change.toFixed(1), needed: MOVED, most: gaps.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0][0] };
}

// 3. A cry or a laugh should stop soon after the words.
export function soundStops(seconds, words) {
  const most = 2 + words.trim().length * 0.12;
  return { ok: seconds <= most, seconds: +seconds.toFixed(1), most: +most.toFixed(1) };
}
export { measure };

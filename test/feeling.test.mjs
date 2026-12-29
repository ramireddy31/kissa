// The Feeling Check, tested on made-up sounds: a hum stands for the voice, and hiss for breath.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { breaths } from "../lib/perform.js";
import { cut } from "../public/cut.js";
import { feelingShows, soundStops, whisperHolds } from "../public/feeling-check.js";

const RATE = 8000;
let seed = 7; const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 0.5;
const sound = (...parts) => Float32Array.from(parts.flatMap(([kind, seconds]) => Array.from({ length: seconds * RATE }, (_, i) => (kind === "breath" ? noise() : [1, 2, 3].reduce((n, k) => n + Math.sin((2 * Math.PI * 180 * k * i) / RATE) / k, 0) * 0.2))));

test("a whisper that lasts passes, and one that breaks says when", () => {
  assert.equal(whisperHolds(sound(["breath", 4]), RATE).ok, true);
  const broken = whisperHolds(sound(["breath", 3], ["voice", 3]), RATE);
  assert.equal(broken.ok, false);
  assert.ok(Math.abs(broken.breaksAt - 3) <= 0.5, `it breaks at 3 s, not at ${broken.breaksAt}`);
  assert.equal(whisperHolds(sound(["voice", 3]), RATE).breaksAt, 0);
  assert.equal(whisperHolds(new Float32Array(100), RATE).ok, false, "an empty clip is not a whisper");
});

test("a feeling must move the voice further than chance", () => {
  const plain = { pitch: 180, range: 4, loud: -15, seconds: 3, voiced: 0.8 };
  assert.equal(feelingShows(plain, plain).ok, false);
  const shout = feelingShows({ ...plain, pitch: 360, range: 14 }, plain);
  assert.equal(shout.ok, true);
  assert.ok(["pitch", "range"].includes(shout.most));
});

test("a sound that runs on is caught", () => {
  const words = "Everyone has come home, and the food is ready.";
  assert.equal(soundStops(5, words).ok, true);
  assert.equal(soundStops(12, words).ok, false);
});

test("long whispers are cut into pieces that a whisper can last, and no word is lost", () => {
  const long = "Come and sit here with me, when I was small, this house was full of people, in the evening we lit the lamps, and everyone sat together to eat.";
  const parts = breaths(long);
  assert.ok(parts.length > 1 && parts.every((p) => p.length <= 72), JSON.stringify(parts));
  assert.equal(parts.join(" "), long);
  assert.deepEqual(breaths("Don't tell your mother."), ["Don't tell your mother."]);
  assert.equal(breaths("One, two, three, four.").length, 1, "a short line stays whole");
});

test("the numbers from the two extra voices match what the report says", () => {
  const { voices } = JSON.parse(readFileSync(new URL("../public/lab-clips/voices.json", import.meta.url), "utf8"));
  const all = Object.values(voices).flatMap((v) => Object.values(v.languages));
  assert.equal(all.length, 22);
  assert.equal(all.filter((l) => l.longWhisper >= 0.8 * l.longPlain).length, 20);
  assert.equal(all.filter((l) => l.longFixed < l.longWhisper).length, 22, "cutting at commas helped every time");
  assert.equal(Object.values(voices.man.languages).filter((l) => l.sadLeast > 1).length, 8);
  assert.equal(Object.values(voices.elder.languages).filter((l) => l.sadLeast > 1).length, 1);
});

test("the page cuts a text exactly as Kissa does", () => {
  const { languages } = JSON.parse(readFileSync(new URL("../public/lab-clips/results.json", import.meta.url), "utf8"));
  for (const { long } of Object.values(languages)) for (const text of [long, long.replace(/[.।](?=\s)/g, ","), `<whisper>${long}`]) assert.deepEqual(cut(text), breaths(text));
  assert.deepEqual(cut(""), []);
});

test("sadness shows in one voice of three when each reads 20 times", () => {
  const { voices } = JSON.parse(readFileSync(new URL("../public/lab-clips/repeats.json", import.meta.url), "utf8"));
  assert.deepEqual(Object.values(voices).map((v) => [v.sadShows, v.plainShows, v.plainPitch.length]), [[0, 0, 20], [13, 0, 20], [0, 0, 20]]);
  const jumps = (list) => list.slice(1).filter((p, i) => Math.abs(12 * Math.log2(p / list[i])) >= 3).length;
  assert.deepEqual(Object.values(voices).map((v) => jumps(v.plainPitch)), [0, 7, 0]);
});

test("a line is written the way the voice can read it, and other numbers stay as they are", async () => {
  const { readable } = await import("../lib/readable.js");
  assert.equal(readable("Dr. Rao fed 20-25 people for Rs. 250/- and used 1/2 kg.", "en-IN"), "Dr. Rao fed 20 to 25 people for Rs. 250 and used half kg.");
  assert.equal(readable("Lakshmi, w/o Rao, walked w/o shoes.", "en-IN"), "Lakshmi, wife of Rao, walked without shoes.");
  assert.equal(readable("माझा जन्म १९६५ साली झाला.", "mr-IN"), "माझा जन्म एकोणीसशे 65 साली झाला.");
  assert.equal(readable("మా నాన్న 15/08/1947న పుట్టారు.", "te-IN"), "మా నాన్న 15 ఆగస్టు 1947న పుట్టారు.");
  for (const same of ["We won 3-2 in 1965-66.", "Call 040-2345.", "The date was 12-05-1960.", "NTR met MGR."]) assert.equal(readable(same, "en-IN"), same);
});

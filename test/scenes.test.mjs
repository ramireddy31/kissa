import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { THINGS, direct, placed } from "../public/scenes.js";

const story = (n) => JSON.parse(readFileSync(new URL(`../public/sample/${n}.json`, import.meta.url), "utf8"));
const things = (s) => s.things.map((t) => `${t.name}:${t.by}`);

test("the sample shows the umbrella, the puppy, the lantern and the milk when they are told", () => {
  for (const language of ["te-IN", "en-IN"]) {
    const s = direct(story(language));
    assert.deepEqual(s[0].things, []);
    assert.deepEqual(things(s[2]), ["lantern:girl"]); assert.equal(s[2].run, true);
    assert.deepEqual(things(s[4]), ["umbrella:man", "dog:man"]); assert.ok(s[4].seen.includes("man"));
    assert.ok(things(s[8]).includes("milk:woman"));
  }
});
test("nothing is shown that the words do not say", () => {
  const one = (plain, place = "road") => direct({ language: "en-IN", characters: [{ id: "narrator", role: "elder_man" }, { id: "boy", role: "boy" }], lines: [{ character: "narrator", text: "It was evening.", place }, { character: "narrator", text: plain, place }] })[1];
  assert.deepEqual(one("We had no umbrella.").things, []);
  assert.deepEqual(one("We walked home.").things, []); assert.equal(one("We walked home.").run, false);
  assert.equal(one("I ran out.", "home").run, false);
});
test("every thing has a drawing and a spot", () => {
  for (const name of Object.keys(THINGS)) { const [p] = placed([{ name, by: "a" }], "a"); assert.ok(THINGS[name].art && p.x && p.y, name); }
});

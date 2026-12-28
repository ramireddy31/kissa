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
test("a thing that was missing, forgotten or used up is not shown", () => {
  const one = (plain) => direct({ language: "en-IN", characters: [{ id: "narrator", role: "elder_man" }, { id: "boy", role: "boy" }, { id: "man", role: "man" }], lines: [{ character: "narrator", text: "It was evening.", place: "road" }, { character: "narrator", text: plain, place: "road" }] })[1];
  const names = (plain) => one(plain).things.map((t) => t.name);
  for (const words of ["Father didn't have an umbrella.", "Father didn’t even have an umbrella.", "Father had forgotten his umbrella.", "We ran out of milk.", "He could not find the letter."]) assert.deepEqual(names(words), [], words);
  for (const [words, thing] of [["He didn't forget his umbrella.", "umbrella"], ["I never let go of the lantern.", "lantern"], ["I couldn't stop until I saw his lantern.", "lantern"], ["I ran out of the house with my lantern.", "lantern"], ["It was not far and I held the lantern.", "lantern"]]) assert.deepEqual(names(words), [thing], words);
  assert.deepEqual(names("Not only the dog but the cat came."), ["dog", "cat"]);
  for (const words of ["We didn't run.", "We did not run.", "The bus was running late.", "We ran out of milk."]) assert.equal(one(words).run, false, words);
  for (const words of ["I ran.", "I ran out of the house.", "We hurried home."]) assert.equal(one(words).run, true, words);
});
test("every thing has a drawing and a spot", () => {
  for (const name of Object.keys(THINGS)) { const [p] = placed([{ name, by: "a" }], "a"); assert.ok(THINGS[name].art && p.x && p.y, name); }
});

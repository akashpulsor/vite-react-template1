import { test } from "node:test";
import assert from "node:assert/strict";
import { missingParts, tabsToFill, withSamples } from "./sampleFill.js";

const empty = { brideName: "", groomName: "", brideFamily: [], groomFamily: [], events: [], photos: [], cover: null, template: null, palette: null };

test("a fresh card shows the whole sample, with every part marked", () => {
  const shown = withSamples(empty);
  assert.deepEqual(shown.samples, ["names", "families", "events", "photos"]);
  assert.equal(shown.brideName, "Ananya Mehta");
  assert.ok(shown.events.length >= 1);
  assert.ok(shown.cover?.url);
  assert.ok(shown.brideFamily.length);
});

test("what they filled in stays theirs; only the rest is sample", () => {
  const shown = withSamples({ ...empty, brideName: "Gatha", groomName: "Shivam" });
  assert.equal(shown.brideName, "Gatha");
  assert.equal(shown.groomName, "Shivam");
  assert.ok(!shown.samples.includes("names"));
  assert.ok(shown.samples.includes("events"));
});

test("one name alone still asks for both, keeping the one they gave", () => {
  const shown = withSamples({ ...empty, brideName: "Hiral" });
  assert.ok(shown.samples.includes("names"));
  assert.equal(shown.brideName, "Hiral");
  assert.equal(shown.groomName, "Kabir Malhotra");
});

test("their own city is kept when the functions are sample", () => {
  assert.equal(withSamples({ ...empty, weddingCity: "Jaipur" }).weddingCity, "Jaipur");
});

test("a finished card has nothing to add and nothing replaced", () => {
  const done = { ...empty, brideName: "A", groomName: "B", brideFamily: [{ relation: "Daughter of", name: "X" }], events: [{ id: "e" }], photos: [{ id: "p", url: "u" }] };
  assert.deepEqual(missingParts(done), []);
  const shown = withSamples(done);
  assert.deepEqual(shown.samples, []);
  assert.equal(shown.events, done.events);
});

test("tabs with something missing get the red dot", () => {
  assert.deepEqual([...tabsToFill({ ...empty, brideName: "A", groomName: "B", brideFamily: [{}] })].sort(), ["events", "photos"]);
});

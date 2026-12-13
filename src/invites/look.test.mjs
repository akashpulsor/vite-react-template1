import { test } from "node:test";
import assert from "node:assert/strict";
import { lookOf, SECTIONS } from "./look.js";

test("no design keeps every section in the default order", () => {
  const look = lookOf(null);
  assert.deepEqual(look.order, SECTIONS.map(([k]) => k));
  assert.deepEqual(look.hidden, []);
  assert.equal(look.fonts, null);
});

test("a saved order comes first and sections added later still show at the end", () => {
  assert.deepEqual(lookOf({ order: ["events", "story"] }).order, ["events", "story", "families", "gallery", "rsvp"]);
});

test("unknown section names in a saved order are dropped", () => {
  assert.deepEqual(lookOf({ order: ["events", "nonsense"] }).order, ["events", "story", "families", "gallery", "rsvp"]);
});

test("hidden sections, headings, fonts and colours pass through", () => {
  const look = lookOf({ hidden: ["story"], headings: { events: "Shubh Muhurat" }, fonts: ["Yatra One", "Hind"], colours: { accent: "#ff0000" } });
  assert.deepEqual(look.hidden, ["story"]);
  assert.equal(look.headings.events, "Shubh Muhurat");
  assert.deepEqual(look.fonts, ["Yatra One", "Hind"]);
  assert.equal(look.colours.accent, "#ff0000");
});

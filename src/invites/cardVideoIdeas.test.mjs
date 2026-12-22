import { test } from "node:test";
import assert from "node:assert/strict";
import { captionIdeas, nextStart } from "./cardVideoIdeas.js";

const inv = { brideName: "Ananya Mehta", groomName: "Kabir Malhotra", events: [{ type: "HALDI", startsAt: "2027-01-21T04:30:00Z" }, { type: "WEDDING", startsAt: "2027-01-22T13:30:00Z" }] };

test("ideas use first names and the wedding's own date", () => {
  const texts = captionIdeas(inv).map((i) => i.text);
  assert.deepEqual(texts, ["You're invited", "Ananya weds Kabir", "Save the date · 22 January", "We can't wait to celebrate with you"]);
});

test("an idea already on the video is not offered again, and a card without names gets no names line", () => {
  assert.ok(!captionIdeas(inv, [{ text: "You're invited" }]).some((i) => i.text === "You're invited"));
  assert.deepEqual(captionIdeas({ events: [] }).map((i) => i.text), ["You're invited", "We can't wait to celebrate with you"]);
});

test("a new caption starts a second after the last one ends", () => {
  assert.equal(nextStart([]), 0.5);
  assert.equal(nextStart([{ at: 2, for: 3 }, { at: 8, for: 2 }]), 11);
});

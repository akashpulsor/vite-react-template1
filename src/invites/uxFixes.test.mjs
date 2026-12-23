import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { unlockedTab } from "./price.js";
import { cardName } from "./sampleFill.js";

const studio = readFileSync(new URL("./InviteStudio.jsx", import.meta.url), "utf8");

test("a move up opens what it unlocked", () => {
  assert.equal(unlockedTab("VIDEO_MUSIC"), "music");
  assert.equal(unlockedTab("VIDEO"), "cardvideo");
  assert.equal(unlockedTab("GUESTS"), "guests");
  assert.match(studio, /if \(purpose === "UPGRADE"\) goTo\(unlockedTab\(chosenPlan\)\)/);
  assert.match(studio, /planIncludes\(inv\.plan, "VIDEO_MUSIC"\) && <button.*goTo\("music"\)/);
});

test("unnamed drafts are told apart on the home list", () => {
  assert.equal(cardName({}), "Not named yet");
  assert.equal(cardName({ brideName: "  ", groomName: "" }), "Not named yet");
  assert.equal(cardName({ brideName: "Meera" }), "Meera & Groom");
  assert.equal(cardName({ brideName: "Meera", groomName: "Arjun" }), "Meera & Arjun");
  assert.match(studio, /<b>\{cardName\(i\)\}<\/b>/);
  assert.match(studio, /i\.status === "DRAFT" && i\.updatedAt && `edited /);
});

test("one 'Add N details' box at a time on the publish step", () => {
  assert.match(studio, /\{tab !== "publish" && <MissingList missing=\{missing\} goTo=\{goTo\} \/>\}/);
});

test("a card that fails to load offers a retry instead of spinning forever", () => {
  assert.match(studio, /api\.get\(id\)\.then\(setInv\)\.catch\(\(\) => setLoadFailed\(true\)\)/);
  assert.match(studio, /if \(!inv && loadFailed\)/);
});

test("phones keep the next step stuck to the bottom of the screen", () => {
  const css = readFileSync(new URL("./invites.css", import.meta.url), "utf8");
  assert.match(css, /\.st-app \.st-next \{ position: sticky; bottom: calc\(12px/);
});

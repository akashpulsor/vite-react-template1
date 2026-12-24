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

test("one 'Add N details' box at a time on the publish step, and none over the card editor", () => {
  assert.match(studio, /\{tab !== "publish" && !cardEdit && <MissingList missing=\{missing\} goTo=\{goTo\} \/>\}/);
});

test("a card that fails to load offers a retry instead of spinning forever", () => {
  assert.match(studio, /api\.get\(id\)\.then\(setInv\)\.catch\(\(\) => setLoadFailed\(true\)\)/);
  assert.match(studio, /if \(!inv && loadFailed\)/);
});

test("a cart-bar at the bottom: what's left in one tap, then the next step", () => {
  const css = readFileSync(new URL("./invites.css", import.meta.url), "utf8");
  assert.match(css, /\.st-stepbar \{ position: sticky; bottom: calc\(12px/);
  assert.match(studio, /<StepBar inv=\{inv\} missing=\{missing\} next=\{next\} tab=\{tab\} goTo=\{goTo\} \/>/);
  assert.match(studio, /\{missing\.length\} left to add/);
  assert.match(studio, /Your card is ready ✓/);
});

test("fewer steps: the look is customised inside Design, not a tab of its own", () => {
  assert.doesNotMatch(studio, /\["compose", "Compose look"\]/);
  assert.match(studio, /<summary>Customise the look: fonts, headings, sections<\/summary>\s*<ComposeTab /);
});

test("a free card asks the publisher's name, WhatsApp and relation before it goes live", () => {
  assert.match(studio, /: !account\.name\?\.trim\(\) \|\| !account\.relation\s*\? <AboutYou account=\{account\} onSaved=\{onSignedIn\} \/>/);
  assert.match(studio, /api\.updateMe\(name\.trim\(\), phone\.trim\(\), relation\)/);
  assert.match(studio, /disabled=\{busy \|\| !relation \|\| !name\.trim\(\)\}>Save my invitation/);
  const apiSrc = readFileSync(new URL("./inviteApi.js", import.meta.url), "utf8");
  assert.match(apiSrc, /updateMe: \(name, phone, relation\) =>/);
});

test("card as video: the download is below the video; the video shows nothing to tap; one bottom bar", () => {
  const css = readFileSync(new URL("./invites.css", import.meta.url), "utf8");
  assert.match(css, /\.st-cv-make a\.st-primary \{ display: inline-block; margin-top: 12px;/);
  assert.match(css, /\.inv-recording \.inv-env-tap, \.inv-recording \.inv-map/);
  assert.match(css, /body:has\(\.st-stepbar\) \.st-help-fab \{ display: none; \}/);
  const view = readFileSync(new URL("./InviteView.jsx", import.meta.url), "utf8");
  assert.match(view, /\$\{recording \? " inv-recording" : ""\}/);
  assert.match(studio, /st-stepbar\$\{info \? "" : " st-stepbar-bare"\}/);
});

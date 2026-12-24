import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CARD_PARTS, cardPartOf, focusField } from "./cardTap.js";

const view = readFileSync(new URL("./InviteView.jsx", import.meta.url), "utf8");
const studio = readFileSync(new URL("./InviteStudio.jsx", import.meta.url), "utf8");

// A tapped node inside an element marked data-edit=<part>.
const tapped = (part) => ({ closest: (sel) => (sel === "[data-edit]" && part ? { getAttribute: () => part } : null) });

test("a tap on a part of the card names the step that changes it", () => {
  assert.equal(cardPartOf(tapped("names")), "names");
  assert.equal(cardPartOf(tapped("events")), "events");
  assert.deepEqual(CARD_PARTS.names, { tab: "couple", field: "brideName" });
  assert.equal(CARD_PARTS.photos.tab, "photos");
});

test("taps outside a part (RSVP, music, nothing) and unknown parts do nothing", () => {
  assert.equal(cardPartOf(tapped(null)), null);
  assert.equal(cardPartOf(tapped("rsvp")), null);
  assert.equal(cardPartOf(null), null);
  assert.equal(cardPartOf({}), null);
});

test("the field opens in view with the cursor in it", () => {
  const calls = [];
  const input = { focus: (o) => calls.push(["focus", o]) };
  const classes = new Set();
  const el = {
    scrollIntoView: (o) => calls.push(["scroll", o.block]),
    matches: () => false,
    querySelector: () => input,
    classList: { add: (c) => classes.add(c), remove: (c) => classes.delete(c) },
  };
  const root = { querySelector: (sel) => (sel === '.st-tab-body [data-field="family"]' ? el : null) };
  assert.equal(focusField("family", root), true);
  assert.deepEqual(calls, [["scroll", "center"], ["focus", { preventScroll: true }]]);
  assert.ok(classes.has("st-flash-field"));
  assert.equal(focusField("missing", root), false);
});

test("every part on the card has its field in the studio's forms", () => {
  for (const [part, { field }] of Object.entries(CARD_PARTS)) {
    assert.ok(view.includes(`ed("${part}")`) || view.includes(`part="${part}"`), `card marks ${part}`);
    assert.ok(studio.includes(`data-field="${field}"`), `studio has field ${field}`);
  }
});

test("only the studio preview is tappable: a live card carries no edit marks", () => {
  assert.match(view, /const ed = \(part\) => \(preview \? \{ "data-edit": part \} : \{\}\);/);
  assert.match(studio, /onClickCapture=\{editFromCard\}/);
  assert.match(studio, /Tap anything on the card to change it/);
  assert.match(studio, /studioStep\("card_tap"/);
});

test("the guest list says it stays private", () => {
  assert.match(studio, /Only you see this list\. It never shows on the card/);
});

test("on the first screen a tap on the card goes to the names or the date", () => {
  const quick = readFileSync(new URL("./QuickStart.jsx", import.meta.url), "utf8");
  assert.match(quick, /onClickCapture=\{editFromCard\}/);
  assert.match(quick, /part === "events" \? dateRef\.current/);
  assert.match(quick, /ref=\{dateRef\}/);
});

import test from "node:test";
import assert from "node:assert/strict";
import { promoFor, showsOurPromotions } from "./promotions.js";

test("only a published free card shows our stamp and promotions", () => {
  assert.equal(showsOurPromotions({ plan: "FREE", handle: "meera-weds-arun" }), true);
  assert.equal(showsOurPromotions({ plan: "LINK", handle: "meera-weds-arun" }), false);
  assert.equal(showsOurPromotions({ plan: "GUESTS", handle: "meera-weds-arun" }), false);
  assert.equal(showsOurPromotions({ plan: "FREE", handle: "demo" }), false);
  assert.equal(showsOurPromotions({ plan: "FREE", handle: "x" }, { recording: true }), false);
  assert.equal(showsOurPromotions({ plan: "FREE", handle: "x" }, { preview: true }), false);
});

test("a card shows the same promotion every time", () => {
  assert.deepEqual(promoFor("meera-weds-arun"), promoFor("meera-weds-arun"));
  assert.ok(promoFor("").href.startsWith("https://dalaillama.in/"));
});

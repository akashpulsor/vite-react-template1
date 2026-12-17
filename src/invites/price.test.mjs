import test from "node:test";
import assert from "node:assert/strict";
import { launchOn, priceNow, riseNote, PRICE_RISES_AT } from "./price.js";

test("until 31 Dec the card is ₹1,999 and says it rises to ₹2,500", () => {
  const now = Date.parse("2026-12-17T10:00:00Z");
  assert.equal(launchOn(now), true);
  assert.equal(priceNow("LINK", now), 1999);
  assert.equal(priceNow("GUESTS", now), 2999);
  assert.equal(riseNote("LINK", now), "₹2,500 from 1 Jan");
});

test("from 1 Jan the card costs ₹2,500 and the launch wording goes", () => {
  assert.equal(launchOn(PRICE_RISES_AT), false);
  assert.equal(priceNow("LINK", PRICE_RISES_AT), 2500);
  assert.equal(priceNow("GUESTS", PRICE_RISES_AT), 3500);
  assert.equal(riseNote("LINK", PRICE_RISES_AT), "");
});

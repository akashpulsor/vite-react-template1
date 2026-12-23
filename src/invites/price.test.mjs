import test from "node:test";
import assert from "node:assert/strict";
import { launchOn, planIncludes, priceNow, riseNote, PRICE_RISES_AT, PLANS } from "./price.js";

test("launch prices till 14 Jan: card + guests ₹1,499, card video ₹1,999, with an AI song ₹2,499", () => {
  const now = Date.parse("2026-12-23T10:00:00Z");
  assert.equal(launchOn(now), true);
  assert.equal(priceNow("GUESTS", now), 1499);
  assert.equal(priceNow("VIDEO", now), 1999);
  assert.equal(priceNow("VIDEO_MUSIC", now), 2499);
  assert.equal(riseNote("GUESTS", now), "₹1,999 from 15 Jan");
});

test("from 15 Jan each plan costs ₹500 more, and no rise note is shown", () => {
  assert.equal(launchOn(PRICE_RISES_AT), false);
  assert.equal(priceNow("GUESTS", PRICE_RISES_AT), 1999);
  assert.equal(priceNow("VIDEO", PRICE_RISES_AT), 2499);
  assert.equal(priceNow("VIDEO_MUSIC", PRICE_RISES_AT), 2999);
  assert.equal(riseNote("VIDEO", PRICE_RISES_AT), "");
});

test("plans go up in order; an earlier link-only card has no guest management yet", () => {
  assert.deepEqual(PLANS.map((p) => p.code), ["GUESTS", "VIDEO", "VIDEO_MUSIC"]);
  assert.equal(planIncludes("VIDEO_MUSIC", "VIDEO"), true);
  assert.equal(planIncludes("VIDEO", "VIDEO_MUSIC"), false);
  assert.equal(planIncludes("FREE", "GUESTS"), false);
  assert.equal(planIncludes("LINK", "GUESTS"), false);
  assert.equal(planIncludes(null, "GUESTS"), false);
});

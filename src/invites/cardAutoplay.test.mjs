import { test } from "node:test";
import assert from "node:assert/strict";
import { SCROLL_FROM_MS, END_HOLD_MS, scrollMs, totalMs, scrollAt, cleanCaptions, captionsAt, MAX_CAPTIONS } from "./cardAutoplay.js";

test("a short card still scrolls for 14 s, a very long one stops at 40 s", () => {
  assert.equal(scrollMs(900, 960), 14000);
  assert.equal(scrollMs(100000, 960), 40000);
  assert.equal(totalMs(4281, 960), SCROLL_FROM_MS + scrollMs(4281, 960) + END_HOLD_MS);
});

test("the page stays at the top until the scroll starts and ends at the bottom", () => {
  assert.equal(scrollAt(0, 4000, 960), 0);
  assert.equal(scrollAt(SCROLL_FROM_MS, 4000, 960), 0);
  assert.equal(scrollAt(SCROLL_FROM_MS + scrollMs(4000, 960), 4000, 960), 3040);
  const mid = scrollAt(SCROLL_FROM_MS + scrollMs(4000, 960) / 2, 4000, 960);
  assert.ok(mid > 1400 && mid < 1640, `mid ${mid}`);
});

test("captions are trimmed, bounded and capped", () => {
  const many = Array.from({ length: 9 }, (_, i) => ({ text: ` line ${i} `, at: i, for: 2 }));
  assert.equal(cleanCaptions(many).length, MAX_CAPTIONS);
  assert.deepEqual(cleanCaptions([{ text: "x".repeat(90), at: -4, for: 99 }])[0], { text: "x".repeat(70), at: 0, for: 10 });
  assert.deepEqual(cleanCaptions([{ text: "   ", at: 1 }]), []);
});

test("a caption shows from its start for its length", () => {
  const caps = [{ text: "A", at: 2, for: 3 }];
  assert.equal(captionsAt(caps, 1.9).length, 0);
  assert.equal(captionsAt(caps, 2).length, 1);
  assert.equal(captionsAt(caps, 4.99).length, 1);
  assert.equal(captionsAt(caps, 5).length, 0);
});

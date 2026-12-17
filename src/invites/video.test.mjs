import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (f) => readFileSync(new URL(f, import.meta.url), "utf8");

test("the pay step sells the card with a video and sends the chosen video design", () => {
  const studio = read("./InviteStudio.jsx");
  assert.match(studio, /Card with video/);
  assert.match(studio, /api\.checkout\(inv\.id, purpose, chosenPlan, chosenHandle, purpose === "CARD" \? videoCode : null\)/);
  assert.match(studio, /Pay \{rupees\(planPrice\(plan\) \+ videoPrice\)\}/);
  assert.match(read("./inviteApi.js"), /body: \{ purpose, plan, handle, videoTemplate \}/);
});

test("a card with a video plays it at the top and lets guests save it", () => {
  const view = read("./InviteView.jsx");
  assert.match(view, /invite\.video\?\.url && \(/);
  assert.match(view, /<video src=\{invite\.video\.url\}[^>]*playsInline/);
});

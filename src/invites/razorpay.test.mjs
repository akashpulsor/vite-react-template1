import test from "node:test";
import assert from "node:assert/strict";
import { usesLocalStandIn } from "./razorpay.js";

test("only a dev build with the local stand-in's key skips Razorpay", () => {
  assert.equal(usesLocalStandIn({ DEV: true }, "rzp_e2e_local"), true);
  assert.equal(usesLocalStandIn({ DEV: false, PROD: true }, "rzp_e2e_local"), false);
  assert.equal(usesLocalStandIn(undefined, "rzp_e2e_local"), false);
  assert.equal(usesLocalStandIn({ DEV: true }, "rzp_live_abc"), false);
});

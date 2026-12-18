import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { clarityName } from "./funnel.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("a tab's step names the tab in Clarity, so each tab can be filtered on", () => {
  assert.equal(clarityName("tab", { tab: "publish" }), "studio_tab_publish");
  assert.equal(clarityName("card_started", { template: "royal" }), "studio_card_started");
});

test("every step of the funnel is reported from the studio", () => {
  const studio = read("./InviteStudio.jsx");
  for (const step of ["open", "design_view", "card_started", "tab", "preview", "published", "account_saved"]) {
    assert.match(studio, new RegExp(`studioStep\\("${step}"`), step);
  }
  const pay = read("./razorpay.js");
  assert.match(pay, /studioStep\("checkout_open"/);
  assert.match(pay, /studioPaid\(/);
  assert.match(pay, /studioStep\("checkout_closed"\)/);
  assert.match(read("./funnel.js"), /trackEvent\("purchase", \{[^}]*value, currency: "INR"/);
});

test("the card's content and the sign-in forms are masked in recordings; steps and buttons are not", () => {
  const studio = read("./InviteStudio.jsx");
  assert.match(studio, /<div className="st-editor" data-clarity-mask="true">/);
  assert.match(studio, /<nav className="st-tabs" data-clarity-unmask="true">/);
  const maskedForms = studio.split("\n").filter((line) => /<form /.test(line) && line.includes('data-clarity-mask="true"'));
  assert.equal(maskedForms.length, 5);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { clarityName, lastStudioStep, studioStep } from "./funnel.js";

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
  assert.match(studio, /<div className=\{`st-editor\$\{tab === "cardvideo" \? " st-wide" : ""\}`\} data-clarity-mask="true">/);
  assert.match(studio, /<nav className="st-tabs" data-clarity-unmask="true">/);
  const maskedForms = studio.split("\n").filter((line) => /<form /.test(line) && line.includes('data-clarity-mask="true"'));
  assert.equal(maskedForms.length, 5);
});

test("leaving is tagged with the step they were on, and help steps don't move that step", async () => {
  const funnel = await import("./funnel.js");
  funnel.studioStep("design_view", { template: "royal" });
  funnel.studioStep("tab", { tab: "couple" });
  funnel.studioStep("help_offered", { why: "idle" });
  assert.equal(funnel.lastStudioStep(), "tab_couple");
  assert.equal(funnel.leftName(funnel.lastStudioStep()), "studio_left_tab_couple");
  assert.equal(funnel.leftName(""), "studio_left_start");
});

test("the studio reports browsing, colours, closing, saving and leaving", () => {
  const studio = read("./InviteStudio.jsx");
  for (const step of ["design_colour", "design_close", "saved"]) assert.match(studio, new RegExp(`studioStep\\("${step}"`), step);
  assert.match(studio, /studioStep\("design_view", \{ template: next\.code, how:/);
  assert.match(studio, /watchLeaving\(\);/);
  const help = read("./HelpAsk.jsx");
  for (const step of ["help_offered", "help_open", "help_sent", "help_dismissed", "help_whatsapp"]) assert.match(help, new RegExp(`studioStep\\("${step}"`), step);
  assert.match(help, /<form onSubmit=\{send\} data-clarity-mask="true">/);
});

test("an exit answer is not a step: the step they left at stays", () => {
  studioStep("tab", { tab: "events" });
  studioStep("exit_kharmas");
  assert.equal(lastStudioStep(), "tab_events");
});

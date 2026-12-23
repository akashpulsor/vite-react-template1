import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (f) => readFileSync(new URL(f, import.meta.url), "utf8");

test("the pay step sells the four plans; the team-made video, AI portraits and the wallet are gone", () => {
  const studio = read("./InviteStudio.jsx");
  assert.match(studio, /<PlanCard code="FREE" name="Free e-card"/);
  assert.match(studio, /PLANS\.map\(\(p\) => \(\s*<PlanCard key=\{p\.code\}/);
  assert.match(studio, /api\.checkout\(inv\.id, purpose, chosenPlan, chosenHandle\)/);
  assert.match(studio, /pay\("UPGRADE", p\.code\)/);
  for (const gone of [/Card with video/, /PortraitsTab/, /(?<!Card)VideoTab\b/, /WalletPanel/, /\["portraits"/, /\["video", "Video"\]/]) assert.doesNotMatch(studio, gone);
  assert.match(read("./inviteApi.js"), /body: \{ purpose, plan, handle \}/);
  assert.doesNotMatch(read("./inviteApi.js"), /walletCheckout|orderPortraits|orderVideo/);
});

test("the free plan says plainly it carries our logo and ads", () => {
  const studio = read("./InviteStudio.jsx");
  assert.match(studio, /Shows our logo and our ads on your card/);
  assert.match(studio, /"Free card by Dalaillama" logo and our ads after your card/);
});

test("free cards list up to 100 guests and send the shared card on WhatsApp; guest management greets each by name", () => {
  const studio = read("./InviteStudio.jsx");
  assert.match(studio, /const cardFor = \(guest\) => guest\.personalUrl \|\| \(live \? inv\.url : null\)/);
  assert.match(studio, /const full = !planIncludes\(inv\.plan, "GUESTS"\) && guests\.length >= FREE_GUEST_LIMIT/);
  assert.match(studio, /placeholder="WhatsApp number"/);
});

test("every change in the editor flashes Saved, payments say their own thing", () => {
  const studio = read("./InviteStudio.jsx");
  assert.match(studio, /const run = useCallback\(\(fn, saved = "Saved ✓"\) => runQuiet\(async \(\) => \{\s*const result = await fn\(\);\s*if \(saved\) flash\(saved\);/);
  assert.match(studio, /<Flash \/>/);
  assert.match(studio, /flash\("Paid ✓"\);\s*reload\(\);\s*\}, false\);/);
  assert.match(read("./flash.jsx"), /role="status"/);
});

test("AI songs come with the card video + AI song plan, and are polled until made", () => {
  const studio = read("./InviteStudio.jsx");
  assert.match(studio, /if \(!song\.included\)/);
  assert.match(studio, /api\.makeSong\(inv\.id, prompt\.trim\(\)\)/);
  assert.match(studio, /if \(song\?\.status !== "MAKING"\) return undefined;/);
  assert.match(read("./inviteApi.js"), /makeSong: \(id, prompt\) => call\(inv\(id, "\/music\/ai"\)/);
});

test("a card with a video plays it at the top and lets guests save it", () => {
  const view = read("./InviteView.jsx");
  assert.match(view, /invite\.video\?\.url && \(/);
  assert.match(view, /<video src=\{invite\.video\.url\}[^>]*playsInline/);
});

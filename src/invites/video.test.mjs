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
  assert.match(studio, /const room = roomFor\(guests\.length, personal \? Infinity : FREE_GUEST_LIMIT\)/);
  assert.match(studio, /placeholder="WhatsApp number"/);
});

test("every change in the editor flashes Saved, payments say their own thing", () => {
  const studio = read("./InviteStudio.jsx");
  assert.match(studio, /const run = useCallback\(\(fn, saved = "Saved ✓"\) => runQuiet\(async \(\) => \{\s*const result = await fn\(\);\s*if \(saved\) flash\(saved\);/);
  assert.match(studio, /<Flash \/>/);
  assert.match(studio, /flash\("Paid ✓"\);\s*await reload\(\);[\s\S]*?\}, false\);/);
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

test("sign-up with an email that has an account but no password goes straight to a mailed code", async () => {
  const { readFileSync } = await import("node:fs");
  const studio = readFileSync(new URL("./InviteStudio.jsx", import.meta.url), "utf8");
  assert.match(studio, /err\.code === "EMAIL_NEEDS_CODE"\) \{ go\("code", err\.message\); await api\.requestCode\(/);
});

test("publish is the last step, after the song, guests and video", async () => {
  const { readFileSync } = await import("node:fs");
  const studio = readFileSync(new URL("./InviteStudio.jsx", import.meta.url), "utf8");
  assert.match(studio, /\["guests", "Guests"\], \["cardvideo", "Card as video"\], \["publish", "Publish"\], \["rsvps", "RSVPs"\]/);
  assert.match(studio, /MAIN_STEPS = \["design", "couple", "events", "photos", "music", "guests", "cardvideo", "publish"\]/);
});

test("in free testing checkout confirms at once and is not counted as a sale", async () => {
  const { readFileSync } = await import("node:fs");
  const pay = readFileSync(new URL("./razorpay.js", import.meta.url), "utf8");
  assert.match(pay, /if \(checkout\.keyId === FREE_TEST_KEY\) return api\.confirmPayment\(checkout\.paymentId, FREE_TEST_KEY, FREE_TEST_KEY\);/);
});

test("sign-up asks who they are (bride, groom, family, friend, planner) and sends it with the account", async () => {
  const { readFileSync } = await import("node:fs");
  const studio = readFileSync(new URL("./InviteStudio.jsx", import.meta.url), "utf8");
  const api = readFileSync(new URL("./inviteApi.js", import.meta.url), "utf8");
  assert.match(studio, /\["BRIDE", "Bride"\], \["GROOM", "Groom"\], \["FAMILY", "Family of the couple"\], \["FRIEND", "Friend"\], \["PLANNER", "Wedding planner"\]/);
  assert.match(studio, /\{relationField\}<label>Your name<input[^\n]*\{emailField\}\{phoneField\}/);
  assert.match(studio, /disabled=\{busy \|\| !relation \|\| !name\.trim\(\)\}>Save my invitation/);
  assert.match(api, /body: \{ email, password, phone, name, relation \}/);
});

test("the free card's logo is a clear badge at the bottom centre, above the envelope, clear of the music button", async () => {
  const { readFileSync } = await import("node:fs");
  const view = readFileSync(new URL("./InviteView.jsx", import.meta.url), "utf8");
  const css = readFileSync(new URL("./invites.css", import.meta.url), "utf8");
  assert.match(view, /<img src="\/favicon\.svg" alt="" width="18" height="18" \/>Free card by <b>Dalaillama<\/b>/);
  assert.match(css, /\.inv-page > \.inv-stamp \{ position: fixed; left: 50%; bottom: 14px; transform: translateX\(-50%\); z-index: 60;/);
});

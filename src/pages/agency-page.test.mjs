import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const app = read("../App.jsx");
const page = read("./AiVideoAgency.jsx");

test("/ai-video-ad-agency routes to the agency page, with its own title", () => {
  assert.match(app, /pathname === "\/ai-video-ad-agency"[^\n]*page: "agency"/);
  assert.match(app, /route\.page === "agency" && <AiVideoAgency \/>/);
  assert.match(app, /path: "\/ai-video-ad-agency"/);
});

test("agency page requests use the shared form, so the Google Ads conversion still fires", () => {
  assert.match(page, /requestVideo\(\{ source: "agency_page" \}\)/);
  assert.match(page, /data-ga-event="whatsapp_click"/);
  assert.match(page, /data-ga-event="call_click"/);
});

test("/wedding-invitation-video routes to the wedding page at the card price, posting to its own endpoint", () => {
  const wedding = read("./WeddingInvite.jsx");
  assert.match(app, /pathname === "\/wedding-invitation-video"[^\n]*page: "wedding"/);
  assert.match(wedding, /WEDDING_PRICE = inr\(priceNow\("LINK"\)\)/);
  assert.match(wedding, /fetch\("\/api\/wedding-requests"/);
  assert.match(wedding, /trackEvent\("inquiry_submit_success"/);
  assert.match(read("../worker.js"), /\/api\/wedding-requests/);
});

test("wedding page sells an invitation at the couple's own link, made by a creator, not a video", () => {
  const wedding = read("./WeddingInvite.jsx");
  assert.match(wedding, /"Request my invitation"/); // the request form's button
  // The main call to action: make it in the studio, no sign-up, pay to publish.
  assert.match(wedding, /href="\/invite-studio"[^>]*data-ga-cta-text="Create my invitation"/);
  assert.match(wedding, /link with your names/);
  assert.match(wedding, /creator profile/);
  assert.doesNotMatch(wedding, /Request my (invitation )?video/);
});

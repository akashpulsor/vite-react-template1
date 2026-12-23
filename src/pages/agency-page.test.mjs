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
  assert.match(wedding, /WEDDING_PRICE = inr\(priceNow\("GUESTS"\)\)/);
  assert.match(wedding, /fetch\("\/api\/wedding-requests"/);
  assert.match(wedding, /trackEvent\("inquiry_submit_success"/);
  assert.match(read("../worker.js"), /\/api\/wedding-requests/);
});

test("wedding page leads with the invitation video and still sells the card alone", () => {
  const wedding = read("./WeddingInvite.jsx");
  assert.match(wedding, /"Request my invitation"/); // the request form's button
  // Both ways into the studio: the card with video (picked at the pay step) and the card alone.
  assert.match(wedding, /sessionStorage\.setItem\(WANT_VIDEO_KEY, "1"\)/);
  assert.match(wedding, /data-ga-cta-text="Get my invitation video"/);
  assert.match(wedding, /href="\/invite-studio"[\s\S]{0,200}data-ga-cta-text="Create my invitation"/);
  assert.match(wedding, /WEDDING_VIDEO_PRICE = inr\(priceNow\("VIDEO"\)\)/);
  assert.match(wedding, /WEDDING_VIDEO_MUSIC_PRICE = inr\(priceNow\("VIDEO_MUSIC"\)\)/);
  assert.match(wedding, /link with your names/);
  // Sample videos are labelled when the people in them are AI-made.
  assert.match(read("./weddingVideos.js"), /the people are AI-generated/);
});

test("wedding page hero leads with making and publishing the card free", () => {
  const wedding = read("./WeddingInvite.jsx");
  assert.match(wedding, /title: "Make your wedding invitation free, and publish it free\."/);
  assert.match(wedding, /\{createButton\("wedding_hero", "Make my invitation free"\)\}/);
  assert.match(wedding, /videoButton\("wedding_hero_video", "creator-secondary hero-button"\)/);
  assert.match(wedding, /Make it and publish it free · Sign up only when you publish<\/p>/);
});

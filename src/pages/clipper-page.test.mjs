import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CLIPPER_PATH, isClipperGuide } from "../clipper.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const app = read("../App.jsx");

test("/ai-shorts-clipper routes to the Clipper page with its own title, and the Worker takes its waitlist", () => {
  assert.equal(CLIPPER_PATH, "/ai-shorts-clipper");
  assert.match(app, /pathname === CLIPPER_PATH[^\n]*page: "clipper"/);
  assert.match(app, /route\.page === "clipper" && <ShortsClipper \/>/);
  assert.match(read("./WaitlistForm.jsx"), /fetch\("\/api\/waitlist"/);
  assert.match(read("../worker.js"), /\/api\/waitlist/);
});

test("one promise only: no network offer on the page; the waitlist asks what they'd clip and an email; the guides are linked", () => {
  const page = read("./ShortsClipper.jsx");
  assert.doesNotMatch(page, /network/i);
  assert.match(page, /ClipperWaitlistForm as WaitlistForm/);
  assert.match(page, /CLIPPER_READING\.map/);
  assert.match(page, /href=\{`\/blog\/\$\{slug\}`\}/);
  const form = read("./WaitlistForm.jsx");
  assert.match(form, /What would you clip\?/);
  assert.match(form, /type="email".*required \/>/);
  assert.match(form, /<span>WhatsApp <small>\(optional\)/);
});

test("the repurposing and Shorts guides send readers to the waitlist; wedding guides don't", () => {
  for (const slug of ["turn-live-stream-into-shorts", "content-repurposing-workflow", "best-video-repurposing-tool", "ai-video-editing-newsrooms", "youtube-shorts-hooks"]) {
    assert.equal(isClipperGuide(slug), true, slug);
  }
  for (const slug of ["digital-kankotri", "wedding-invitation-maker-india", "ai-wedding-video", "video-production-checklist"]) {
    assert.equal(isClipperGuide(slug), false, slug);
  }
  assert.match(read("./BlogPost.jsx"), /isClipperGuide\(post\.slug\) && <ClipperBanner \/>/);
});

test("/free-wedding-invitation-maker is its own page, in the sitemap, linked from the wedding page", () => {
  assert.match(app, /pathname === "\/free-wedding-invitation-maker"[^\n]*focus: "free"/);
  assert.match(app, /path: "\/free-wedding-invitation-maker"/);
  assert.match(read("./WeddingInvite.jsx"), /\["\/free-wedding-invitation-maker", "Free wedding invitation maker"/);
  const prerender = read("../../scripts/prerender-blog.mjs");
  assert.match(prerender, /loc: "\/free-wedding-invitation-maker"/);
  assert.match(prerender, /loc: CLIPPER_PATH/);
});

test("the hero plays the workflow as a prototype film of the product screens: upload, preparing, 4 best clips, vertical editor, finished Shorts", () => {
  const film = read("./ClipperFilm.jsx");
  assert.match(read("./ShortsClipper.jsx"), /<ClipperFilm \/>/);
  for (const beat of ["Drop your video here", "Preparing your video", "Your 4 best clips are ready", "Make short", "Speaker focus", "3 shorts ready to post"]) assert.ok(film.includes(beat), beat);
  assert.match(film, /prefers-reduced-motion: reduce/);
  assert.match(film, /IntersectionObserver/); // stops drawing when scrolled away
});

test("the two network posts end with the 'network before Clipper?' poll, and Clipper shows them with credited photos", async () => {
  const { NETWORK_POSTS, CLIPPER_STORIES } = await import("../clipper.js");
  assert.match(read("./BlogPost.jsx"), /NETWORK_POSTS\.has\(post\.slug\) \? <NetworkPoll/);
  assert.match(read("./WaitlistForm.jsx"), /Do you want the network before Clipper\?/);
  for (const slug of NETWORK_POSTS) {
    assert.ok(read(`../posts/${slug}.md`).includes(`slug: "${slug}"`), slug);
    assert.ok(CLIPPER_STORIES.some((story) => story.slug === slug && /wikimedia\.org/.test(story.img) && story.credit), slug);
  }
});

test("the free maker page says what the free plan really gives, in the first paint too, with FAQ and free-offer schema", async () => {
  const { FREE_FAQS, FREE_LANGUAGES, FREE_MAKER_SEO, FREE_POINTS } = await import("../freeMaker.js");
  assert.equal(FREE_LANGUAGES.length, 11);
  assert.match(FREE_MAKER_SEO.title, /^Free Wedding Invitation Maker/);
  assert.ok(FREE_FAQS.some(([q, a]) => /watermark/i.test(q) && /logo/.test(a)), "honest about the logo on the free card");
  assert.ok(FREE_POINTS.some(([t]) => /11 languages/.test(t)));
  const prerender = read("../../scripts/prerender-blog.mjs");
  assert.match(prerender, /focus === "free" \? renderFreeExtras\(\)/);
  assert.match(prerender, /"@type": "FAQPage",\n\s+mainEntity: FREE_FAQS/);
  assert.match(prerender, /offers: \{ "@type": "Offer", price: "0", priceCurrency: "INR" \}/);
  assert.doesNotMatch(prerender, /₹2,999/);
  assert.match(app, /title: FREE_MAKER_SEO\.title/);
});

test("the wedding pages show this season's real proof (cards started, families) in the app and the first paint", async () => {
  const { SEASON_PROOF, seasonProofLine } = await import("../freeMaker.js");
  assert.ok(SEASON_PROOF.cards >= SEASON_PROOF.families && SEASON_PROOF.families > 0);
  assert.match(seasonProofLine(), /families have started \d+ wedding cards/);
  assert.match(read("./WeddingInvite.jsx"), /Trusted this season:<\/b> \{seasonProofLine\(\)\}/);
  assert.match(read("../../scripts/prerender-blog.mjs"), /Trusted this season:<\/b> \$\{escapeHtml\(seasonProofLine\(\)\)\}/);
});

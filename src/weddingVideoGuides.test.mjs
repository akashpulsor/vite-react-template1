import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { guideSteps, weddingVideoGuidePath, weddingVideoGuideStructuredData, weddingVideoGuides } from "./weddingVideoGuides.js";

const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

test("each wedding video guide shows five steps, its own scenes, and frames that exist", () => {
  for (const guide of weddingVideoGuides) {
    const steps = guideSteps(guide);
    assert.equal(steps.length, 5, guide.slug);
    for (const [name] of guide.scenes) assert.ok(steps[1].body.includes(name), `${guide.slug}: ${name}`);
    for (const img of steps.flatMap((s) => s.images)) assert.ok(existsSync(new URL(`../public${img.src}`, import.meta.url)), img.src);
  }
});

test("guides carry no rupee prices, since the launch price changes on 1 Jan", () => {
  assert.doesNotMatch(read("./weddingVideoGuides.js"), /₹\s?\d/);
});

test("the Bengali guide names Bengali rituals and says the sample is not a Bengali wedding", () => {
  const bengali = weddingVideoGuides.find((g) => g.slug === "bengali-wedding-invitation-video");
  assert.deepEqual(bengali.scenes.map(([n]) => n).filter((n) => ["Gaye holud", "Shubho drishti", "Sindoor daan"].includes(n)).length, 3);
  assert.match(bengali.sampleNote, /North Indian/);
});

test("guides are routed, prerendered, in the sitemap and linked from the wedding page", () => {
  const app = read("./App.jsx");
  const prerender = read("../scripts/prerender-blog.mjs");
  const sitemap = read("../public/sitemap.xml");
  const wedding = read("./pages/WeddingInvite.jsx");
  assert.match(app, /page: "weddingGuide"/);
  assert.match(prerender, /renderWeddingVideoGuide\(guide\)/);
  for (const guide of weddingVideoGuides) {
    const p = weddingVideoGuidePath(guide);
    assert.ok(sitemap.includes(`https://dalaillama.in${p}<`), p);
    assert.ok(wedding.includes(`"${p}"`), p);
  }
});

test("structured data has a HowTo with five steps, the sample video and the FAQ", () => {
  const [howTo, video, faq] = weddingVideoGuideStructuredData(weddingVideoGuides[0], "https://dalaillama.in");
  assert.equal(howTo["@type"], "HowTo");
  assert.equal(howTo.step.length, 5);
  assert.equal(video["@type"], "VideoObject");
  assert.match(video.contentUrl, /wedding-film-1\.mp4/);
  assert.equal(faq.mainEntity.length, weddingVideoGuides[0].faq.length);
});

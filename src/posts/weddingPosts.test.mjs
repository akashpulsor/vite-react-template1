import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const WEDDING_POSTS = ["wedding-invitation-website-with-rsvp", "digital-kankotri", "marathi-wedding-invitation-online",
  "wedding-e-invite", "wedding-invitation-video-with-photos", "whatsapp-wedding-invitation", "hindi-wedding-invitation-online"];

test("wedding guides send couples to the studio and never print a price that goes stale on 1 Jan", () => {
  for (const slug of WEDDING_POSTS) {
    const post = read(`./${slug}.md`);
    assert.match(post, /\]\(\/invite-studio\)/, `${slug} links to the studio`);
    assert.doesNotMatch(post, /₹\s?\d/, `${slug} prints a price`);
    assert.doesNotMatch(post, /#request\)/, `${slug} still points at the old request form`);
  }
});

test("every wedding guide is published, listed in the sitemap and linked from the wedding page", () => {
  const index = read("./index.js");
  const sitemap = read("../../public/sitemap.xml");
  const page = read("../pages/WeddingInvite.jsx");
  for (const slug of WEDDING_POSTS) {
    assert.match(index, new RegExp(`\\./${slug}\\.md\\?raw`), `${slug} is imported`);
    assert.match(sitemap, new RegExp(`https://dalaillama.in/blog/${slug}<`), `${slug} is in the sitemap`);
    assert.match(page, new RegExp(`"/blog/${slug}"`), `${slug} is linked from the wedding page`);
  }
});

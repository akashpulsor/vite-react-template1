import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const slugs = ["how-to-hire-an-ai-video-creator", "ai-video-creator-for-brands", "ai-video-creator-or-ai-video-tool"];
const read = (slug) => readFileSync(new URL(`./posts/${slug}.md`, import.meta.url), "utf8");

test("each brand search page exists, is registered and has a matching slug", () => {
  const index = readFileSync(new URL("./posts/index.js", import.meta.url), "utf8");
  for (const slug of slugs) {
    assert.ok(existsSync(new URL(`./posts/${slug}.md`, import.meta.url)), slug);
    assert.ok(index.includes(`./${slug}.md?raw`), `${slug} registered`);
    assert.match(read(slug), new RegExp(`^slug: "${slug}"$`, "m"));
  }
});

test("related articles point at posts that exist, and internal links resolve", () => {
  const titles = new Set(slugs.map((s) => read(s).match(/^title: "(.*)"$/m)[1]));
  for (const slug of slugs) {
    const related = JSON.parse(read(slug).match(/^relatedArticles: (\[.*\])$/m)[1]);
    for (const title of related.filter((t) => t.startsWith("AI Video Creator") || t.startsWith("How to Hire") || t.startsWith("AI Content"))) {
      assert.ok(titles.has(title), `${slug} -> ${title}`);
    }
    for (const [, href] of read(slug).matchAll(/\]\((\/blog\/[^)]+)\)/g)) {
      assert.ok(existsSync(new URL(`./posts/${href.slice(6)}.md`, import.meta.url)), href);
    }
  }
});

test("the brand poll links only to pages that exist", () => {
  const poll = readFileSync(new URL("./components/BrandPoll.jsx", import.meta.url), "utf8");
  for (const [, slug] of poll.matchAll(/"\/blog\/([^"]+)"/g)) {
    assert.ok(existsSync(new URL(`./posts/${slug}.md`, import.meta.url)), slug);
  }
});

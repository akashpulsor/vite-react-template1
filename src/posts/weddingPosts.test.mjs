import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const WEDDING_POSTS = ["wedding-invitation-website-with-rsvp", "digital-kankotri", "marathi-wedding-invitation-online",
  "wedding-e-invite", "wedding-invitation-video-with-photos", "whatsapp-wedding-invitation", "hindi-wedding-invitation-online"];
// Compares other makers, so it prints their prices (never ours) and links out to them.
const COMPARISON = "wedding-invitation-maker-india";

test("wedding guides send couples to the studio and never print a price that goes stale on 1 Jan", () => {
  for (const slug of [...WEDDING_POSTS, COMPARISON]) {
    const post = read(`./${slug}.md`).replace(COMPARISON === slug ? /\|[^\n]*\|/g : /$^/, "");
    assert.match(read(`./${slug}.md`), /\]\(\/invite-studio\)/, `${slug} links to the studio`);
    assert.doesNotMatch(post, /₹\s?\d/, `${slug} prints a price`);
    assert.doesNotMatch(post, /#request\)/, `${slug} still points at the old request form`);
  }
});

test("every wedding guide is published, listed in the sitemap and linked from the wedding page", () => {
  const index = read("./index.js");
  const sitemap = read("../../public/sitemap.xml");
  const page = read("../pages/WeddingInvite.jsx");
  for (const slug of [...WEDDING_POSTS, COMPARISON]) {
    assert.match(index, new RegExp(`\\./${slug}\\.md\\?raw`), `${slug} is imported`);
    assert.match(sitemap, new RegExp(`https://dalaillama.in/blog/${slug}<`), `${slug} is in the sitemap`);
    assert.match(page, new RegExp(`"/blog/${slug}"`), `${slug} is linked from the wedding page`);
  }
});

test("the makers comparison dates its prices, never prices Dalaillama, and stays on cards", () => {
  const post = read(`./${COMPARISON}.md`);
  assert.match(post, /checked on each maker's own website on \d{1,2} \w+ 20\d\d/);
  for (const row of post.split("\n").filter((line) => line.startsWith("| [Dalaillama]"))) {
    assert.doesNotMatch(row, /₹/, "our own price goes stale on 15 Jan; the studio shows it");
  }
  // A comparison of card makers, with Dalaillama first in each table; the wedding film has its own pages.
  for (const table of post.split(/\n\| --- [^\n]*\n/).slice(1)) assert.match(table, /^\| \[Dalaillama\]/);
  assert.doesNotMatch(post, /wedding film|ai-wedding-invitation-video|wedding-film-2/i);
  const faq = post.slice(post.indexOf("## Frequently asked questions"));
  assert.match(faq, /### Can I make a wedding card online for free\?/);
});

test("links to other sites open in a new tab and pass no ranking, in the app and the prerendered page", () => {
  assert.match(read("./renderMarkdown.jsx"), /external \? \{ target: "_blank", rel: "nofollow noopener noreferrer" \}/);
  assert.match(read("../../scripts/prerender-blog.mjs"), /target="_blank" rel="nofollow noopener noreferrer"/);
});

test("no wedding guide wraps a link in bold (the renderer would print the raw markdown)", () => {
  for (const slug of [...WEDDING_POSTS, COMPARISON]) {
    assert.doesNotMatch(read(`./${slug}.md`), /\*\*[^*\n]*\]\([^)]*\)[^*\n]*\*\*/, `${slug} has a link inside bold`);
  }
});

test("posts read the same with Windows (CRLF) line endings, as a checkout on Windows gives them", () => {
  assert.ok(read("./index.js").includes('const raw = source.replace(/\\r\\n/g, "\\n");'));
});

test("the AI wedding video post is published, linked from the wedding and film pages, and shows both sample films", async () => {
  const post = read("./ai-wedding-video.md");
  assert.match(read("./index.js"), /\.\/ai-wedding-video\.md\?raw/);
  assert.match(read("../../public/sitemap.xml"), /https:\/\/dalaillama.in\/blog\/ai-wedding-video</);
  assert.match(read("../pages/WeddingInvite.jsx"), /"\/blog\/ai-wedding-video"/);
  assert.match(read("../pages/WeddingVideoGuide.jsx"), /href="\/blog\/ai-wedding-video"/);
  assert.match(post, /\]\(\/wedding-invitation-video\/ai-wedding-invitation-video\)/);
  // The wedding film and the bridal film, each with a link to watch it.
  assert.match(post, /\[Watch the wedding video\]\(\/wedding\/wedding-film-1\.mp4\)/);
  assert.match(post, /\[Watch the bridal video\]\(\/wedding\/wedding-film-2\.mp4\)/);
  // The film's price is dated, so a reader can tell when it was right.
  for (const m of post.matchAll(/₹5,999/g)) assert.match(post.slice(m.index, m.index + 60), /as of \d{1,2} \w+ 20\d\d/);
  assert.doesNotMatch(post, /\*\*\[/, "a link inside bold renders as raw markdown");
  // Its first address, live for an hour, sends people and search engines to the new one.
  const worker = (await import("../worker.js")).default;
  const res = await worker.fetch(new Request("https://dalaillama.in/blog/ai-bridal-video"), {}, { waitUntil() {} });
  assert.equal(res.status, 301);
  assert.equal(res.headers.get("location"), "https://dalaillama.in/blog/ai-wedding-video");
  // Static files are served before the worker, so the worker must see this path first.
  assert.match(read("../../wrangler.toml"), /run_worker_first = \[[^\]]*"\/blog\/ai-bridal-video"/);
});

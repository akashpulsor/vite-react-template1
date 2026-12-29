import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { programmaticShortsPosts } from "./programmaticShortsPosts.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const UPDATED = "December 29, 2026";

// Pages already on Google's first two pages, refreshed for freshness and a worldwide audience.
const WRITTEN = {
  "dp-shorts-with-images": "## Authority References",
  "youtube-shorts-hooks": "## Authority References",
  "review-footage-before-editing": "## Authority References",
  "talking-head-video-lighting": "## Authority References",
  "what-is-a-shot-list": "## Authority References",
};
const GENERATED = ["turn-live-stream-into-shorts", "turn-google-meet-recording-into-shorts", "turn-microsoft-teams-recording-into-shorts"];

const frontmatter = (post) => post.slice(4, post.indexOf("\n---\n", 4));
const externalLinks = (text) => text.match(/\]\(https:\/\/[^)]+\)/g) || [];

test("each refreshed written post carries its updated date, a title that matches its H1, an FAQ and sourced links", () => {
  for (const [slug, sources] of Object.entries(WRITTEN)) {
    const post = read(`./${slug}.md`);
    const fm = frontmatter(post);
    assert.match(fm, new RegExp(`^updated: "${UPDATED}"$`, "m"), `${slug} is dated`);
    const title = fm.match(/^title: "(.*)"$/m)[1];
    assert.match(post, new RegExp(`^# ${title.replace(/[?.*+()[\]]/g, "\\$&")}$`, "m"), `${slug} H1 matches its title`);
    assert.ok(post.includes("## Updated December 2026"), `${slug} has the fresh section`);
    const faq = post.indexOf("## FAQ");
    assert.ok(faq > 0 && faq < post.indexOf(sources), `${slug} answers questions before its sources`);
    assert.ok(post.slice(faq).split("\n### ").length - 1 >= 5, `${slug} has at least five questions`);
    assert.ok(externalLinks(post.slice(post.indexOf(sources))).length >= 3, `${slug} cites at least three sources`);
    assert.doesNotMatch(post, /\*\*\[/, `${slug} puts a link inside bold, which the renderer breaks`);
  }
});

test("the refreshed generated pages are dated, cite official help pages and add their own questions", () => {
  for (const slug of GENERATED) {
    const post = programmaticShortsPosts.find((p) => p.slug === slug);
    assert.equal(post.updated, UPDATED, `${slug} is dated`);
    assert.ok(post.body.includes("## Updated December 2026"), `${slug} has the fresh section`);
    const faq = post.body.slice(post.body.indexOf("## FAQ"), post.body.indexOf("## Credible References"));
    assert.ok(faq.split("\n### ").length - 1 >= 8, `${slug} has its own questions plus the shared ones`);
    assert.ok(externalLinks(post.body).length >= 6, `${slug} links to its sources`);
  }
});

test("every generated shorts page puts its FAQ before its references and related guides", () => {
  for (const post of programmaticShortsPosts) {
    const faq = post.body.indexOf("## FAQ");
    const refs = post.body.indexOf("## Credible References");
    const related = post.body.indexOf("## Related Guides");
    assert.ok(faq > 0 && faq < refs && refs < related, `${post.slug} order: FAQ, references, related`);
  }
});

test("the updated date reaches the page, the article data and the sitemap", () => {
  const prerender = read("../../scripts/prerender-blog.mjs");
  assert.match(prerender, /dateModified: isoDate\(post\.updated\) \|\| published/);
  assert.match(prerender, /lastmod: isoDate\(post\.updated\) \|\| isoDate\(post\.date\)/);
  assert.match(prerender, /post\.updated \? `Updated \$\{post\.updated\}` : post\.date/);
  assert.match(read("../App.jsx"), /dateModified: isoDate\(post\.updated\) \|\| published/);
  assert.match(read("../pages/BlogPost.jsx"), /post\.updated \? `Updated \$\{post\.updated\}` : post\.date/);
  assert.match(read("./index.js"), /updated: frontmatter\.updated \|\| ""/);
});

test("the live stream, Meet and Teams pages teach the job on a worked example, not generic advice", () => {
  for (const slug of GENERATED) {
    const { body } = programmaticShortsPosts.find((p) => p.slug === slug);
    for (const part of ["## The example", "## Step 1", "core reason", "| Short time | Source time |", "| Option | Hook | Verdict |", "## Common mistakes"]) {
      assert.ok(body.includes(part), `${slug} has ${part}`);
    }
    assert.ok(!body.includes("## Focused Workflow"), `${slug} dropped the generic workflow list`);
    assert.doesNotMatch(body, /\*\*\[/, `${slug} puts a link inside bold`);
  }
});

test("the newsroom guide talks to the reader, not about our positioning, and cites outside sources", () => {
  const post = read("./ai-video-editing-newsrooms.md");
  assert.doesNotMatch(post, /opportunity for Dalaillama|position around/i);
  assert.match(frontmatter(post), new RegExp(`^updated: "${UPDATED}"$`, "m"));
  const refs = post.slice(post.indexOf("## Authority References"));
  assert.ok(externalLinks(refs).length >= 6, "cites at least six sources");
  assert.match(refs, /reutersinstitute\.politics\.ox\.ac\.uk/);
  assert.match(refs, /c2pa\.org/);
});

// Second batch (29 Dec): pages falling in Search Console refreshed, pages rising strengthened.
const SECOND_BATCH = ["video-production-workflow", "video-production-checklist", "creator-production-workflow", "how-to-learn-video-editing",
  "scaling-ai-video-production", "reduce-ai-video-production-cost", "storyboard-shorts-with-images", "lighting-shorts-with-images", "how-to-plan-a-youtube-short"];

test("the second batch of written guides is dated, answers questions and cites sources", () => {
  for (const slug of SECOND_BATCH) {
    const post = read(`./${slug}.md`);
    assert.match(frontmatter(post), new RegExp(`^updated: "${UPDATED}"$`, "m"), `${slug} is dated`);
    const faq = post.indexOf("\n## FAQ\n");
    assert.ok(faq > 0 && post.slice(faq).split("\n### ").length - 1 >= 4, `${slug} has an FAQ with at least four questions`);
    const refs = post.slice(post.indexOf("## Authority References"));
    assert.ok(post.includes("## Authority References") && externalLinks(refs).length >= 3, `${slug} cites at least three sources`);
    assert.doesNotMatch(post, /\*\*\[/, `${slug} puts a link inside bold`);
  }
});

test("generated pages that were falling carry a dated update, an FAQ and their sources", () => {
  const pages = [
    ...programmaticShortsPosts.filter((p) => ["turn-youtube-video-into-shorts", "turn-match-highlights-into-shorts"].includes(p.slug)),
  ];
  assert.equal(pages.length, 2);
  for (const post of pages) {
    assert.equal(post.updated, UPDATED);
    assert.ok(post.body.includes("## Updated December 2026"));
    assert.ok(post.body.indexOf("## FAQ") < post.body.indexOf("## Credible References"));
    assert.match(post.body, /support\.google\.com\/youtube\/answer\/9783148/, `${post.slug} links YouTube's fair use page`);
  }
  for (const [file, slug] of [["./videoOperationsPosts.js", "content-repurposing-workflow"], ["./serviceComparisonPosts.js", "best-video-repurposing-tool"]]) {
    const source = read(file);
    assert.ok(source.includes(`slug: "${slug}",\n    updated: "${UPDATED}"`), `${slug} is dated`);
    assert.match(source, /config\.faq \?/, `${file} renders an FAQ`);
    assert.match(source, /updated: config\.updated \|\| ""/, `${file} passes the updated date through`);
  }
});

import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  VIDEO_REPURPOSING_BASE_PATH,
  getVideoRepurposingPage,
  videoRepurposingAuthorityLinks,
  videoRepurposingChildPages,
  videoRepurposingHub,
} from "../src/videoRepurposingPages.js";
import {
  SAMPLE_FILM,
  guideSteps,
  weddingVideoGuidePath,
  weddingVideoGuideStructuredData,
  weddingVideoGuides,
} from "../src/weddingVideoGuides.js";
import {
  CLIPPER_BANNER, CLIPPER_HERO, CLIPPER_PATH, CLIPPER_READING, CLIPPER_SEO, CLIPPER_STORIES, CLIPPER_STAGES, CLIPPER_USES, isClipperGuide,
} from "../src/clipper.js";
import { BRIDAL_FILM_PATH, BRIDAL_FILM_SEO } from "../src/bridalFilm.js";
import { FILM_POINTS, FILM_PRICE } from "../src/invites/filmUpsell.js";
import { HERO_VIDEO } from "../src/pages/weddingVideos.js";
import { FREE_COMPARE, FREE_FAQS, FREE_MAKER_PATH, FREE_MAKER_SEO, FREE_POINTS, seasonProofLine } from "../src/freeMaker.js";

const SITE_URL = "https://dalaillama.in";
const CURRENT_LASTMOD = "2026-07-01";
const HOME_TITLE = "Dalaillama | AI Video Ads Made by Creators Who Fit Your Brand";
const SHORT_VIDEO_EDITOR_TITLE = "Short Video Editor for Reels & YouTube Shorts | Dalaillama";
const VIDEO_REPURPOSING_TITLE = "Video Repurposing Service for Shorts | Dalaillama";
const BLOG_TITLE = "AI Video Ads Guides for Brands, Agencies and Creators | Dalaillama";
const DEFAULT_DESCRIPTION =
  "AI video ads for your brand, made by creators who make ads for your industry. Brands get a priced brief straight away; creators get an AI video studio that makes the ad and brings them brands. Both start free.";
const SHORT_VIDEO_EDITOR_DESCRIPTION =
  "A short video editor service for creators and teams. Send existing footage and get one ready-to-post vertical Short for Reels, Shorts, TikTok, or LinkedIn in 30 minutes.";
const VIDEO_REPURPOSING_DESCRIPTION = videoRepurposingHub.description;
const BLOG_DESCRIPTION =
  "Practical guides to AI video ads: what D2C brands should make every month, how agencies produce them, AI video for edtech and news explainers, plus video editing and repurposing guides.";
const DEFAULT_SOCIAL_IMAGE = "/social-card.svg";
const AI_VIDEO_AD_SLUGS = [
  "ai-video-ads-d2c-brands",
  "ai-video-ads-agency-tutorial",
  "ai-video-edtech",
  "ai-video-news-agencies",
  "ad-making-fundamentals-d2c",
  "ai-video-process-d2c-brands",
  "d2c-video-ads-without-freelancer-hassle",
  "ai-video-generation-process",
  "reduce-ai-video-production-cost",
  "scaling-ai-video-production",
  "on-demand-creator-service",
  "brand-perception-propaganda-theory",
];
// The home page features the AI video ad guides first: it is the page our ads land on.
const FEATURED_GUIDE_SLUGS = [
  ...AI_VIDEO_AD_SLUGS.slice(0, 6),
  "video-production-workflow",
  "video-editing-workflow",
  "video-production-checklist",
  "ultimate-guide-to-video-repurposing",
  "meaningful-short-video-ai",
  "storyboard-shorts-with-images",
  "dp-shorts-with-images",
  "lighting-shorts-with-images",
];
const NEWSROOM_WORKFLOW_SLUGS = [
  "ai-video-editing-newsrooms",
  "ai-video-workflow-digital-publishers",
  "newsroom-video-workflow",
  "how-newsrooms-produce-shorts",
  "breaking-news-video-workflow",
  "press-conference-workflow",
  "newsroom-video-automation",
  "editorial-approval-workflow",
  "broadcast-to-vertical-video",
  "video-desk-workflow",
  "social-media-workflow-for-publishers",
  "local-news-video-workflow",
  "election-coverage-workflow",
  "sports-news-video-workflow",
  "news-archive-repurposing",
  "video-asset-management-for-newsrooms",
  "high-volume-news-editing",
  "daily-news-production-workflow",
  "multi-platform-publishing",
  "newsroom-editing-sop",
  "reduce-news-editing-time",
  "scaling-newsroom-video-teams",
  "newsroom-video-review-workflow",
  "publish-breaking-news-faster",
  "editorial-video-operations",
];
const AGENCY_WORKFLOW_SLUGS = [
  "agency-video-editing-workflow",
  "scaling-video-editing-agency",
  "white-label-shorts-editing",
  "batch-editing-client-videos",
  "agency-review-workflow",
  "agency-video-sop",
  "client-approval-workflow",
  "agency-production-pipeline",
  "managing-multiple-clients",
  "reduce-agency-turnaround",
  "how-agencies-deliver-shorts-fast",
  "agency-video-qa-checklist",
  "agency-video-templates",
  "agency-production-metrics",
  "agency-workflow-automation",
  "video-outsourcing-guide",
  "done-for-you-shorts",
  "video-repurposing-service",
  "podcast-editing-service",
  "interview-editing-service",
];
const VIDEO_OPERATIONS_SLUGS = [
  "reduce-video-editing-turnaround-time",
  "how-to-produce-100-shorts-every-week",
  "batch-video-editing",
  "video-review-workflow",
  "editorial-review-workflow",
  "content-repurposing-workflow",
  "production-pipeline",
  "video-processing-pipeline",
  "editor-checklist",
  "video-qa-workflow",
  "managing-hundreds-of-videos",
  "review-less-edit-more",
  "ai-assisted-editing-workflow",
  "scaling-video-teams",
  "video-production-kpis",
  "editing-throughput",
  "review-bottlenecks",
  "video-delivery-workflow",
  "publishing-workflow",
  "video-operations-guide",
];
const SERVICE_COMPARISON_SLUGS = [
  "best-podcast-editing-service",
  "best-shorts-editing-service",
  "podcast-to-shorts-service",
  "interview-clipping-service",
  "webinar-editing-service",
  "video-repurposing-service",
  "youtube-shorts-editing-service",
  "done-for-you-shorts",
  "ai-video-editing-service",
  "fast-video-editing-service",
  "opus-clip-alternative",
  "capcut-alternative",
  "descript-alternative",
  "best-ai-video-editing-tool",
  "best-video-repurposing-tool",
  "best-enterprise-video-editor",
  "best-agency-video-editing-tool",
  "ai-video-editing-for-enterprises",
  "professional-shorts-editing",
  "managed-video-editing",
];
const SHORT_VIDEO_EDITOR_RESOURCES = [
  {
    title: "Best Shorts Editing Service",
    href: "/blog/best-shorts-editing-service",
    body: "What to check before buying a Shorts editing service: hooks, captions, crop, QA, turnaround, and revisions.",
  },
  {
    title: "YouTube Shorts Editing Service",
    href: "/blog/youtube-shorts-editing-service",
    body: "A YouTube Shorts editing service guide for creators and teams turning existing footage into ready-to-post Shorts.",
  },
  {
    title: "Opus Clip Alternative",
    href: "/blog/opus-clip-alternative",
    body: "When managed short-form editing makes more sense than a self-serve AI clipping workflow.",
  },
  {
    title: "Video Operations Guide",
    href: "/blog/video-operations-guide",
    body: "A practical guide to intake, production queues, QA, review, delivery, publishing, and metrics.",
  },
  {
    title: "Video QA Workflow",
    href: "/blog/video-qa-workflow",
    body: "A quality-control workflow for captions, audio, crop, export settings, brand fit, and delivery readiness.",
  },
  {
    title: "Video Delivery Workflow",
    href: "/blog/video-delivery-workflow",
    body: "How to move approved edits into clean final exports, folders, posting notes, and archive records.",
  },
  {
    title: "Agency Video Editing Workflow",
    href: "/blog/agency-video-editing-workflow",
    body: "A delivery workflow for agencies managing client briefs, batches, reviews, revisions, and final exports.",
  },
  {
    title: "Done For You Shorts",
    href: "/blog/done-for-you-shorts",
    body: "What a reliable done-for-you Shorts workflow should include before you hand off footage.",
  },
  {
    title: "Video Repurposing Service",
    href: "/video-repurposing",
    body: "Turn podcasts, webinars, interviews, lectures, press conferences, and YouTube videos into focused Shorts.",
  },
  {
    title: "Newsroom Video Workflow",
    href: "/blog/newsroom-video-workflow",
    body: "A workflow map for source intake, clipping, approvals, captions, publishing, and archive reuse.",
  },
  {
    title: "High Volume News Editing",
    href: "/blog/high-volume-news-editing",
    body: "How publishers can increase video output with templates, AI-assisted prep, review queues, and quality control.",
  },
  {
    title: "Reduce News Editing Time",
    href: "/blog/reduce-news-editing-time",
    body: "Workflow fixes for faster newsroom video turnaround without removing editorial checks.",
  },
  {
    title: "Turn Podcast into Shorts",
    href: "/video-repurposing/turn-podcast-into-shorts",
    body: "Send a podcast episode and get a focused Short from one guest answer, story, claim, or teaching moment.",
  },
  {
    title: "Turn Webinar into Shorts",
    href: "/video-repurposing/turn-webinar-into-shorts",
    body: "Repurpose a webinar replay into one useful teaching moment, Q&A answer, framework, or demo clip.",
  },
  {
    title: "Turn Product Demo into Shorts",
    href: "/blog/turn-product-demo-into-shorts",
    body: "A product clip workflow built around one buyer pain, one visible feature, and one result.",
  },
  {
    title: "Turn Internal Meeting into Shorts",
    href: "/blog/turn-internal-meeting-into-shorts",
    body: "Private clip guidance for training, alignment, permissions, and internal review.",
  },
  {
    title: "Short-Form Video Editing: How to Hold Attention",
    href: "/blog/short-form-video-editor-attention-span",
    body: "A practical guide to hooks, pacing, captions, cut rhythm, and the first three seconds of a Short.",
  },
  {
    title: "Reel Patterns Worth Editing",
    href: "/blog/reel-patterns-worth-editing",
    body: "How to identify the quiet, useful, tense, or transformational moments inside longer recordings.",
  },
  {
    title: "How to Write Better Hooks for YouTube Shorts",
    href: "/blog/youtube-shorts-hooks",
    body: "Hook patterns for creators who want viewers to understand the point before they scroll away.",
  },
  {
    title: "Make Phone Footage Look Professional",
    href: "/blog/make-phone-footage-look-professional",
    body: "Simple polish decisions that make ordinary phone footage feel clearer and more finished.",
  },
  {
    title: "How to Plan a YouTube Short",
    href: "/blog/how-to-plan-a-youtube-short",
    body: "A creator-friendly way to move from topic to shot plan before recording the next Short.",
  },
  {
    title: "Improve Audio Quality in Videos",
    href: "/blog/improve-audio-quality-in-videos",
    body: "Why clear voice, room tone, music balance, and small sound decisions matter in short-form edits.",
  },
];
const SHORT_VIDEO_EDITOR_FAQ = [
  {
    question: "What can I send to Dalaillama?",
    answer:
      "You can send a long video, podcast clip, webinar, interview, demo, founder video, raw phone footage, Drive link, YouTube link, or downloadable file.",
  },
  {
    question: "Is this an automatic AI clipping tool?",
    answer:
      "No. Dalaillama is a done-for-you editing service. A real editor chooses the moment, shapes the hook, trims the timeline, adds captions, polishes sound, and prepares the vertical export.",
  },
  {
    question: "What do I get back?",
    answer:
      "You get one ready-to-post vertical short-form video with a tighter hook, mobile crop, readable captions, sound polish, and export suitable for YouTube Shorts, Instagram Reels, TikTok, LinkedIn, or a similar short-form platform.",
  },
];

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(rootDir, "dist");
const templatePath = path.join(distDir, "index.html");
const template = await readFile(templatePath, "utf8");
const posts = await loadPosts();

await writeFile(
  templatePath,
  buildPage(template, homeSeo(), renderShell(renderHomeFallback(posts)))
);

// The invitation studio and guest cards (/w/<name>) are app screens: serve them a blank loading page,
// not the landing home page, which otherwise flashes up until the app takes over.
await mkdir(path.join(distDir, "invite-studio"), { recursive: true });
await writeFile(
  path.join(distDir, "invite-studio", "index.html"),
  setMeta(
    buildPage(template, inviteAppSeo(), `<div style="min-height:100vh;display:grid;place-items:center;background:#fbf7f2"><div style="width:30px;height:30px;border-radius:50%;border:3px solid #e6d9cf;border-top-color:#8b2c4b;animation:inv-boot .8s linear infinite"></div><style>@keyframes inv-boot{to{transform:rotate(360deg)}}</style></div>`),
    "name", "robots", "noindex"
  )
);

// The wedding page is where the wedding ads land: it gets its own first paint (headline, price and
// the two ways to ask), so visitors never see the brand home page while the app loads.
await mkdir(path.join(distDir, "wedding-invitation-video"), { recursive: true });
await writeFile(
  path.join(distDir, "wedding-invitation-video", "index.html"),
  buildPage(template, weddingSeo(), renderShell(renderWeddingPage()))
);
// Where the bridal film ads land: its own first paint, so the brand home never flashes up first.
await mkdir(path.join(distDir, BRIDAL_FILM_PATH.slice(1)), { recursive: true });
await writeFile(
  path.join(distDir, BRIDAL_FILM_PATH.slice(1), "index.html"),
  buildPage(template, bridalFilmSeo(), renderShell(renderBridalFilmPage()))
);
await mkdir(path.join(distDir, "wedding-invitation-with-rsvp"), { recursive: true });
await writeFile(
  path.join(distDir, "wedding-invitation-with-rsvp", "index.html"),
  buildPage(template, weddingRsvpSeo(), renderShell(renderWeddingPage("rsvp")))
);

// "Free wedding invitation maker": the free card, what it includes, straight into the studio.
await mkdir(path.join(distDir, "free-wedding-invitation-maker"), { recursive: true });
await writeFile(
  path.join(distDir, "free-wedding-invitation-maker", "index.html"),
  buildPage(template, freeMakerSeo(), renderShell(renderWeddingPage("free")))
);

// Clipper is not live yet: this page explains it and collects the waitlist.
await mkdir(path.join(distDir, CLIPPER_PATH.slice(1)), { recursive: true });
await writeFile(
  path.join(distDir, CLIPPER_PATH.slice(1), "index.html"),
  buildPage(template, { ...CLIPPER_SEO, path: CLIPPER_PATH, type: "website", image: DEFAULT_SOCIAL_IMAGE, imageAlt: "Dalaillama Clipper: long video to Shorts" }, renderShell(renderClipperPage()))
);

// One page per wedding-video search intent (Bengali, marriage/shadi card, AI): steps, then the sample film.
for (const guide of weddingVideoGuides) {
  const outputDir = path.join(distDir, "wedding-invitation-video", guide.slug);
  await mkdir(outputDir, { recursive: true });
  await writeFile(
    path.join(outputDir, "index.html"),
    buildPage(template, weddingVideoGuideSeo(guide), renderShell(renderWeddingVideoGuide(guide)))
  );
}

// The AI video ads land here: its own first paint and title, not the brand home page.
await mkdir(path.join(distDir, "hire-ai-video-creator"), { recursive: true });
await writeFile(
  path.join(distDir, "hire-ai-video-creator", "index.html"),
  buildPage(template, hireSeo(), renderShell(renderHirePage()))
);

await mkdir(path.join(distDir, "short-video-editor"), { recursive: true });
await writeFile(
  path.join(distDir, "short-video-editor", "index.html"),
  buildPage(template, shortVideoEditorSeo(), renderShell(renderShortVideoEditorPage()))
);

await mkdir(path.join(distDir, "video-repurposing"), { recursive: true });
await writeFile(
  path.join(distDir, "video-repurposing", "index.html"),
  buildPage(template, videoRepurposingSeo(), renderShell(renderVideoRepurposingPage()))
);

for (const page of videoRepurposingChildPages) {
  const outputDir = path.join(distDir, "video-repurposing", page.slug);
  await mkdir(outputDir, { recursive: true });
  await writeFile(
    path.join(outputDir, "index.html"),
    buildPage(template, videoRepurposingSeo(page), renderShell(renderVideoRepurposingPage(page)))
  );
}

await mkdir(path.join(distDir, "blog"), { recursive: true });
await writeFile(
  path.join(distDir, "blog", "index.html"),
  buildPage(template, blogIndexSeo(), renderShell(renderBlogIndex(posts)))
);

for (const post of posts) {
  const outputDir = path.join(distDir, "blog", post.slug);
  await mkdir(outputDir, { recursive: true });
  await writeFile(
    path.join(outputDir, "index.html"),
    buildPage(template, postSeo(post), renderShell(renderPost(post)))
  );
}

const sitemap = buildSitemap(posts);
await writeFile(path.join(distDir, "sitemap.xml"), sitemap);
await writeFile(path.join(rootDir, "public", "sitemap.xml"), sitemap);
// llms.txt is the standard name; /llm.txt serves the same file for anyone who asks for that one.
await copyFile(path.join(distDir, "llms.txt"), path.join(distDir, "llm.txt"));

console.log(`Prerendered ${posts.length} blog posts and ${videoRepurposingChildPages.length + 1} video repurposing pages and wrote sitemap.`);

async function loadPosts() {
  const postsIndex = await readFile(path.join(rootDir, "src", "posts", "index.js"), "utf8");
  const imports = new Map(
    [...postsIndex.matchAll(/import\s+(\w+)\s+from\s+"\.\/([^"]+\.md)\?raw";/g)].map((match) => [
      match[1],
      match[2],
    ])
  );
  const rawPostsBlock = postsIndex.match(/const rawPosts = \[([\s\S]*?)\];/);
  const identifiers = rawPostsBlock
    ? rawPostsBlock[1]
        .split("\n")
        .map((line) => line.trim().replace(/,$/, ""))
        .filter(Boolean)
    : [];

  const orderedFiles = identifiers.map((identifier) => imports.get(identifier)).filter(Boolean);
  const parsed = [];

  for (const file of orderedFiles) {
    const raw = await readFile(path.join(rootDir, "src", "posts", file), "utf8");
    parsed.push(parsePost(raw));
  }

  const shortsPostsPath = path.join(rootDir, "src", "posts", "programmaticShortsPosts.js");
  const shortsModule = await import(pathToFileURL(shortsPostsPath).href);
  const programmaticPosts = shortsModule.programmaticShortsPosts || [];
  const newsroomPostsPath = path.join(rootDir, "src", "posts", "newsroomWorkflowPosts.js");
  const newsroomModule = await import(pathToFileURL(newsroomPostsPath).href);
  const newsroomWorkflowPosts = newsroomModule.newsroomWorkflowPosts || [];
  const agencyPostsPath = path.join(rootDir, "src", "posts", "agencyWorkflowPosts.js");
  const agencyModule = await import(pathToFileURL(agencyPostsPath).href);
  const agencyWorkflowPosts = agencyModule.agencyWorkflowPosts || [];
  const videoOperationsPostsPath = path.join(rootDir, "src", "posts", "videoOperationsPosts.js");
  const videoOperationsModule = await import(pathToFileURL(videoOperationsPostsPath).href);
  const videoOperationsPosts = videoOperationsModule.videoOperationsPosts || [];
  const servicePostsPath = path.join(rootDir, "src", "posts", "serviceComparisonPosts.js");
  const serviceModule = await import(pathToFileURL(servicePostsPath).href);
  const serviceComparisonPosts = serviceModule.serviceComparisonPosts || [];

  return [
    ...parsed.slice(0, 14),
    ...newsroomWorkflowPosts,
    ...agencyWorkflowPosts,
    ...videoOperationsPosts,
    ...serviceComparisonPosts,
    parsed[14],
    ...programmaticPosts,
    ...parsed.slice(15),
  ].filter(Boolean);
}

function parsePost(source) {
  // A checkout on Windows turns posts into CRLF; read them the same either way (as src/posts/index.js does).
  const raw = source.replace(/\r\n/g, "\n");
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const frontmatter = match ? parseFrontmatter(match[1]) : {};
  const fullBody = match ? match[2].trim() : raw.trim();
  const title = frontmatter.title || firstHeading(fullBody) || "Untitled";
  const image = firstImage(fullBody);

  return {
    title,
    slug: frontmatter.slug || slugify(title),
    description: frontmatter.description || plainText(fullBody).slice(0, 155),
    keywords: frontmatter.keywords || [],
    readingTime: frontmatter.readingTime || "",
    date: frontmatter.date || "",
    updated: frontmatter.updated || "",
    body: stripLeadingH1(fullBody),
    heroImage: frontmatter.ogImage || image?.src || DEFAULT_SOCIAL_IMAGE,
    heroImageAlt: frontmatter.ogImageAlt || image?.alt || title,
  };
}

function parseFrontmatter(text) {
  const lines = text.split("\n");
  const data = {};
  let currentKey = "";

  for (const line of lines) {
    const indent = line.match(/^\s*/)?.[0]?.length || 0;
    const trimmed = line.trim();
    if (!trimmed) continue;

    if (indent === 0 && /^[a-zA-Z][\w-]*:/.test(trimmed)) {
      const [key, ...rest] = trimmed.split(":");
      currentKey = key.trim();
      const value = rest.join(":").trim();
      data[currentKey] = value ? parseValue(value) : {};
      continue;
    }

    if (trimmed.startsWith("- ") && currentKey) {
      if (!Array.isArray(data[currentKey])) data[currentKey] = [];
      data[currentKey].push(trimmed.slice(2).trim().replace(/^"|"$/g, ""));
      continue;
    }

    const nestedMatch = trimmed.match(/^([a-zA-Z][\w-]*):\s*(.*)$/);
    if (indent > 0 && nestedMatch && currentKey) {
      if (!data[currentKey] || Array.isArray(data[currentKey]) || typeof data[currentKey] !== "object") {
        data[currentKey] = {};
      }
      data[currentKey][nestedMatch[1]] = parseValue(nestedMatch[2]);
    }
  }

  return data;
}

function parseValue(value) {
  if (!value) return "";
  if (value === "[]") return [];
  if (value === "{}") return {};
  if (value.startsWith("[") && value.endsWith("]")) {
    return value
      .slice(1, -1)
      .split(",")
      .map((item) => item.trim().replace(/^"|"$/g, ""))
      .filter(Boolean);
  }
  return value.replace(/^"|"$/g, "");
}

function hireSeo() {
  return {
    title: "Hire an AI Video Creator for Your Brand's Ads | Dalaillama",
    description: "Hire an AI video creator who makes ads for brands like yours: D2C product ads, edtech course promos and UGC-style Reels. A priced brief usually the same day, from ₹1,999 for a 60-second ad.",
    path: "/hire-ai-video-creator",
    type: "website",
    image: DEFAULT_SOCIAL_IMAGE,
    imageAlt: "Hire an AI video creator on Dalaillama",
  };
}

function renderHirePage() {
  const whatsapp = `https://wa.me/919818972040?text=${encodeURIComponent("Hi, I'd like an AI video ad for my brand.")}`;
  const points = ["From ₹1,999 for a 60-second ad", "A priced brief, usually the same day", "Approve the storyboard before it's made", "Hindi, English and more"];
  return `
    <article class="landing-page">
      <section class="landing-hero" id="hero" aria-label="Hire an AI video creator">
        <div class="hero-copy">
          <p class="kicker">For D2C, edtech and consumer brands</p>
          <h1>Hire an AI video creator for your next ad.</h1>
          <div class="hero-body">
            <p>Say what the ad should do. A creator who makes ads for brands like yours sends you a priced brief, usually the same day. From ₹1,999.</p>
            <p>No open calls, no chasing portfolios, no price after three calls.</p>
          </div>
          <div class="hero-actions">
            <a class="creator-primary hero-button" href="#request">Request a video</a>
            <a class="creator-secondary hero-button whatsapp-button" href="${whatsapp}" target="_blank" rel="noopener noreferrer">WhatsApp us</a>
            <a class="creator-secondary hero-button" href="tel:+918779916646">Call +91 87799 16646</a>
          </div>
          <ul class="hire-proof">${points.map((p) => `<li>${escapeHtml(p)}</li>`).join("")}</ul>
        </div>
      </section>
    </article>`;
}

function weddingSeo() {
  return {
    title: "Wedding Invitation Video in 24 Hours, With Your Own Digital Card | Dalaillama",
    description: "Make your wedding invitation free and pay only when you publish: your photos, functions and RSVP at your own link, with an invitation video made from your photos within 24 hours.",
    path: "/wedding-invitation-video",
    type: "website",
    image: DEFAULT_SOCIAL_IMAGE,
    imageAlt: "Dalaillama wedding invitations",
  };
}

function bridalFilmSeo() {
  return { ...BRIDAL_FILM_SEO, path: BRIDAL_FILM_PATH, type: "website", image: HERO_VIDEO.poster, imageAlt: "A sample AI bridal film" };
}

function renderBridalFilmPage() {
  const points = FILM_POINTS.map(([lead, rest]) => `<li><b>${escapeHtml(lead)}</b> ${escapeHtml(rest)}</li>`).join("");
  return `<article class="landing-page wedding-video-guide"><section class="landing-hero" id="hero"><div class="hero-copy">
    <p class="kicker">AI bridal / couple film</p><h1>Your wedding, your film.</h1>
    <ul class="hero-body film-points">${points}</ul>
    <p class="film-price"><b>${escapeHtml(FILM_PRICE)}</b> for a 1-minute film · views and earnings are never guaranteed</p>
    <div class="hero-actions"><a class="creator-primary hero-button" href="#request">Request our film</a></div>
  </div></section></article>`;
}

function weddingRsvpSeo() {
  return {
    title: "Wedding Invitation Website With RSVP, Made From Your Photos | Dalaillama",
    description: "A wedding invitation website with RSVP for every function: guests answer on the card, you see who is coming in one list, with a personal link for each guest.",
    path: "/wedding-invitation-with-rsvp",
    type: "website",
    image: DEFAULT_SOCIAL_IMAGE,
    imageAlt: "Wedding invitation website with RSVP",
  };
}

function freeMakerSeo() {
  return {
    ...FREE_MAKER_SEO,
    path: FREE_MAKER_PATH,
    type: "website",
    image: DEFAULT_SOCIAL_IMAGE,
    imageAlt: "Free wedding invitation maker",
    structuredData: [
      {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: "Dalaillama free wedding invitation maker",
        url: `${SITE_URL}${FREE_MAKER_PATH}`,
        applicationCategory: "DesignApplication",
        operatingSystem: "Any (works in the browser)",
        inLanguage: ["en", "hi", "gu", "mr", "pa", "bn", "ta", "te", "ml", "kn", "ur"],
        offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
        description: FREE_MAKER_SEO.description,
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: FREE_FAQS.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      },
    ],
  };
}

/** What the free card includes, the image-vs-link table and the free FAQs, as plain HTML. */
function renderFreeExtras() {
  const cards = FREE_POINTS.map(([h, p]) => `<div class="crew-card creator-panel-muted"><h3>${escapeHtml(h)}</h3><p>${escapeHtml(p)}</p></div>`).join("");
  const head = FREE_COMPARE.head.map((h) => `<th>${escapeHtml(h)}</th>`).join("");
  const rows = FREE_COMPARE.rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${escapeHtml(c)}</td>` : `<th scope="row">${escapeHtml(c)}</th>`)).join("")}</tr>`).join("");
  const faqs = FREE_FAQS.map(([q, a]) => `<details class="faq-item"><summary>${escapeHtml(q)}</summary><p>${escapeHtml(a)}</p></details>`).join("");
  return `
      <section class="landing-section" id="free">
        <p class="kicker">What's free</p>
        <h2>A complete wedding card, not a free sample.</h2>
        <div class="crew-grid">${cards}</div>
        <h3 class="free-compare-title">A card image or a free invitation link?</h3>
        <div class="post-table-wrap"><table class="post-table free-compare"><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>
      </section>
      <section class="landing-section" id="faq">
        <p class="kicker">Questions</p>
        <h2>Free wedding invitation maker: questions</h2>
        ${faqs}
      </section>`;
}

function renderClipperPage() {
  const cards = (items) => items.map(([h, p]) => `<div class="crew-card creator-panel-muted"><h3>${escapeHtml(h)}</h3><p>${escapeHtml(p)}</p></div>`).join("");
  const steps = CLIPPER_STAGES.map(([h, p], i) => `<li class="guide-step creator-panel-muted"><span class="guide-step-number">${i + 1}</span><div><h3>${escapeHtml(h)}</h3><p>${escapeHtml(p)}</p></div></li>`).join("");
  return `
    <article class="landing-page clipper-page">
      <section class="landing-hero" id="hero" aria-label="Dalaillama Clipper">
        <div class="hero-copy">
          <p class="kicker">${escapeHtml(CLIPPER_HERO.kicker)}</p>
          <h1>${escapeHtml(CLIPPER_HERO.title)}</h1>
          <div class="hero-body"><p>${escapeHtml(CLIPPER_HERO.body)}</p></div>
          <div class="hero-actions"><a class="creator-primary hero-button" href="#waitlist">Join the waitlist</a></div>
        </div>
      </section>
      <section class="landing-section" id="how"><p class="kicker">How it works</p><h2>Three steps, a few minutes.</h2><ol class="guide-steps">${steps}</ol></section>
      <section class="landing-section" id="uses"><p class="kicker">Made for</p><h2>News desks, podcasters, streamers and teams.</h2><div class="crew-grid crew-grid-two">${cards(CLIPPER_USES)}</div></section>
      <section class="landing-section" id="waitlist"><p class="kicker">Early access</p><h2>Get in first.</h2><p class="section-lede">Tell us what you would clip and how to reach you, and we\'ll write when early access opens.</p></section>
      <section class="landing-section" id="guides"><p class="kicker">Guides</p><h2>Doing it by hand today? Start here.</h2><div class="clipper-stories">${CLIPPER_STORIES.map((story) => `<a class="clipper-story" href="/blog/${story.slug}"><img src="${escapeAttribute(story.img)}" alt="${escapeAttribute(story.alt)}" loading="lazy"><span><b>${escapeHtml(story.title)}</b><small>${escapeHtml(story.line)}</small><em>${escapeHtml(story.credit)}</em></span></a>`).join("")}</div><ul class="clipper-guides">${CLIPPER_READING.map(([slug, label]) => `<li><a href="/blog/${slug}">${escapeHtml(label)}</a></li>`).join("")}</ul></section>
    </article>`;
}

function renderWeddingPage(focus = "default") {
// The first screen as plain HTML (search engines and slow phones read this before the app loads).
  const WEDDING_HEROES = {
  default: ["Wedding invitation card + video", "Make your wedding invitation free. Pay only when you publish.",
    "Pick a design, add your photos, names and functions, and see the finished card before you pay anything. Guests RSVP on your own link. Want a video too? Our team makes it from your photos within 24 hours."],
  free: ["Free wedding invitation maker", "Make your wedding invitation online, free.",
    "Type your two names and your card appears in a real design straight away. Add every function with its map, your photos and your family names, then publish it free at your own link, with RSVP and one-tap WhatsApp sending for up to 100 guests. No sign-up to start, no design work."],
  rsvp: ["Wedding invitation website with RSVP", "Your wedding invitation, with RSVP built in.",
    "An invitation website made from your photos and family details, where guests RSVP for each function, and you see who is coming in one list. A personal link for every guest if you want."],
};
  const WEDDING_RSVP_POINTS = [
  ["Guests answer on the invitation", "Every invitation has an RSVP: guests tap yes or no for each function, right on the card. No app, no sign-up."],
  ["A personal link for every guest", "With the guest plan, each family gets their own link that greets them by name and shows only the functions they're invited to."],
  ["One list of who is coming", "You see every answer in one table: who said yes, how many people, and for which function, so catering counts are easy."],
  ["Works on WhatsApp", "Send the link on WhatsApp like any message. Guests open it on their phone and answer in a few seconds."],
];

  const whatsapp = `https://wa.me/919818972040?text=${encodeURIComponent("Hi, I'd like a wedding invitation.")}`;
  const [kicker, title, body] = WEDDING_HEROES[focus];
  const rsvp = WEDDING_RSVP_POINTS.map(([h, p]) => `<div class="crew-card creator-panel-muted"><h3>${escapeHtml(h)}</h3><p>${escapeHtml(p)}</p></div>`).join("");
  return `
    <article class="landing-page">
      <section class="landing-section" id="hero" aria-label="Wedding invitation">
        <div class="hero-copy">
          <p class="kicker">${escapeHtml(kicker)}</p>
          <h1>${escapeHtml(title)}</h1>
          <div class="hero-body"><p>${escapeHtml(body)}</p></div>
          <div class="hero-actions">
            <a class="creator-primary hero-button" href="/invite-studio">Make my invitation free</a>
            <a class="creator-secondary hero-button whatsapp-button" href="${whatsapp}" target="_blank" rel="noopener noreferrer">WhatsApp us</a>
          </div>
          <p class="wedding-trust"><b>Trusted this season:</b> ${escapeHtml(seasonProofLine())}</p>
        </div>
      </section>
      <section class="landing-section essay-section" id="rsvp">
        <p class="kicker">RSVP</p>
        <h2>Know who is coming, function by function.</h2>
        <div class="crew-grid crew-grid-two crew-grid-pairs">${rsvp}</div>
      </section>${focus === "free" ? renderFreeExtras() : ""}
    </article>`;
}

function weddingVideoGuideSeo(guide) {
  return {
    title: guide.seoTitle,
    description: guide.description,
    path: weddingVideoGuidePath(guide),
    type: "website",
    image: SAMPLE_FILM.poster,
    imageAlt: guide.title,
    structuredData: weddingVideoGuideStructuredData(guide, SITE_URL),
  };
}

function renderWeddingVideoGuide(guide) {
  const steps = guideSteps(guide)
    .map((step, i) => {
      const scenes = i === 1
        ? `<ul class="guide-scenes">${guide.scenes.map(([name, line]) => `<li><b>${escapeHtml(name)}</b> · ${escapeHtml(line)}</li>`).join("")}</ul>`
        : "";
      const frames = step.images.length
        ? `<div class="guide-frames">${step.images.map((img) => `<img src="${escapeAttribute(img.src)}" alt="${escapeAttribute(img.alt)}" loading="lazy" width="180" height="320">`).join("")}</div>`
        : "";
      return `<li class="guide-step creator-panel-muted" id="step-${i + 1}"><span class="guide-step-number">${i + 1}</span><div><h3>${escapeHtml(step.title)}</h3><p>${escapeHtml(step.body)}</p>${scenes}${frames}</div></li>`;
    })
    .join("");
  const cards = (items) => items.map(([h, p]) => `<div class="crew-card creator-panel-muted"><h3>${escapeHtml(h)}</h3><p>${escapeHtml(p)}</p></div>`).join("");
  const others = weddingVideoGuides
    .filter((g) => g.slug !== guide.slug)
    .map((g) => `<li><a href="${weddingVideoGuidePath(g)}">${escapeHtml(g.title)}</a></li>`)
    .join("");
  const cta = `<a class="creator-primary hero-button" href="/invite-studio">Get my invitation video</a>`;
  return `
    <article class="landing-page wedding-video-guide">
      <section class="landing-hero" id="hero" aria-label="${escapeAttribute(guide.title)}">
        <div class="hero-copy">
          <p class="kicker">${escapeHtml(guide.kicker)}</p>
          <h1>${escapeHtml(guide.headline)}</h1>
          <div class="hero-body">${guide.intro.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}</div>
          <div class="hero-actions">${cta}<a class="creator-secondary hero-button" href="#result">Watch the sample</a></div>
        </div>
      </section>
      <section class="landing-section" id="how">
        <p class="kicker">How it's made</p>
        <h2>From your photos to the finished video, in five steps.</h2>
        <ol class="guide-steps">${steps}</ol>
      </section>
      <section class="landing-section wedding-videos" id="result">
        <p class="kicker">The result</p>
        <h2>The finished video.</h2>
        <p class="section-lede">${escapeHtml(guide.sampleNote)}</p>
        <figure class="wedding-video"><div class="wedding-phone"><video src="${escapeAttribute(SAMPLE_FILM.src)}" poster="${escapeAttribute(SAMPLE_FILM.poster)}" controls playsinline preload="none"></video></div>
          <figcaption><b>${escapeHtml(SAMPLE_FILM.title)}</b> · ${escapeHtml(SAMPLE_FILM.note)}</figcaption></figure>
        <div class="hero-actions">${cta}</div>
      </section>
      <section class="landing-section" id="included">
        <p class="kicker">In yours</p>
        <h2>Made for your wedding.</h2>
        <div class="crew-grid crew-grid-two">${cards(guide.extras)}</div>
      </section>
      <section class="landing-section" id="faq">
        <p class="kicker">Questions</p>
        <h2>Before you start.</h2>
        <div class="crew-grid">${cards(guide.faq)}</div>
      </section>
      <section class="landing-section" id="more">
        <p class="kicker">More</p>
        <ul class="guide-links">${others}<li><a href="/wedding-invitation-video">Wedding invitation card + video</a></li><li><a href="/wedding-invitation-with-rsvp">Wedding invitation with RSVP</a></li></ul>
      </section>
    </article>`;
}

function inviteAppSeo() {
  return {
    title: "Wedding invitation | Dalaillama",
    description: "A digital wedding invitation at its own link.",
    path: "/invite-studio",
    type: "website",
    image: DEFAULT_SOCIAL_IMAGE,
    imageAlt: "Dalaillama wedding invitations",
  };
}

function homeSeo() {
  return {
    title: HOME_TITLE,
    description: DEFAULT_DESCRIPTION,
    path: "/",
    type: "website",
    image: DEFAULT_SOCIAL_IMAGE,
    imageAlt: "Dalaillama: AI video ads made by creators",
  };
}

function shortVideoEditorSeo() {
  return {
    title: SHORT_VIDEO_EDITOR_TITLE,
    description: SHORT_VIDEO_EDITOR_DESCRIPTION,
    path: "/short-video-editor",
    type: "website",
    image: DEFAULT_SOCIAL_IMAGE,
    imageAlt: "Dalaillama short video editor service",
    structuredData: shortVideoEditorStructuredData(),
  };
}

function videoRepurposingSeo(page = null) {
  return {
    title: page?.seoTitle || VIDEO_REPURPOSING_TITLE,
    description: page?.description || VIDEO_REPURPOSING_DESCRIPTION,
    path: page?.path || VIDEO_REPURPOSING_BASE_PATH,
    type: "website",
    image: DEFAULT_SOCIAL_IMAGE,
    imageAlt: page ? `${page.title} service by Dalaillama` : "Dalaillama video repurposing service",
    structuredData: videoRepurposingStructuredData(page),
  };
}

function blogIndexSeo() {
  return {
    title: BLOG_TITLE,
    description: BLOG_DESCRIPTION,
    path: "/blog",
    type: "website",
    image: DEFAULT_SOCIAL_IMAGE,
    imageAlt: "Dalaillama AI video ads guides",
  };
}

function postSeo(post) {
  const pathName = `/blog/${post.slug}`;
  const published = isoDate(post.date);
  return {
    title: `${post.title} | Dalaillama`,
    description: post.description,
    path: pathName,
    type: "article",
    image: post.heroImage,
    imageAlt: post.heroImageAlt,
    articlePublishedTime: published,
    structuredData: [
      {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: post.title,
        description: post.description,
        image: [absoluteUrl(post.heroImage)],
        datePublished: published,
        dateModified: isoDate(post.updated) || published,
        author: {
          "@type": "Organization",
          name: "Dalaillama",
          url: SITE_URL,
        },
        publisher: {
          "@type": "Organization",
          name: "Dalaillama",
        },
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": `${SITE_URL}${pathName}`,
        },
      },
      breadcrumbStructuredData([
        ["Home", "/"],
        ["Editing Guides", "/blog"],
        [post.title, pathName],
      ]),
    ],
  };
}

function shortVideoEditorStructuredData() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: "Dalaillama Short Video Editor",
      serviceType: "Short-form video editing",
      url: `${SITE_URL}/short-video-editor`,
      description: SHORT_VIDEO_EDITOR_DESCRIPTION,
      areaServed: "Worldwide",
      provider: {
        "@type": "Organization",
        name: "Dalaillama",
        url: SITE_URL,
      },
    },
    breadcrumbStructuredData([
      ["Home", "/"],
      ["Short Video Editor", "/short-video-editor"],
    ]),
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: SHORT_VIDEO_EDITOR_FAQ.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
  ];
}

function videoRepurposingStructuredData(page = null) {
  const pathName = page?.path || VIDEO_REPURPOSING_BASE_PATH;
  const title = page?.title || "Video Repurposing";
  const description = page?.description || VIDEO_REPURPOSING_DESCRIPTION;
  const breadcrumbItems = page
    ? [
        ["Home", "/"],
        ["Video Repurposing", VIDEO_REPURPOSING_BASE_PATH],
        [page.title, page.path],
      ]
    : [
        ["Home", "/"],
        ["Video Repurposing", VIDEO_REPURPOSING_BASE_PATH],
      ];
  const faqItems = page
    ? [
        {
          question: `What do I get when I ${page.title.toLowerCase()}?`,
          answer: page.outcome,
        },
        {
          question: `What should I send for ${page.source.toLowerCase()} repurposing?`,
          answer: page.intake.join(", "),
        },
      ]
    : videoRepurposingHub.faq;

  return [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: `Dalaillama ${title}`,
      serviceType: page ? page.title : "Video repurposing service",
      url: `${SITE_URL}${pathName}`,
      description,
      areaServed: "Worldwide",
      provider: {
        "@type": "Organization",
        name: "Dalaillama",
        url: SITE_URL,
      },
    },
    breadcrumbStructuredData(breadcrumbItems),
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqItems.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
  ];
}

function breadcrumbStructuredData(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, item], index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: `${SITE_URL}${item}`,
    })),
  };
}

function buildPage(baseHtml, seo, rootHtml) {
  const image = absoluteUrl(seo.image || DEFAULT_SOCIAL_IMAGE);
  let html = baseHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(seo.title)}</title>`);
  html = setMeta(html, "name", "description", seo.description);
  html = setMeta(html, "name", "robots", "index,follow");
  html = setMeta(html, "property", "og:type", seo.type || "website");
  html = setMeta(html, "property", "og:site_name", "dalaillama.in");
  html = setMeta(html, "property", "og:title", seo.title);
  html = setMeta(html, "property", "og:description", seo.description);
  html = setMeta(html, "property", "og:url", `${SITE_URL}${seo.path}`);
  html = setMeta(html, "property", "og:image", image);
  html = setMeta(html, "property", "og:image:alt", seo.imageAlt || seo.title);
  html = setMeta(html, "name", "twitter:card", "summary_large_image");
  html = setMeta(html, "name", "twitter:title", seo.title);
  html = setMeta(html, "name", "twitter:description", seo.description);
  html = setMeta(html, "name", "twitter:image", image);
  html = setMeta(html, "name", "twitter:image:alt", seo.imageAlt || seo.title);
  html = setCanonical(html, `${SITE_URL}${seo.path}`);

  if (seo.type === "article" && seo.articlePublishedTime) {
    html = setMeta(html, "property", "article:published_time", seo.articlePublishedTime);
    html = setMeta(html, "property", "article:modified_time", seo.articlePublishedTime);
  }

  if (seo.structuredData) {
    html = injectJsonLd(html, "dalaillama-article-jsonld", seo.structuredData);
  }

  return html.replace('<div id="root"></div>', `<div id="root">${rootHtml}</div>`);
}

function renderShell(content) {
  return `
    <div class="creator-app">
      <div class="site-shell">
        <header class="topbar creator-panel-muted">
          <a class="wordmark" href="/" aria-label="Dalaillama home">Dalaillama</a>
          <nav class="nav-links" aria-label="Primary navigation">
            <a href="/">Home</a>
            <a href="/#how">For brands</a>
            <a href="/#creators">For creators</a>
            <a href="/#films">Films</a>
            <a href="/#pricing">Pricing</a>
            <a href="/blog">Guides</a>
            <a href="https://brands.dalaillama.in/brands/sign-in">Brand sign in</a>
            <a class="nav-cta" href="https://creator.dalaillama.in/">Creator sign in</a>
          </nav>
        </header>
        <main>${content}</main>
        <footer class="site-footer" aria-label="Dalaillama footer">
          <span>Dalaillama</span>
          <a href="/#pricing">Pricing</a>
          <a href="https://brands.dalaillama.in/creators?then=request">Request an AI video ad</a>
          <a href="/blog/ai-video-process-d2c-brands">AI video ads for D2C brands</a>
          <a href="/blog">Blog</a>
          <a href="https://brands.dalaillama.in/creators">Creators</a>
          <a href="https://brands.dalaillama.in/privacy">Privacy</a>
          <a href="https://brands.dalaillama.in/terms">Terms</a>
          <a href="https://brands.dalaillama.in/refunds">Refunds</a>
          <a href="mailto:outreach@dalaillama.in">Contact</a>
          <p class="site-legal">© 2026 Dazaalai Technologies LLP (LLPIN ACP-0528) · 128/D 41 A Block, Yashoda Nagar, Kanpur Nagar 208011, Uttar Pradesh, India · outreach@dalaillama.in</p>
        </footer>
      </div>
    </div>`;
}

function renderHomeFallback(allPosts) {
  const featuredPosts = featuredPostsFrom(allPosts);

  return `
    <article class="landing-page">
      <section class="landing-hero studio-hero">
        <div class="hero-copy">
          <p class="kicker">AI video ads, made by creators on Dalai Llama</p>
          <h1>The right creator for your next AI video ad.</h1>
          <div class="hero-body">
            <p>Tell us what the video should do. We match you with a creator who makes AI video ads for brands like yours, and you get a priced brief straight away.</p>
            <p>No open calls, no chasing portfolios, no price after three calls.</p>
            <p>You make videos? Our AI video studio makes the ad with you and puts your work in front of brands. Start free.</p>
          </div>
        </div>
      </section>
      <section class="landing-section writing-section" id="production-guides">
        <p class="kicker">Guides</p>
        <h2>How to plan, brief and make AI video ads that sell.</h2>
        ${renderGuideCards(featuredPosts)}
      </section>
      <section class="landing-section writing-section">
        <p class="kicker">Blogs & case studies</p>
        <h2>Work stories from the product.</h2>
        <div class="writing-list">
          ${allPosts.map((post) => renderWritingLink(post)).join("")}
        </div>
      </section>
    </article>`;
}

function renderBlogIndex(allPosts) {
  const featuredPosts = featuredPostsFrom(allPosts);
  const newsroomWorkflowPosts = NEWSROOM_WORKFLOW_SLUGS.map((slug) => allPosts.find((post) => post.slug === slug)).filter(Boolean);
  const agencyWorkflowPosts = AGENCY_WORKFLOW_SLUGS.map((slug) => allPosts.find((post) => post.slug === slug)).filter(Boolean);
  const videoOperationsPosts = VIDEO_OPERATIONS_SLUGS.map((slug) => allPosts.find((post) => post.slug === slug)).filter(Boolean);
  const serviceComparisonPosts = SERVICE_COMPARISON_SLUGS.map((slug) => allPosts.find((post) => post.slug === slug)).filter(Boolean);
  const sourceToShortsPosts = allPosts.filter((post) => post.slug.startsWith("turn-"));
  const aiVideoAdPosts = AI_VIDEO_AD_SLUGS.map((slug) => allPosts.find((post) => post.slug === slug)).filter(Boolean);

  return `
    <article class="page essay-page">
      <p class="back-link"><a href="/">Back to home</a></p>
      <h1>AI Video Ads Guides</h1>
      <p>Practical guides to AI video ads: what to make, how to brief it, how agencies produce it, and where AI gets it wrong. Below them, our video editing and repurposing guides.</p>
      <section class="blog-featured-block" aria-label="AI video ads guides">
        <h2>AI Video Ads</h2>
        <p class="empty-note">For D2C brands, agencies, edtech and newsrooms making AI video ads and explainers.</p>
        ${renderGuideCards(aiVideoAdPosts)}
      </section>
      <h2>Video Editing and Repurposing Guides</h2>
      <section class="blog-featured-block" aria-label="Newsroom video operations guides">
        <h2>Newsroom Video Operations Guides</h2>
        <p class="empty-note">Focused guides for publishers, broadcasters, video desks, and editorial operations teams improving AI-assisted newsroom video workflows without weakening editorial review.</p>
        ${renderGuideCards(newsroomWorkflowPosts)}
      </section>
      <section class="blog-featured-block" aria-label="Agency video operations guides">
        <h2>Agency Video Operations Guides</h2>
        <p class="empty-note">Focused guides for agencies managing client Shorts, white-label editing, batching, approval, QA, templates, metrics, outsourcing, and fast delivery.</p>
        ${renderGuideCards(agencyWorkflowPosts)}
      </section>
      <section class="blog-featured-block" aria-label="Video production operations guides">
        <h2>Video Production Operations Guides</h2>
        <p class="empty-note">Broader operations guides for teams reducing turnaround, increasing throughput, fixing review bottlenecks, scaling production, and managing high-volume video delivery.</p>
        ${renderGuideCards(videoOperationsPosts)}
      </section>
      <section class="blog-featured-block" aria-label="Service and tool evaluation guides">
        <h2>Service and Tool Evaluation Guides</h2>
        <p class="empty-note">Evaluation guides for choosing Shorts editing services, podcast clipping, AI video tools, managed editing, and alternatives to self-serve editing software.</p>
        ${renderGuideCards(serviceComparisonPosts)}
      </section>
      <section class="blog-featured-block" aria-label="Source-to-Shorts conversion guides">
        <h2>Source-to-Shorts Conversion Guides</h2>
        <p class="empty-note">Focused source-specific guides for turning podcasts, interviews, webinars, meetings, broadcasts, events, investor updates, sports footage, and civic recordings into Shorts.</p>
        ${renderGuideCards(sourceToShortsPosts)}
      </section>
      <section class="blog-featured-block" aria-label="Featured production guides and case studies">
        <h2>Featured Production Guides and Case Studies</h2>
        ${renderGuideCards(featuredPosts)}
      </section>
      <h2>All Blog Posts</h2>
      <div class="post-list">
        ${allPosts.map((post) => renderPostLink(post)).join("")}
      </div>
    </article>`;
}

function renderVideoRepurposingPage(page = null) {
  if (page) return renderVideoRepurposingChild(page);
  const hubMetrics = [
    ["Source", "Podcast, webinar, interview, lecture, YouTube video, or press conference"],
    ["Decision", "One useful moment with context, hook, captions, crop, and review"],
    ["Output", "A ready-to-post vertical Short for Shorts, Reels, TikTok, or LinkedIn"],
  ];

  return `
    <article class="page essay-page service-page video-repurposing-page">
      <p class="back-link"><a href="/">Back to home</a></p>
      <section class="service-hero video-repurposing-hero">
        <p class="kicker">${escapeHtml(videoRepurposingHub.kicker)}</p>
        <h1>${escapeHtml(videoRepurposingHub.headline)}</h1>
        <div class="hero-body">
          ${videoRepurposingHub.intro.map((item) => `<p>${escapeHtml(item)}</p>`).join("")}
        </div>
        <div class="hero-actions">
          <a class="creator-primary hero-button" href="/#access">Send a Long Video</a>
          <a class="creator-secondary hero-button" href="#repurposing-formats">Choose Source Format</a>
        </div>
      </section>
      <section class="landing-section split-section video-repurposing-overview">
        <div>
          <p class="kicker">Repurposing map</p>
          <h2>One long recording becomes one intentional Short.</h2>
        </div>
        <div class="repurposing-board creator-panel-muted" aria-label="Video repurposing workflow">
          ${hubMetrics
            .map(
              ([label, body], index) => `
                <div class="repurposing-board-row">
                  <span>${String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <strong>${escapeHtml(label)}</strong>
                    <p>${escapeHtml(body)}</p>
                  </div>
                </div>`
            )
            .join("")}
        </div>
      </section>
      <section class="landing-section writing-section" id="repurposing-formats">
        <p class="kicker">Source formats</p>
        <h2>Choose the source format you already have.</h2>
        ${renderLinkCards(
          videoRepurposingChildPages.map((item) => ({
            title: item.title,
            href: item.path,
            body: item.description,
          }))
        )}
      </section>
      <section class="landing-section split-section">
        <div>
          <p class="kicker">Workflow</p>
          <h2>How we keep the edit useful instead of generic.</h2>
        </div>
        <div class="stage-list">
          ${renderStageRows(videoRepurposingHub.workflow)}
        </div>
      </section>
      ${renderAuthoritySection()}
      <section class="landing-section access-section creator-panel" id="repurposing-order">
        <div>
          <p class="kicker">Send a source video</p>
          <h2>Get one focused Short back.</h2>
          <p>Share the recording, target platform, and what the Short should achieve. We handle the edit, captions, crop, polish, and upload-back.</p>
        </div>
      </section>
    </article>`;
}

function renderVideoRepurposingChild(page) {
  const relatedPages = page.relatedSlugs.map(getVideoRepurposingPage).filter(Boolean);

  return `
    <article class="page essay-page service-page video-repurposing-page">
      <p class="back-link"><a href="${escapeAttribute(VIDEO_REPURPOSING_BASE_PATH)}">Back to video repurposing</a></p>
      <section class="service-hero video-repurposing-hero">
        <p class="kicker">${escapeHtml(page.kicker)}</p>
        <h1>${escapeHtml(page.title)}</h1>
        <div class="hero-body">
          <p>${escapeHtml(page.problem)}</p>
          <p>${escapeHtml(page.outcome)}</p>
        </div>
        <div class="hero-actions">
          <a class="creator-primary hero-button" href="#repurposing-order">Send This Source</a>
          <a class="creator-secondary hero-button" href="${escapeAttribute(page.blogHref)}">Read Workflow Guide</a>
        </div>
      </section>
      <section class="landing-section writing-section">
        <p class="kicker">Fit</p>
        <h2>What makes this source worth repurposing.</h2>
        <div class="guide-link-grid source-fit-grid">
          <div class="guide-link-card creator-panel-muted">
            <span>Best moment</span>
            <small>${escapeHtml(page.bestMoment)}</small>
          </div>
          <div class="guide-link-card creator-panel-muted">
            <span>Avoid</span>
            <small>${escapeHtml(page.avoid)}</small>
          </div>
          <div class="guide-link-card creator-panel-muted">
            <span>Audience</span>
            <small>${escapeHtml(page.audience)}</small>
          </div>
        </div>
      </section>
      <section class="landing-section split-section">
        <div>
          <p class="kicker">Edit workflow</p>
          <h2>How we turn a ${escapeHtml(page.source.toLowerCase())} into a Short.</h2>
        </div>
        <div class="stage-list">
          ${renderStageRows(page.workflow)}
        </div>
      </section>
      <section class="landing-section split-section">
        <div>
          <p class="kicker">Handoff</p>
          <h2>What to send and what we check before delivery.</h2>
        </div>
        <div class="handoff-grid">
          ${renderChecklistCard("Send us", page.intake)}
          ${renderChecklistCard("Quality checks", page.qualityChecks)}
        </div>
      </section>
      <section class="landing-section writing-section">
        <p class="kicker">Related formats</p>
        <h2>Other source videos we can repurpose.</h2>
        ${renderLinkCards(
          relatedPages.map((item) => ({
            title: item.title,
            href: item.path,
            body: item.description,
          }))
        )}
      </section>
      ${renderAuthoritySection()}
      <section class="landing-section access-section creator-panel" id="repurposing-order">
        <div>
          <p class="kicker">Order this edit</p>
          <h2>Send the ${escapeHtml(page.source.toLowerCase())}. We will create the Short.</h2>
          <p>Include the source link or file, platform, and any names or approval rules we should respect. We return a captioned vertical Short ready for review or posting.</p>
        </div>
      </section>
    </article>`;
}

function renderStageRows(items) {
  return items
    .map(
      (item, index) => `
        <div class="stage-row">
          <span>${String(index + 1).padStart(2, "0")}</span>
          <p>${escapeHtml(item)}</p>
        </div>`
    )
    .join("");
}

function renderChecklistCard(title, items) {
  return `
    <div class="creator-panel-muted checklist-card">
      <h3>${escapeHtml(title)}</h3>
      <ul class="plain-list">
        ${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
      </ul>
    </div>`;
}

function renderAuthoritySection() {
  return `
    <section class="landing-section writing-section">
      <p class="kicker">References</p>
      <h2>Authority links used as publishing guardrails.</h2>
      ${renderLinkCards(videoRepurposingAuthorityLinks.map((link) => ({
        title: link.label,
        href: link.href,
        body: link.body,
      })))}
    </section>`;
}

function renderShortVideoEditorPage() {
  const editingSteps = [
    "Review the source video and find the strongest short-form moment.",
    "Shape the opening so the first seconds give viewers a reason to keep watching.",
    "Trim pauses, repeated setup, and context that does not help the final Short.",
    "Crop for vertical 9:16 viewing so the speaker, product, or key action stays visible.",
    "Add readable captions, clean sound, balance music, and export a ready-to-post file.",
  ];

  return `
    <article class="page essay-page service-page">
      <p class="back-link"><a href="/">Back to home</a></p>
      <section class="service-hero">
        <p class="kicker">Short video editor service</p>
        <h1>Short video editor for Reels, YouTube Shorts, TikTok, and LinkedIn.</h1>
        <div class="hero-body">
          <p>Dalaillama turns existing video into short-form content for YouTube Shorts, Instagram Reels, TikTok, LinkedIn, and similar vertical platforms.</p>
          <p>Send a long recording, podcast clip, webinar, interview, product demo, founder video, or raw phone footage. We manually edit the moment, add captions and sound polish, then return one finished Short within 30 minutes.</p>
        </div>
        <div class="hero-actions">
          <a class="creator-primary hero-button" href="/#access">Send Your Video</a>
          <a class="creator-secondary hero-button" href="/#order">See Order Details</a>
        </div>
      </section>
      <section class="landing-section split-section">
        <div>
          <p class="kicker">What the editor does</p>
          <h2>We make judgment calls a simple clipper misses.</h2>
        </div>
        <div class="stage-list">
          ${editingSteps
            .map(
              (item, index) => `
                <div class="stage-row">
                  <span>${String(index + 1).padStart(2, "0")}</span>
                  <p>${escapeHtml(item)}</p>
                </div>`
            )
            .join("")}
        </div>
      </section>
      <section class="landing-section essay-section">
        <p class="kicker">Who it is for</p>
        <h2>Useful for teams with footage, but no time to edit every small clip.</h2>
        <div class="essay-copy">
          <p>This works best when you already record useful material: podcasts, sales calls, expert interviews, lessons, product demos, webinars, events, or founder updates.</p>
          <p>The goal is not to make every possible clip. The goal is to find one good short-form idea inside the source, make it clear, and deliver it in a format that is ready to post.</p>
        </div>
      </section>
      <section class="landing-section writing-section" id="short-video-editor-resources">
        <p class="kicker">Short video editor resources</p>
        <h2>Helpful links for planning, editing, and polishing better Shorts.</h2>
        ${renderLinkCards(SHORT_VIDEO_EDITOR_RESOURCES)}
      </section>
      <section class="landing-section essay-section">
        <p class="kicker">FAQ</p>
        <h2>Common questions before sending a clip.</h2>
        <div class="faq-list">
          ${SHORT_VIDEO_EDITOR_FAQ.map(
            (item) => `
              <details class="faq-item creator-panel-muted">
                <summary>${escapeHtml(item.question)}</summary>
                <p>${escapeHtml(item.answer)}</p>
              </details>`
          ).join("")}
        </div>
      </section>
    </article>`;
}

function renderPost(post) {
  return `
    <article class="page essay-page">
      <p class="back-link"><a href="/">Back to home</a></p>
      <p class="kicker">${escapeHtml(post.updated ? `Updated ${post.updated}` : post.date)}</p>
      <h1>${escapeHtml(post.title)}</h1>
      <div class="post-body">${renderMarkdown(post.body)}</div>
      ${isClipperGuide(post.slug) ? `<aside class="clipper-banner"><h3>${escapeHtml(CLIPPER_BANNER.title)}</h3><p>${escapeHtml(CLIPPER_BANNER.body)}</p><a class="creator-primary hero-button" href="${CLIPPER_PATH}">${escapeHtml(CLIPPER_BANNER.cta)}</a></aside>` : ""}
      <p class="back-link"><a href="/blog">Back to blogs & case studies</a></p>
    </article>`;
}

function renderGuideCards(featuredPosts) {
  return `
    <div class="guide-link-grid">
      ${featuredPosts
        .map(
          (post) => `
            <a class="guide-link-card creator-panel-muted" href="/blog/${escapeAttribute(post.slug)}">
              <span>${escapeHtml(post.title)}</span>
              <small>${escapeHtml(post.description)}</small>
            </a>`
        )
        .join("")}
    </div>`;
}

function renderLinkCards(links) {
  return `
    <div class="guide-link-grid">
      ${links
        .map(
          (link) => `
            <a class="guide-link-card creator-panel-muted" href="${escapeAttribute(link.href)}">
              <span>${escapeHtml(link.title)}</span>
              <small>${escapeHtml(link.body)}</small>
            </a>`
        )
        .join("")}
    </div>`;
}

function renderWritingLink(post) {
  return `
    <a class="writing-link" href="/blog/${escapeAttribute(post.slug)}">
      <span>${escapeHtml(post.title)}</span>
      <small>${escapeHtml(post.date)}</small>
    </a>`;
}

function renderPostLink(post) {
  return `
    <a class="post-link" href="/blog/${escapeAttribute(post.slug)}">
      <span>${escapeHtml(post.title)}</span>
      <small>${escapeHtml(post.date)}</small>
    </a>`;
}

function buildSitemap(allPosts) {
  const urls = [
    {
      loc: "/",
      lastmod: CURRENT_LASTMOD,
      changefreq: "weekly",
      priority: "1.0",
    },
    {
      loc: "/hire-ai-video-creator",
      lastmod: CURRENT_LASTMOD,
      changefreq: "weekly",
      priority: "0.9",
    },
    {
      loc: "/wedding-invitation-video",
      lastmod: CURRENT_LASTMOD,
      changefreq: "weekly",
      priority: "0.9",
    },
    {
      loc: "/wedding-invitation-with-rsvp",
      lastmod: CURRENT_LASTMOD,
      changefreq: "weekly",
      priority: "0.9",
    },
    {
      loc: BRIDAL_FILM_PATH,
      lastmod: "2027-01-01",
      changefreq: "weekly",
      priority: "0.8",
    },
    {
      loc: "/free-wedding-invitation-maker",
      lastmod: "2026-12-30",
      changefreq: "weekly",
      priority: "0.9",
    },
    {
      loc: CLIPPER_PATH,
      lastmod: "2026-12-30",
      changefreq: "weekly",
      priority: "0.8",
    },
    ...weddingVideoGuides.map((guide) => ({
      loc: weddingVideoGuidePath(guide),
      lastmod: "2026-12-19",
      changefreq: "monthly",
      priority: "0.85",
    })),
    {
      loc: "/short-video-editor",
      lastmod: CURRENT_LASTMOD,
      changefreq: "weekly",
      priority: "0.9",
    },
    {
      loc: VIDEO_REPURPOSING_BASE_PATH,
      lastmod: CURRENT_LASTMOD,
      changefreq: "weekly",
      priority: "0.9",
    },
    ...videoRepurposingChildPages.map((page) => ({
      loc: page.path,
      lastmod: CURRENT_LASTMOD,
      changefreq: "weekly",
      priority: "0.85",
    })),
    {
      loc: "/blog",
      lastmod: CURRENT_LASTMOD,
      changefreq: "monthly",
      priority: "0.6",
    },
    ...allPosts.map((post) => ({
      loc: `/blog/${post.slug}`,
      lastmod: isoDate(post.updated) || isoDate(post.date) || CURRENT_LASTMOD,
      changefreq: "monthly",
      priority: post.slug.startsWith("turn-") ? "0.8" : "0.7",
    })),
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(renderSitemapUrl).join("\n")}
</urlset>
`;
}

function renderSitemapUrl(item) {
  return `  <url>
    <loc>${escapeXml(`${SITE_URL}${item.loc}`)}</loc>
    <lastmod>${escapeXml(item.lastmod)}</lastmod>
    <changefreq>${escapeXml(item.changefreq)}</changefreq>
    <priority>${escapeXml(item.priority)}</priority>
  </url>`;
}

function renderMarkdown(markdown) {
  const blocks = markdown
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return blocks
    .map((block) => {
      if (block.startsWith("# ")) return `<h1>${escapeHtml(block.replace(/^# /, ""))}</h1>`;
      if (block.startsWith("## ")) return `<h2>${escapeHtml(block.replace(/^## /, ""))}</h2>`;
      if (block.startsWith("### ")) return `<h3>${escapeHtml(block.replace(/^### /, ""))}</h3>`;

      const imageMatch = block.match(/^!\[(.*?)\]\((.*?)\)$/);
      if (imageMatch) {
        return `
          <figure class="post-figure">
            <img src="${escapeAttribute(imageMatch[2])}" alt="${escapeAttribute(imageMatch[1])}" loading="lazy" />
            ${imageMatch[1] ? `<figcaption>${escapeHtml(imageMatch[1])}</figcaption>` : ""}
          </figure>`;
      }

      if (isTable(block)) return renderTable(block);

      if (isOrderedList(block)) {
        return `
          <ol class="plain-list">
            ${block
              .split("\n")
              .map((item) => `<li>${formatInline(item.replace(/^\d+\.\s+/, ""))}</li>`)
              .join("")}
          </ol>`;
      }

      if (block.startsWith("- ")) {
        return `
          <ul class="plain-list">
            ${block
              .split("\n")
              .map((item) => `<li>${formatInline(item.replace(/^- /, ""))}</li>`)
              .join("")}
          </ul>`;
      }

      return `<p>${formatInline(block.replace(/\n/g, " "))}</p>`;
    })
    .join("");
}

function isOrderedList(block) {
  return block.split("\n").every((line) => /^\d+\.\s+/.test(line));
}

function renderTable(block) {
  const lines = block.split("\n").filter(Boolean);
  const headers = splitTableRow(lines[0]);
  const rows = lines.slice(2).map(splitTableRow);
  return `
    <div class="post-table-wrap">
      <table class="post-table">
        <thead>
          <tr>${headers.map((header) => `<th>${formatInline(header)}</th>`).join("")}</tr>
        </thead>
        <tbody>
          ${rows
            .map((row) => `<tr>${row.map((cell) => `<td>${formatInline(cell)}</td>`).join("")}</tr>`)
            .join("")}
        </tbody>
      </table>
    </div>`;
}

function formatInline(text) {
  const parts = [];
  const inlinePattern = /(\*\*[^*]+?\*\*|\[[^\]]+?\]\([^)]+?\))/g;
  let cursor = 0;
  let match;

  while ((match = inlinePattern.exec(text)) !== null) {
    if (match.index > cursor) parts.push(text.slice(cursor, match.index));
    parts.push(match[0]);
    cursor = match.index + match[0].length;
  }

  if (cursor < text.length) parts.push(text.slice(cursor));

  return parts
    .map((part) => {
      const linkMatch = part.match(/^\[([^\]]+?)\]\(([^)]+?)\)$/);
      if (linkMatch) {
        const external = /^https?:\/\//.test(linkMatch[2]) ? ' target="_blank" rel="nofollow noopener noreferrer"' : "";
        return `<a href="${escapeAttribute(linkMatch[2])}"${external}>${escapeHtml(linkMatch[1])}</a>`;
      }
      if (part.startsWith("**") && part.endsWith("**")) {
        return `<strong>${escapeHtml(part.slice(2, -2))}</strong>`;
      }
      return escapeHtml(part);
    })
    .join("");
}

function setMeta(html, attribute, name, content) {
  const tag = `<meta ${attribute}="${escapeAttribute(name)}" content="${escapeAttribute(content || "")}" />`;
  const pattern = new RegExp(`<meta\\s+${attribute}="${escapeRegExp(name)}"[^>]*>`, "i");
  if (pattern.test(html)) return html.replace(pattern, tag);
  return html.replace("</head>", `    ${tag}\n  </head>`);
}

function setCanonical(html, href) {
  const tag = `<link rel="canonical" href="${escapeAttribute(href)}" />`;
  if (/<link\s+rel="canonical"[^>]*>/i.test(html)) {
    return html.replace(/<link\s+rel="canonical"[^>]*>/i, tag);
  }
  return html.replace("</head>", `    ${tag}\n  </head>`);
}

function injectJsonLd(html, id, data) {
  const escapedJson = JSON.stringify(data).replace(/</g, "\\u003c");
  const tag = `<script type="application/ld+json" id="${escapeAttribute(id)}">${escapedJson}</script>`;
  const pattern = new RegExp(`<script[^>]+id="${escapeRegExp(id)}"[\\s\\S]*?<\\/script>`, "i");
  if (pattern.test(html)) return html.replace(pattern, tag);
  return html.replace("</head>", `    ${tag}\n  </head>`);
}

function featuredPostsFrom(allPosts) {
  return FEATURED_GUIDE_SLUGS.map((slug) => allPosts.find((post) => post.slug === slug)).filter(Boolean);
}

function isTable(block) {
  const lines = block.split("\n");
  return lines.length >= 2 && lines[0].includes("|") && /^\|?\s*:?-{3,}:?\s*\|/.test(lines[1]);
}

function splitTableRow(line) {
  return line
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function firstHeading(body) {
  return body
    .split("\n")
    .find((line) => line.startsWith("# "))
    ?.replace(/^# /, "")
    .trim();
}

function firstImage(body) {
  const match = body.match(/!\[([^\]]*)\]\(([^)]+)\)/);
  return match ? { alt: match[1], src: match[2] } : null;
}

function stripLeadingH1(body) {
  return body.replace(/^# .+\n+/, "").trim();
}

function plainText(markdown) {
  return markdown
    .replace(/!\[[^\]]*]\([^)]+\)/g, "")
    .replace(/\[([^\]]+)]\([^)]+\)/g, "$1")
    .replace(/[#*_`>|-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isoDate(displayDate) {
  const months = {
    january: "01",
    february: "02",
    march: "03",
    april: "04",
    may: "05",
    june: "06",
    july: "07",
    august: "08",
    september: "09",
    october: "10",
    november: "11",
    december: "12",
  };
  const match = String(displayDate || "").trim().match(/^([A-Za-z]+)\s+(\d{1,2}),\s+(\d{4})$/);
  if (!match) return "";
  const month = months[match[1].toLowerCase()];
  if (!month) return "";
  return `${match[3]}-${month}-${match[2].padStart(2, "0")}`;
}

function absoluteUrl(value) {
  if (!value) return `${SITE_URL}${DEFAULT_SOCIAL_IMAGE}`;
  if (/^https?:\/\//i.test(value)) return value;
  return `${SITE_URL}${value.startsWith("/") ? value : `/${value}`}`;
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeAttribute(value) {
  return escapeHtml(value).replace(/"/g, "&quot;");
}

function escapeXml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

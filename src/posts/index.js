import planShort from "./how-to-plan-a-youtube-short.md?raw";
import weddingRsvp from "./wedding-invitation-website-with-rsvp.md?raw";
import digitalKankotri from "./digital-kankotri.md?raw";
import nikahInvitation from "./nikah-invitation-card-online.md?raw";
import marathiWedding from "./marathi-wedding-invitation-online.md?raw";
import weddingEInvite from "./wedding-e-invite.md?raw";
import weddingInvitationMaker from "./wedding-invitation-maker-india.md?raw";
import aiWeddingVideo from "./ai-wedding-video.md?raw";
import weddingVideoPhotos from "./wedding-invitation-video-with-photos.md?raw";
import whatsappWedding from "./whatsapp-wedding-invitation.md?raw";
import hindiWedding from "./hindi-wedding-invitation-online.md?raw";
import aiVideoAdsD2cBrands from "./ai-video-ads-d2c-brands.md?raw";
import howToHireAiVideoCreator from "./how-to-hire-an-ai-video-creator.md?raw";
import aiVideoCreatorForBrands from "./ai-video-creator-for-brands.md?raw";
import aiVideoCreatorOrTool from "./ai-video-creator-or-ai-video-tool.md?raw";
import aiVideoNewsAgencies from "./ai-video-news-agencies.md?raw";
import aiVideoEdtech from "./ai-video-edtech.md?raw";
import aiVideoAdsAgencyTutorial from "./ai-video-ads-agency-tutorial.md?raw";
import hooks from "./youtube-shorts-hooks.md?raw";
import shotList from "./what-is-a-shot-list.md?raw";
import storyboardShort from "./storyboard-youtube-short.md?raw";
import talkingHeadLighting from "./talking-head-video-lighting.md?raw";
import phoneProfessional from "./professional-videos-with-phone.md?raw";
import reviewFootage from "./review-footage-before-editing.md?raw";
import audioQuality from "./improve-audio-quality-in-videos.md?raw";
import phoneFootageProfessional from "./make-phone-footage-look-professional.md?raw";
import creatorWorkflow from "./creator-production-workflow.md?raw";
import reelPatternsWorthEditing from "./reel-patterns-worth-editing.md?raw";
import learnVideoEditing from "./how-to-learn-video-editing.md?raw";
import shortFormVideoEditorAttentionSpan from "./short-form-video-editor-attention-span.md?raw";
import redditShortsEditingWorkflow from "./reddit-shorts-editing-workflow.md?raw";
import aiVideoEditingNewsrooms from "./ai-video-editing-newsrooms.md?raw";
import rajShamaniSubscribers from "./how-raj-shamani-got-22-million-subscribers.md?raw";
import samayRainaMembers from "./how-samay-raina-got-1-million-paying-members.md?raw";
import aiVideoWorkflowDigitalPublishers from "./ai-video-workflow-digital-publishers.md?raw";
import videoProductionWorkflow from "./video-production-workflow.md?raw";
import videoEditingWorkflow from "./video-editing-workflow.md?raw";
import videoProductionChecklist from "./video-production-checklist.md?raw";
import ultimateGuideToVideoRepurposing from "./ultimate-guide-to-video-repurposing.md?raw";
import aiVideoProcessD2cBrands from "./ai-video-process-d2c-brands.md?raw";
import aiVideoGenerationProcess from "./ai-video-generation-process.md?raw";
import scalingAiVideoProduction from "./scaling-ai-video-production.md?raw";
import reduceAiVideoProductionCost from "./reduce-ai-video-production-cost.md?raw";
import onDemandCreatorService from "./on-demand-creator-service.md?raw";
import creatorSalesOnDalaillama from "./creator-sales-on-dalaillama.md?raw";
import d2cVideoAdsWithoutFreelancerHassle from "./d2c-video-ads-without-freelancer-hassle.md?raw";
import adMakingFundamentalsD2c from "./ad-making-fundamentals-d2c.md?raw";
import brandPerceptionPropagandaTheory from "./brand-perception-propaganda-theory.md?raw";
import partitionHistoryShortVideo from "./partition-history-short-video.md?raw";
import historyOfZeroShunya from "./history-of-zero-shunya.md?raw";
import cockroachSpyShortVideo from "./cockroach-spy-short-video.md?raw";
import meaningfulShortVideoAi from "./meaningful-short-video-ai.md?raw";
import storyboardShortsWithImages from "./storyboard-shorts-with-images.md?raw";
import dpShortsWithImages from "./dp-shorts-with-images.md?raw";
import lightingShortsWithImages from "./lighting-shorts-with-images.md?raw";
import { agencyWorkflowPosts } from "./agencyWorkflowPosts.js";
import { newsroomWorkflowPosts } from "./newsroomWorkflowPosts.js";
import { programmaticShortsPosts } from "./programmaticShortsPosts.js";
import { serviceComparisonPosts } from "./serviceComparisonPosts.js";
import { videoOperationsPosts } from "./videoOperationsPosts.js";

const rawPosts = [
  aiWeddingVideo,
  weddingInvitationMaker,
  weddingRsvp,
  digitalKankotri,
  nikahInvitation,
  marathiWedding,
  weddingEInvite,
  weddingVideoPhotos,
  whatsappWedding,
  hindiWedding,
  aiVideoAdsD2cBrands,
  aiVideoAdsAgencyTutorial,
  aiVideoEdtech,
  aiVideoNewsAgencies,
  creatorSalesOnDalaillama,
  onDemandCreatorService,
  d2cVideoAdsWithoutFreelancerHassle,
  adMakingFundamentalsD2c,
  brandPerceptionPropagandaTheory,
  aiVideoGenerationProcess,
  reduceAiVideoProductionCost,
  scalingAiVideoProduction,
  aiVideoProcessD2cBrands,
  aiVideoWorkflowDigitalPublishers,
  aiVideoEditingNewsrooms,
  rajShamaniSubscribers,
  samayRainaMembers,
  videoProductionWorkflow,
  videoEditingWorkflow,
  videoProductionChecklist,
  ultimateGuideToVideoRepurposing,
  redditShortsEditingWorkflow,
  learnVideoEditing,
  reelPatternsWorthEditing,
  shortFormVideoEditorAttentionSpan,
  partitionHistoryShortVideo,
  historyOfZeroShunya,
  cockroachSpyShortVideo,
  meaningfulShortVideoAi,
  lightingShortsWithImages,
  dpShortsWithImages,
  storyboardShortsWithImages,
  planShort,
  hooks,
  shotList,
  storyboardShort,
  talkingHeadLighting,
  phoneProfessional,
  reviewFootage,
  audioQuality,
  phoneFootageProfessional,
  creatorWorkflow,
  howToHireAiVideoCreator,
  aiVideoCreatorForBrands,
  aiVideoCreatorOrTool,
];

const markdownPosts = rawPosts.map(parsePost);

export const posts = [
  ...markdownPosts.slice(0, 18),
  ...newsroomWorkflowPosts,
  ...agencyWorkflowPosts,
  ...videoOperationsPosts,
  ...serviceComparisonPosts,
  markdownPosts[18],
  ...programmaticShortsPosts,
  ...markdownPosts.slice(19),
];

export function getPostBySlug(slug) {
  return posts.find((post) => post.slug === slug);
}

function parsePost(source) {
  // A checkout on Windows turns posts into CRLF; read them the same either way.
  const raw = source.replace(/\r\n/g, "\n");
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const frontmatter = match ? parseFrontmatter(match[1]) : {};
  const body = match ? match[2].trim() : raw.trim();
  return {
    title: frontmatter.title || firstHeading(body) || "Untitled",
    slug: frontmatter.slug || slugify(frontmatter.title || firstHeading(body) || "untitled"),
    description: frontmatter.description || "",
    keywords: frontmatter.keywords || [],
    readingTime: frontmatter.readingTime || "",
    date: frontmatter.date || "",
    updated: frontmatter.updated || "",
    body: stripLeadingH1(body),
    heroImage: frontmatter.ogImage || firstImage(body)?.src || "",
    heroImageAlt: frontmatter.ogImageAlt || firstImage(body)?.alt || "",
    imagePrompts: frontmatter.imagePrompts || {},
    relatedArticles: frontmatter.relatedArticles || [],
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
    return value.slice(1, -1).split(",").map((item) => item.trim().replace(/^"|"$/g, "")).filter(Boolean);
  }
  return value.replace(/^"|"$/g, "");
}

function firstHeading(body) {
  return body.split("\n").find((line) => line.startsWith("# "))?.replace(/^# /, "").trim();
}

function stripLeadingH1(body) {
  return body.replace(/^# .+\n+/, "").trim();
}

function firstImage(body) {
  const match = body.match(/!\[([^\]]*)\]\(([^)]+)\)/);
  return match ? { alt: match[1], src: match[2] } : null;
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

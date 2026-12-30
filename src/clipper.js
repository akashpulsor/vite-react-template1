// Clipper: the long-video-to-Shorts tool we are building. One promise only: long video in, Shorts out. Not live
// yet: /ai-shorts-clipper explains it and collects a waitlist (POST /api/waitlist). The app page and the
// prerendered first paint both read their words from here, so the two never drift apart.

export const CLIPPER_PATH = "/ai-shorts-clipper";

export const CLIPPER_SEO = {
  title: "AI Shorts Clipper: Long Video to Shorts in Minutes (Early Access) | Dalaillama",
  description: "Upload a live stream, podcast, news bulletin or webinar: Clipper finds the moments worth clipping, you pick, and it cuts captioned vertical Shorts in minutes. Join the waitlist.",
};

export const CLIPPER_HERO = {
  kicker: "Coming soon · Dalaillama Clipper",
  title: "Long video in. Ready-to-post Shorts out, in minutes.",
  body: "Upload a live stream, podcast, news bulletin, webinar or match. Clipper finds the moments worth clipping and scores each one, you pick the ones you like, and it cuts them into vertical Shorts with captions, while you wait.",
};

/** The three stages the hero animation plays, in order. */
export const CLIPPER_STAGES = [
  ["Upload", "Drop in the full recording: a 2-hour stream, a 40-minute bulletin, a 1-hour webinar."],
  ["Pick the moments", "Clipper lists the best moments, each scored on hook, payoff and how well it stands alone. Keep the ones you like."],
  ["Shorts in minutes", "Each pick comes back vertical, framed on the speaker, with captions, ready for Shorts, Reels and TikTok."],
];

/** Sample moments the animation shows being found in an upload. */
export const CLIPPER_MOMENTS = [
  ["00:14:32", "The answer everyone asked for", 94],
  ["00:41:08", "The surprising number", 88],
  ["01:02:51", "The funny moment", 81],
  ["01:37:15", "The one-line takeaway", 76],
];

export const CLIPPER_USES = [
  ["News production", "Bulletins, press conferences and debates turned into vertical news clips while the story is still breaking, with captions viewers can read on mute."],
  ["Podcasts and talk shows", "Every episode into a week of Shorts: the strongest answers, each one a clip that makes sense on its own."],
  ["Live streams and gaming", "Hours of stream into the moments worth watching again, without scrubbing the replay yourself."],
  ["Webinars, lectures and meetings", "The one slide, the one answer, the one tip: short clips your audience will actually watch."],
];

/** What the waitlist asks first: what they would clip. Several may be picked; codes are what the server accepts. */
export const CLIPPER_CONTENT = [
  ["NEWS", "News"],
  ["PODCAST", "Podcasts / talks"],
  ["STREAM", "Live streams / gaming"],
  ["WEBINAR", "Webinars / meetings"],
  ["SPORTS", "Sports"],
  ["OTHER", "Something else"],
];

/** The guides on the same job, linked from the Clipper page: [slug, label]. */
/** Two case studies shown with photos above the guides (free-licence photos, credited). */
export const CLIPPER_STORIES = [
  { slug: "how-raj-shamani-got-22-million-subscribers", title: "How Raj Shamani got 22 million subscribers", line: "One long conversation, dozens of clips, 1.4 billion views a month.", img: "https://upload.wikimedia.org/wikipedia/commons/0/0a/Raj_Shamani.jpg", alt: "Raj Shamani", credit: "Photo: JeevanPant, CC0, Wikimedia Commons" },
  { slug: "how-samay-raina-got-1-million-paying-members", title: "How Samay Raina got 1 million paying members", line: "Free clips everywhere, paid episodes inside.", img: "https://upload.wikimedia.org/wikipedia/commons/1/16/Samay_Raina_at_the_premiere_of_Fateh.jpg", alt: "Samay Raina", credit: "Photo: Bollywood Hungama, CC BY 3.0, Wikimedia Commons" },
];

export const CLIPPER_READING = [
  ["turn-live-stream-into-shorts", "Live stream to Shorts"],
  ["turn-podcast-into-shorts", "Podcast to Shorts"],
  ["turn-webinar-into-shorts", "Webinar to Shorts"],
  ["turn-news-broadcast-into-shorts", "News broadcast to Shorts"],
  ["turn-press-conference-into-shorts", "Press conference to Shorts"],
  ["turn-youtube-video-into-shorts", "YouTube video to Shorts"],
  ["turn-google-meet-recording-into-shorts", "Google Meet recording to Shorts"],
  ["turn-microsoft-teams-recording-into-shorts", "Microsoft Teams recording to Shorts"],
  ["turn-match-highlights-into-shorts", "Match highlights to Shorts"],
  ["youtube-shorts-hooks", "Hooks for YouTube Shorts"],
  ["content-repurposing-workflow", "A content repurposing workflow"],
  ["ai-video-editing-newsrooms", "AI video editing for newsrooms"],
];

// Readers of these guides are the people Clipper is for, so each of them gets the waitlist banner.
const CLIPPER_GUIDES = new Set([
  "ultimate-guide-to-video-repurposing", "ai-video-editing-newsrooms", "ai-video-news-agencies",
  "ai-video-workflow-digital-publishers", "youtube-shorts-hooks", "reddit-shorts-editing-workflow",
  "short-form-video-editor-attention-span", "how-to-plan-a-youtube-short", "storyboard-youtube-short",
  "reel-patterns-worth-editing", "video-editing-workflow", "dp-shorts-with-images",
]);

export function isClipperGuide(slug = "") {
  return slug.startsWith("turn-") || /repurpos|shorts|clip|video-editing-(tool|service)|alternative/.test(slug) || CLIPPER_GUIDES.has(slug);
}

export const CLIPPER_BANNER = {
  title: "We're building a tool that does this in minutes.",
  body: "Upload the long video, pick from the best moments it finds, and get captioned vertical Shorts back while you wait. Join the early access list.",
  cta: "Join the Clipper waitlist",
};

// The network (posts in NETWORK_POSTS end with a short poll about it, posted to the same /api/waitlist).
export const NETWORK_POSTS = new Set(["how-raj-shamani-got-22-million-subscribers", "how-samay-raina-got-1-million-paying-members"]);

/** Would they want the network before Clipper? Codes are what the server accepts. */
export const NETWORK_PRIORITY = [
  ["NETWORK_FIRST", "Yes, the network first"],
  ["CLIPPER_FIRST", "No, Clipper first"],
  ["BOTH", "I want both"],
];

/** Which side of the barter they are on. */
export const NETWORK_SIDE = [
  ["CREATOR", "I make the long videos"],
  ["PUBLISHER", "I'd publish clips on my accounts"],
];

/** Their audience today, so we know who the network is for. */
export const AUDIENCE = [
  ["UNDER_10K", "Under 10K"],
  ["10K_100K", "10K–100K"],
  ["100K_1M", "100K–1M"],
  ["1M_PLUS", "1M+"],
];

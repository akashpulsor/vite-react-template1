// The plans' prices, for pages that can't ask the server (the wedding page, meta tags, the demo card).
// A real launch price until the end of 14 Jan 2027 (IST), then ₹500 more each: it does rise.
// Keep in step with pre-production-service InvitationProperties (introPrices, planPrices,
// introEndsAt); the server alone decides what a couple is charged.
//   FREE        the e-card at its link, with our logo and one note from us; up to 100 guests
//   GUESTS      card + guest management: any number of guests, each greeted by name on their card
//   VIDEO       GUESTS + the card as a video, with a song they upload
//   VIDEO_MUSIC VIDEO + a song made for them with AI
export const LAUNCH_PRICE = { GUESTS: 1499, VIDEO: 1999, VIDEO_MUSIC: 2499 };
export const REGULAR_PRICE = { GUESTS: 1999, VIDEO: 2499, VIDEO_MUSIC: 2999 };
export const PRICE_RISES_AT = Date.parse("2027-01-14T18:30:00Z");
export const LAUNCH_ENDS_LABEL = "14 Jan";
export const RISE_LABEL = "15 Jan";
export const FREE_GUEST_LIMIT = 100;

/** The paid plans, cheapest first, as the studio and the wedding page list them. */
export const PLANS = [
  { code: "GUESTS", name: "Card + guest management", short: "Each guest sees their own name on the card" },
  { code: "VIDEO", name: "Card video", short: "Your card as a video, with your own song" },
  { code: "VIDEO_MUSIC", name: "Card video + AI song", short: "The video, with a song made for you with AI" },
];
const RANK = { FREE: 0, LINK: 1, GUESTS: 2, VIDEO: 3, VIDEO_MUSIC: 4 };

/** A card on {@code plan} already has everything {@code wanted} gives (same order as the server's CardPlan). */
export const planIncludes = (plan, wanted) => plan != null && (RANK[plan] ?? -1) >= RANK[wanted];

export const launchOn = (now = Date.now()) => now < PRICE_RISES_AT;

/** Whole rupees a plan costs now. */
export const priceNow = (plan = "GUESTS", now = Date.now()) => (launchOn(now) ? LAUNCH_PRICE : REGULAR_PRICE)[plan];

export const inr = (rupees) => "₹" + rupees.toLocaleString("en-IN");

/** "₹1,999 from 15 Jan" while the launch price runs, "" after. Never a struck-out "was" price. */
export const riseNote = (plan = "GUESTS", now = Date.now()) =>
  launchOn(now) ? `${inr(REGULAR_PRICE[plan])} from ${RISE_LABEL}` : "";

// Set by the video pages' buttons, so the studio's Publish tab opens on the card video plan.
export const WANT_VIDEO_KEY = "inv_want_video";

/** The studio tab that a move up to this plan unlocks, opened straight after paying. */
export const unlockedTab = (plan) => (plan === "VIDEO_MUSIC" ? "music" : plan === "VIDEO" ? "cardvideo" : "guests");

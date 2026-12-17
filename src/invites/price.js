// The card's price, for pages that can't ask the server (the wedding page, meta tags, the demo card).
// A real launch price: ₹1,999 until the end of 31 Dec 2026 (IST), then ₹2,500 — it does rise.
// Keep in step with pre-production-service InvitationProperties (introPrices, planPrices,
// introEndsAt); the server alone decides what a couple is charged.
export const LAUNCH_PRICE = { LINK: 1999, GUESTS: 2999 };
export const REGULAR_PRICE = { LINK: 2500, GUESTS: 3500 };
export const PRICE_RISES_AT = Date.parse("2026-12-31T18:30:00Z");
export const LAUNCH_ENDS_LABEL = "31 Dec";
export const RISE_LABEL = "1 Jan";

export const launchOn = (now = Date.now()) => now < PRICE_RISES_AT;

/** Whole rupees a plan costs now. */
export const priceNow = (plan = "LINK", now = Date.now()) => (launchOn(now) ? LAUNCH_PRICE : REGULAR_PRICE)[plan];

export const inr = (rupees) => "₹" + rupees.toLocaleString("en-IN");

/** "₹2,500 from 1 Jan" while the launch price runs, "" after. Never a struck-out "was" price. */
export const riseNote = (plan = "LINK", now = Date.now()) =>
  launchOn(now) ? `${inr(REGULAR_PRICE[plan])} from ${RISE_LABEL}` : "";

// The invitation video made by our team within 24 hours, bought with the card: server's
// InvitationProperties.videoWithCardPaise. Card + video = ₹3,499 at the launch price.
export const VIDEO_ADDON = 1500;
export const withVideoNow = (plan = "LINK", now = Date.now()) => priceNow(plan, now) + VIDEO_ADDON;
export const withVideoRiseNote = (plan = "LINK", now = Date.now()) =>
  launchOn(now) ? `${inr(REGULAR_PRICE[plan] + VIDEO_ADDON)} from ${RISE_LABEL}` : "";

// Set by the video page's buttons, so the studio's pay step opens on "Card with video".
export const WANT_VIDEO_KEY = "inv_want_video";

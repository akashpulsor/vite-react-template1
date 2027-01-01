// Where couples drop off in the studio. Each step goes to Google Analytics as studio_<step> (so a
// funnel exploration can be built from them) and to Clarity as a custom event, so recordings can be
// filtered to the people who reached a step and left. Nothing personal is sent: only the step, the
// design code, the tab and, for a payment, the amount.
import { trackEvent, trackMetaEvent } from "../analytics.js";

function clarity(...args) {
  try { if (typeof window !== "undefined" && typeof window.clarity === "function") window.clarity(...args); } catch { /* blocked */ }
}

/** The Clarity event name for a step: a tab's step names the tab, so each tab can be filtered on. */
export function clarityName(step, params = {}) {
  return `studio_${step}${params.tab ? `_${params.tab}` : ""}`;
}

let lastStep = "";

/** The furthest named place they reached, e.g. "design_view" or "tab_couple": what "left" reports. */
export function lastStudioStep() {
  return lastStep;
}

export function studioStep(step, params = {}) {
  trackEvent(`studio_${step}`, { event_category: "invite_studio", ...params });
  clarity("event", clarityName(step, params));
  clarity("set", "studio_step", step);
  // A card going live at its own link (free or paid) is what the free-card ads are judged on: Meta
  // gets it as CompleteRegistration, so a campaign can optimise for people who actually publish.
  if (step === "published") trackMetaEvent("CompleteRegistration", { content_name: "Card published", plan: params.plan || "PAID" });
  // Help and leaving are about the step, not steps themselves: they must not overwrite it.
  if (!step.startsWith("help_") && !step.startsWith("exit_") && step !== "left") lastStep = clarityName(step, params).replace(/^studio_/, "");
}

/** The Clarity event for leaving at a step, so recordings can be filtered to "left at the couple tab". */
export function leftName(step) {
  return `studio_left_${step || "start"}`;
}

/** Once per page: when they hide the tab or close it, tag the step they were on. */
export function watchLeaving(win = typeof window === "undefined" ? null : window) {
  if (!win || win.__studioLeaving) return;
  win.__studioLeaving = true;
  let reported = "";
  const report = () => {
    if (reported === lastStep) return; // hidden twice on one step: once is enough
    reported = lastStep;
    trackEvent("studio_left", { event_category: "invite_studio", step: lastStep || "start" });
    clarity("event", leftName(lastStep));
    clarity("set", "studio_left_at", lastStep || "start");
  };
  win.document.addEventListener("visibilitychange", () => { if (win.document.visibilityState === "hidden") report(); });
  win.addEventListener("pagehide", report);
}

/** A payment that went through: GA4's own purchase event (importable into Google Ads as the
 * conversion, with its value), the Meta Purchase, and a Clarity tag so paid sessions stand out. */
export function studioPaid({ paymentId, amountPaise, description }) {
  const value = Math.round(amountPaise || 0) / 100;
  trackEvent("purchase", { event_category: "invite_studio", transaction_id: paymentId, value, currency: "INR", items: [{ item_name: description || "Invitation" }] });
  trackMetaEvent("Purchase", { value, currency: "INR" });
  clarity("event", "studio_paid");
  clarity("set", "studio_paid", "yes");
  clarity("upgrade", "paid");
}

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

export function studioStep(step, params = {}) {
  trackEvent(`studio_${step}`, { event_category: "invite_studio", ...params });
  clarity("event", clarityName(step, params));
  clarity("set", "studio_step", step);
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

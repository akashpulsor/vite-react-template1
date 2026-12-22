// What the "Talk to a professional" pop-up sends: plain functions, so tests can run them.
import { reasonLine } from "./exitReasons.js";

/** What we tell the maker they were doing, from the step, the design in view and why they paused. */
export function helpContext(step, design, reason) {
  const where = step ? step.replace(/_/g, " ") : "the design gallery";
  return [`Left at: ${where}`, design && `Design: ${design}`, reasonLine(reason)].filter(Boolean).join(" · ");
}

export function callbackBody({ phone, name, step, design, reason }) {
  return { plan: "CALLBACK", phone: phone.trim(), name: name.trim(), message: helpContext(step, design, reason), source: "invite_studio", website: "" };
}

// Waitlist sign-ups, from two places, both posted here: the Clipper page (what they would clip) and
// the network poll at the end of the network posts (whether they want the network before Clipper,
// which side they are on, their audience). Email is required: a work address tells a company from a
// person. A WhatsApp number is optional. Saved in KV under waitlist:* so none is lost, then mailed
// to the owner like a landing lead.
import { notifyLead } from "./lead-notify.js";
import { AUDIENCE, CLIPPER_CONTENT, NETWORK_PRIORITY, NETWORK_SIDE } from "../../src/clipper.js";

const labelsOf = (pairs) => new Map(pairs.map(([code, label]) => [code, label]));
const CONTENT = labelsOf(CLIPPER_CONTENT);
const PRIORITY = labelsOf(NETWORK_PRIORITY);
const SIDE = labelsOf(NETWORK_SIDE);
const SIZE = labelsOf(AUDIENCE);
const LIMITS = { email: 180, phone: 40, reason: 600, page: 200, website: 200 };
const one = (map, value) => (map.has(value) ? value : "");

/** Only known codes and trimmed text cut to its limit, so a bad payload can never bloat KV. */
export function normalizeWaitlist(payload = {}) {
  const text = (key) => String(payload[key] ?? "").replace(/\s+/g, " ").trim().slice(0, LIMITS[key]);
  const content = Array.isArray(payload.content) ? payload.content : [];
  return {
    kind: payload.kind === "NETWORK" ? "NETWORK" : "CLIPPER",
    content: [...new Set(content.filter((code) => CONTENT.has(code)))],
    priority: one(PRIORITY, payload.priority),
    side: one(SIDE, payload.side),
    audience: one(SIZE, payload.audience),
    email: text("email").toLowerCase(),
    phone: text("phone"),
    reason: text("reason"),
    page: text("page"),
    website: text("website"),
  };
}

export function validateWaitlist(entry) {
  const errors = [];
  if (entry.kind === "CLIPPER" && !entry.content.length) errors.push("Pick what you would clip.");
  if (entry.kind === "NETWORK" && !entry.priority) errors.push("Tell us which you want first.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(entry.email)) errors.push("Add an email we can reach.");
  if (entry.phone && entry.phone.replace(/\D/g, "").length < 10) errors.push("That WhatsApp number looks too short.");
  return errors;
}

const summary = (entry) => (entry.kind === "NETWORK"
  ? PRIORITY.get(entry.priority)
  : `would clip ${entry.content.map((code) => CONTENT.get(code)).join(", ")}`);

/** The owner mail reuses the landing-lead shape; the name marks which waitlist it came from. */
export function toLeadRecord(id, createdAt, entry, referer) {
  const details = [
    `${entry.kind} WAITLIST: ${summary(entry)}.`,
    entry.side && `Side: ${SIDE.get(entry.side)}`,
    entry.audience && `Audience: ${SIZE.get(entry.audience)}`,
    entry.reason && `Why: ${entry.reason}`,
    entry.page && `Came from: ${entry.page}`,
  ].filter(Boolean).join("\n");
  return {
    id,
    name: `${entry.kind} WAITLIST - ${summary(entry)}`.slice(0, 160),
    email: entry.email,
    phoneNumber: entry.phone,
    country: "",
    youtubeHandle: "",
    message: details.slice(0, 1400),
    createdAt,
    request: { referer },
  };
}

export async function onWaitlistPost({ request, env, waitUntil }) {
  const headers = { "content-type": "application/json; charset=utf-8" };
  const reply = (body, status) => new Response(JSON.stringify(body), { status, headers });
  try {
    const entry = normalizeWaitlist(await request.json());
    if (entry.website) return reply({ ok: true }, 202); // honeypot: bots fill the hidden field
    const errors = validateWaitlist(entry);
    if (errors.length) return reply({ ok: false, message: errors[0] }, 400);

    const createdAt = new Date().toISOString();
    const id = crypto.randomUUID();
    const referer = String(request.headers.get("referer") || "").slice(0, 500);
    const { website, ...saved } = entry;
    await env.LEADS_KV.put(`waitlist:${createdAt}:${id}`, JSON.stringify({
      id, ...saved, createdAt, referer, country: request.cf?.country || "",
    }), { metadata: { kind: entry.kind, createdAt } });

    const mail = notifyLead(env, toLeadRecord(id, createdAt, entry, referer));
    if (waitUntil) waitUntil(mail);
    else await mail;
    return reply({ ok: true, id }, 201);
  } catch (error) {
    console.error("waitlist: could not save", error instanceof Error ? error.message : String(error));
    return reply({ ok: false, message: "Could not save. Please try again." }, 500);
  }
}

// Wedding invitation requests from /wedding-invitation-video (a consumer test, kept apart from
// the brand request flow in tenant-service). Each request is saved in KV under wedding-request:* so
// none is lost, then mailed to the owner through the landing-lead webhook when there is an email.
// WhatsApp is the main contact, so a phone number is required and email is optional. Only couples
// who pick a paid card can send one: the names, date, city and plan are required, so every request
// is someone ready to pay.
import { notifyLead } from "./lead-notify.js";
import { FILM_ROLES } from "../../src/invites/filmUpsell.js";
import { cameFromCookie } from "../../src/cameFrom.js";

const LIMITS = {
  name: 120, phone: 40, email: 180, coupleNames: 160, weddingDate: 40, city: 80,
  language: 40, events: 200, message: 1000, website: 200, source: 60, gclid: 200, plan: 20, role: 40,
};

/** The paid cards a couple can ask for. There is no free one. */
export const WEDDING_PLANS = {
  GUESTS: "Card + guest management, Rs 1,499",
  VIDEO: "Card video (own song), Rs 1,999",
  VIDEO_MUSIC: "Card video + AI song, Rs 2,499",
  CARD: "Invitation card (earlier plan)",
};

/** "Talk to a professional" from the studio: someone about to leave asks to be called. Only a
 * phone number is needed; what they were looking at goes in the message. */
export const CALLBACK = "CALLBACK";

/** "Make our bridal / couple film", tapped by a couple on their own live card (only they see it).
 * Their names and date come from the card; a WhatsApp number is all we need to start. */
export const FILM = "FILM";

/** The same FILM request from the /bridal-film page (where the film ads land). Strangers, not card
 * owners, so the form asks more: who they are, name, WhatsApp, email and the date. Only people who
 * mean it fill all of that in, and those are the people the ads learn to find. */
export const FILM_PAGE_SOURCE = "film_page";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Only text, trimmed and cut to its limit, so a bad payload can never bloat KV. */
export function normalizeWeddingRequest(payload = {}) {
  const out = {};
  for (const [key, max] of Object.entries(LIMITS)) {
    out[key] = String(payload[key] ?? "").replace(/\s+/g, " ").trim().slice(0, max);
  }
  return out;
}

export function validateWeddingRequest(request) {
  const errors = [];
  const phoneOk = request.phone.replace(/\D/g, "").length >= 10;
  if (request.plan === FILM && request.source === FILM_PAGE_SOURCE) return filmPageErrors(request, phoneOk);
  if (request.plan === CALLBACK || request.plan === FILM) return phoneOk ? [] : ["Please add a WhatsApp number we can reach."];
  if (!request.name) errors.push("Please add your name.");
  if (!phoneOk) errors.push("Please add a WhatsApp number we can reach.");
  if (request.email && !EMAIL.test(request.email)) errors.push("That email doesn't look right.");
  if (!request.coupleNames) errors.push("Please add the couple's names.");
  if (!request.weddingDate) errors.push("Please add the wedding date.");
  if (!request.city) errors.push("Please add the wedding city.");
  if (!WEDDING_PLANS[request.plan]) errors.push("Please pick the invitation you want.");
  return errors;
}

function filmPageErrors(request, phoneOk) {
  const errors = [];
  if (!FILM_ROLES.includes(request.role)) errors.push("Please tell us if you are the bride, the groom or family.");
  if (!request.name) errors.push("Please add your name.");
  if (!phoneOk) errors.push("Please add a WhatsApp number we can reach.");
  if (!EMAIL.test(request.email)) errors.push("Please add an email we can reach.");
  if (!request.weddingDate) errors.push("Please add the wedding date.");
  return errors;
}

/** The owner mail reuses the landing-lead shape; the name marks it as a wedding request. */
export function toLeadRecord(id, createdAt, request, referer) {
  if (request.plan === CALLBACK) return callbackRecord(id, createdAt, request, referer);
  if (request.plan === FILM) return filmRecord(id, createdAt, request, referer);
  const details = [
    `WEDDING INVITATION request: ${WEDDING_PLANS[request.plan] || "from Rs 1,499"}. Reply on WhatsApp.`,
    request.cameFrom && `Came from: ${request.cameFrom}`,
    request.coupleNames && `Couple: ${request.coupleNames}`,
    request.weddingDate && `Wedding date: ${request.weddingDate}`,
    request.city && `City: ${request.city}`,
    request.language && `Language: ${request.language}`,
    request.events && `Events: ${request.events}`,
    request.message && `Notes: ${request.message}`,
  ].filter(Boolean).join("\n");
  return {
    id,
    name: `WEDDING - ${request.name}`.slice(0, 160),
    email: request.email,
    phoneNumber: request.phone,
    country: "India",
    youtubeHandle: "",
    message: details.slice(0, 1400),
    createdAt,
    request: { referer },
  };
}

function callbackRecord(id, createdAt, request, referer) {
  const details = [
    "STUDIO HELP: wants a professional to help make their invitation. Call or WhatsApp them now.",
    request.cameFrom && `Came from: ${request.cameFrom}`,
    request.message && `They were: ${request.message}`,
  ].filter(Boolean).join("\n");
  return {
    id,
    name: `STUDIO HELP - ${request.name || "no name given"}`.slice(0, 160),
    email: request.email,
    phoneNumber: request.phone,
    country: "India",
    youtubeHandle: "",
    message: details.slice(0, 1400),
    createdAt,
    request: { referer },
  };
}

function filmRecord(id, createdAt, request, referer) {
  const details = [
    request.source === FILM_PAGE_SOURCE
      ? "BRIDAL / COUPLE FILM: asked on the bridal film page. WhatsApp them to collect photos and the storyline."
      : request.source === "live_card_guest"
        ? "BRIDAL / COUPLE FILM: a GUEST asked for their own wedding, from a free card they were invited on. WhatsApp them."
        : "BRIDAL / COUPLE FILM: asked from their own live card. WhatsApp them to collect photos and the storyline.",
    request.cameFrom && `Came from: ${request.cameFrom}`,
    request.role && `They are: ${request.role}`,
    request.coupleNames && `Couple: ${request.coupleNames}`,
    request.weddingDate && `Wedding date: ${request.weddingDate}`,
    request.message && (request.source === FILM_PAGE_SOURCE ? `From: ${request.message}` : `Card: ${request.message}`),
  ].filter(Boolean).join("\n");
  return {
    id,
    name: `BRIDAL FILM - ${request.name || request.coupleNames || "no name given"}`.slice(0, 160),
    email: request.email,
    phoneNumber: request.phone,
    country: "India",
    youtubeHandle: "",
    message: details.slice(0, 1400),
    createdAt,
    request: { referer },
  };
}

export async function onWeddingRequestPost({ request, env, waitUntil }) {
  const headers = { "content-type": "application/json; charset=utf-8" };
  const reply = (body, status) => new Response(JSON.stringify(body), { status, headers });
  try {
    // Where they came from is read from our own cookie, never from the form body.
    const wedding = { ...normalizeWeddingRequest(await request.json()), cameFrom: cameFromCookie(request.headers.get("cookie")) };
    if (wedding.website) return reply({ ok: true }, 202); // honeypot: bots fill the hidden field
    const errors = validateWeddingRequest(wedding);
    if (errors.length) return reply({ ok: false, message: errors[0] }, 400);

    const createdAt = new Date().toISOString();
    const id = crypto.randomUUID();
    const referer = String(request.headers.get("referer") || "").slice(0, 500);
    await env.LEADS_KV.put(`wedding-request:${createdAt}:${id}`, JSON.stringify({
      id, ...wedding, createdAt, referer, country: request.cf?.country || "",
    }), { metadata: { name: wedding.name, phone: wedding.phone, email: wedding.email, plan: wedding.plan, createdAt } });

    // Every request is mailed, phone-only ones too: most couples leave no email.
    const mail = notifyLead(env, toLeadRecord(id, createdAt, wedding, referer));
    if (waitUntil) waitUntil(mail);
    else await mail;
    return reply({ ok: true, id }, 201);
  } catch (error) {
    console.error("wedding-request: could not save", error instanceof Error ? error.message : String(error));
    return reply({ ok: false, message: "Could not send. Please WhatsApp us instead." }, 500);
  }
}

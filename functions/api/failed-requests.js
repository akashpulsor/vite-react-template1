// A "Request a video" that the backend refused (or never reached) is still a brand that wanted a
// video. The page posts what they typed here; it is kept in KV under failed-request:* so it can be
// followed up by hand, then mailed to the owner through the same webhook as landing leads. A 400 on
// 2026-12-08 lost a real request with no way to reach the person: this is so that never repeats.
import { notifyLead } from "./lead-notify.js";

const LIMITS = {
  contactName: 160, email: 180, phone: 80, companyName: 160, websiteUrl: 255, industry: 40,
  message: 1200, durationSeconds: 8, budgetBand: 40, timeline: 40, source: 60,
  errorStatus: 8, errorMessage: 300, gclid: 200,
};

/** Only text, trimmed and cut to its limit, so a bad payload can never bloat KV. */
export function normalizeFailedRequest(payload = {}) {
  const out = {};
  for (const [key, max] of Object.entries(LIMITS)) {
    out[key] = String(payload[key] ?? "").replace(/\s+/g, " ").trim().slice(0, max);
  }
  return out;
}

/** Worth keeping only if there is some way to reach the person. */
export function reachable(request) {
  return Boolean(request.email || request.phone);
}

/** The owner mail reuses the landing-lead shape; the name says it failed so it stands out. */
export function toLeadRecord(id, createdAt, request, referer) {
  const details = [
    `FAILED video request (server said ${request.errorStatus || "no response"}: ${request.errorMessage || "-"}). Reach them by hand.`,
    request.companyName && `Brand: ${request.companyName}`,
    request.websiteUrl && `Website: ${request.websiteUrl}`,
    request.industry && `Industry: ${request.industry}`,
    `Length ${request.durationSeconds || "?"}s, budget ${request.budgetBand || "?"}, when ${request.timeline || "?"}`,
    request.message && `What the video should do: ${request.message}`,
  ].filter(Boolean).join("\n");
  return {
    id,
    name: `FAILED REQUEST - ${request.contactName || request.email || request.phone}`.slice(0, 160),
    email: request.email,
    phoneNumber: request.phone,
    country: "",
    youtubeHandle: request.websiteUrl.slice(0, 220),
    message: details.slice(0, 1400),
    createdAt,
    request: { referer },
  };
}

export async function onFailedRequestPost({ request, env, waitUntil }) {
  const headers = { "content-type": "application/json; charset=utf-8" };
  try {
    const payload = await request.json();
    const failed = normalizeFailedRequest(payload);
    if (!reachable(failed)) {
      return new Response(JSON.stringify({ ok: false, message: "Nothing to reach them by." }), { status: 400, headers });
    }
    const createdAt = new Date().toISOString();
    const id = crypto.randomUUID();
    const referer = String(request.headers.get("referer") || "").slice(0, 500);
    await env.LEADS_KV.put(`failed-request:${createdAt}:${id}`, JSON.stringify({
      id, ...failed, createdAt, referer, country: request.cf?.country || "",
    }), { metadata: { email: failed.email, phone: failed.phone, name: failed.contactName, createdAt } });

    const mail = notifyLead(env, toLeadRecord(id, createdAt, failed, referer));
    if (waitUntil) waitUntil(mail);
    else await mail;
    return new Response(JSON.stringify({ ok: true, id }), { status: 201, headers });
  } catch (error) {
    console.error("failed-request: could not save", error instanceof Error ? error.message : String(error));
    return new Response(JSON.stringify({ ok: false }), { status: 500, headers });
  }
}

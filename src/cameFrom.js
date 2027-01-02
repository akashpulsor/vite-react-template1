// Where a visitor came from ("Meta ad · bridal_film", "Google ad", "Google search"), kept for 30 days
// in a small first-party cookie so a request sent later, from any page, still says. The lead endpoint
// reads the cookie on the server, so no form has to pass it along. A visit with no sign of where it
// came from (typed address, a link inside our own site) keeps the last known source.

export const CAME_FROM_COOKIE = "dl_came_from";
const MAX_AGE_S = 30 * 24 * 60 * 60;

const SEARCH = [[/(^|\.)google\./, "Google search"], [/(^|\.)bing\.com$/, "Bing search"], [/(^|\.)duckduckgo\.com$/, "DuckDuckGo search"], [/(^|\.)yahoo\./, "Yahoo search"]];
const AI = /(^|\.)(chatgpt\.com|openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com)$/;
const SOCIAL = [[/(^|\.)instagram\.com$/, "Instagram"], [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, "Facebook"], [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube"], [/(^|\.)whatsapp\.(com|net)$/, "WhatsApp"], [/(^|\.)(t\.co|x\.com|twitter\.com)$/, "X"], [/(^|\.)linkedin\.com$/, "LinkedIn"]];

const tag = (v) => String(v || "").replace(/[^\w.\- ]/g, "").trim().slice(0, 40);
const hostOf = (url) => { try { return new URL(url).hostname.toLowerCase(); } catch { return ""; } };

/** The source this landing shows, or "" when it shows none. Ad tags win over the referrer. */
export function cameFromLanding(search, referrer, ownHost = "dalaillama.in") {
  const q = new URLSearchParams(search || "");
  const detail = tag(q.get("utm_content") || q.get("utm_campaign"));
  const withDetail = (label) => (detail ? `${label} · ${detail}` : label);
  if (q.get("gclid") || q.get("gbraid") || q.get("wbraid") || q.get("gad_source")) return withDetail("Google ad");
  const utm = tag(q.get("utm_source")).toLowerCase();
  if (q.get("fbclid") && !utm) return "Meta ad";
  if (["meta", "facebook", "instagram", "fb", "ig"].includes(utm)) return withDetail("Meta ad");
  if (utm) return withDetail(utm);
  const host = hostOf(referrer);
  if (!host || host === ownHost || host.endsWith("." + ownHost) || host === "localhost") return "";
  for (const [re, label] of SEARCH) if (re.test(host) && !host.startsWith("gemini.")) return label;
  if (AI.test(host)) return `AI chat (${host})`;
  for (const [re, label] of SOCIAL) if (re.test(host)) return label;
  return host.slice(0, 60);
}

/** The saved source from a Cookie header (or document.cookie), or "". */
export function cameFromCookie(cookieHeader) {
  const hit = String(cookieHeader || "").split(/;\s*/).find((c) => c.startsWith(CAME_FROM_COOKIE + "="));
  if (!hit) return "";
  try { return decodeURIComponent(hit.slice(CAME_FROM_COOKIE.length + 1)).slice(0, 80); } catch { return ""; }
}

/** On page load: remember this landing's source if it has one. Never throws. */
export function rememberCameFrom(doc = globalThis.document, loc = globalThis.location) {
  try {
    const found = cameFromLanding(loc?.search, doc?.referrer, String(loc?.hostname || "dalaillama.in").replace(/^www\./, ""));
    if (!found) return;
    doc.cookie = `${CAME_FROM_COOKIE}=${encodeURIComponent(found)}; Max-Age=${MAX_AGE_S}; Path=/; SameSite=Lax; Secure`;
  } catch { /* cookies off: leads just say "not recorded" */ }
}

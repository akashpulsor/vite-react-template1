// The bridal / couple film offer on a live card. The couple (or their creator) see it on any card:
// the card is theirs when their studio session on this device lists a card with this link. Guests
// see it only on a FREE card (which carries our promotions anyway), offered for their own wedding;
// a paid card shows its guests nothing of ours.

export const FILM_PRICE = "₹5,999";

/** Why a film is worth it, said the same way on the card's offer and on /bridal-film: short, and no
 * promise of views. Each is [the bold lead, the rest]. */
export const FILM_POINTS = [
  ["💍 You marry once.", "Your best look deserves a film."],
  ["▶️ YouTube:", "your guests are your first viewers, a start toward a channel you can monetise."],
  ["📈 Instagram:", "a good reel can bring views and new followers."],
  ["🎞️ 1-minute AI film", "from your photos, made in a day. You approve it first."],
];

/** Who can ask on /bridal-film; the endpoint accepts only these. */
export const FILM_ROLES = ["Bride", "Groom", "Family member"];

/** Whether the signed-in studio account made (or helps with) the card at this link. */
export function isOwnCard(cards, handle) {
  const h = String(handle || "").toLowerCase();
  return Boolean(h) && (cards || []).some((c) => String(c.handle || "").toLowerCase() === h);
}

/** The first function's date, as the couple would say it ("24 Jan 2027"), or "" with no functions. */
export function weddingDateOf(invite) {
  const first = [...(invite?.events || [])].filter((e) => e.startsAt).sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt))[0];
  return first ? new Date(first.startsAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";
}

/** Who is looking: "owner" (their card, any plan), "guest" (someone else, on a FREE card only) or
 * null (a guest on a paid card: no offer). */
export function filmViewer({ cards, handle, plan }) {
  if (isOwnCard(cards, handle)) return "owner";
  return plan === "FREE" ? "guest" : null;
}

/** What /api/wedding-requests gets from a guest: the FILM plan and their own WhatsApp number. The
 * card they saw it on goes in the note; its couple's names do not, they are not the ones asking. */
export function guestFilmRequestBody({ handle, phone, weddingDate }) {
  return {
    plan: "FILM",
    phone: String(phone || "").trim(),
    weddingDate: String(weddingDate || "").trim(),
    message: `Guest on dalaillama.in/w/${handle}`,
    source: "live_card_guest",
    website: "",
  };
}

/** What /api/wedding-requests gets: the FILM plan, their WhatsApp number and the card's names. */
export function filmRequestBody({ invite, handle, phone, name }) {
  return {
    plan: "FILM",
    phone: String(phone || "").trim(),
    name: String(name || "").trim(),
    coupleNames: [invite?.brideName, invite?.groomName].filter(Boolean).join(" & "),
    weddingDate: weddingDateOf(invite),
    message: `dalaillama.in/w/${handle}`,
    source: "live_card_owner",
    website: "",
  };
}

/** Which ad or page sent them ("meta · bridal_film"), from the link's utm tags, so each request says. */
export function filmSourceOf(search) {
  const q = new URLSearchParams(search || "");
  return [q.get("utm_source"), q.get("utm_content") || q.get("utm_campaign")].filter(Boolean).join(" · ").slice(0, 200);
}

/** What /api/wedding-requests gets from the /bridal-film form: everything it asks, trimmed. */
export function filmPageRequestBody(form, search) {
  const clean = (v) => String(v || "").trim();
  return {
    plan: "FILM",
    source: "film_page",
    role: clean(form.role),
    name: clean(form.name),
    phone: clean(form.phone),
    email: clean(form.email),
    weddingDate: clean(form.weddingDate),
    message: filmSourceOf(search),
    website: clean(form.website),
  };
}

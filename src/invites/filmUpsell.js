// The bridal / couple film offer on a live card. Only the couple (or their creator) sees it: the
// card is theirs when their studio session on this device lists a card with this link. Guests have
// no session, or one that lists other cards, so they never see it.

export const FILM_PRICE = "₹5,999";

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

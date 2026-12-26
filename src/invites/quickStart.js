// The studio's first screen: their names and date on a real design within seconds, before any
// sign-up. Plain functions, so tests can run them.
import { demoInvite } from "./demo.js";

export const QUICK_KEY = "inv_pending_design";
const FEATURED = 6;

/** The designs offered on the first screen: the free ones first, a handful only. */
export function featured(templates) {
  const free = templates.filter((t) => !t.pricePaise);
  return (free.length >= FEATURED ? free : templates).slice(0, FEATURED);
}

/** 7 pm IST on the wedding day, as the API stores a function's start. */
export const startsAtOf = (date) => (date ? `${date}T19:00:00+05:30` : null);

/** The card as it will look with what they typed: the sample couple's names, families, story and
 * functions give way to theirs. Blank fields show what goes there. */
export function quickCard(template, palette, { bride = "", groom = "", date = "" } = {}) {
  const demo = demoInvite(template, palette);
  return {
    ...demo,
    brideName: bride.trim() || "Bride's name",
    groomName: groom.trim() || "Groom's name",
    brideFamily: [],
    groomFamily: [],
    story: "",
    hashtag: "",
    weddingCity: "",
    // No sample photo: their names are the first thing on the card, in view as they type.
    cover: null,
    photos: [],
    events: [{ id: "w", type: "WEDDING", title: "Wedding", startsAt: startsAtOf(date) || demo.events[2].startsAt,
      venueName: "Your venue", venueAddress: "Add it next" }],
  };
}

/** What the first screen sends us when they leave a WhatsApp number: a lead to call. */
export function quickLeadBody({ phone, bride, groom, date, design }) {
  const couple = [bride, groom].map((s) => (s || "").trim()).filter(Boolean).join(" & ");
  const message = ["Started a card on the first screen, wants the link on WhatsApp",
    couple && `Couple: ${couple}`, date && `Wedding: ${date}`, design && `Design: ${design}`].filter(Boolean).join(" · ");
  return { plan: "CALLBACK", phone: phone.trim(), name: couple, message, source: "invite_studio_quick", website: "" };
}

/** What the studio does with it once the guest session exists: fill the new card. */
export function quickFill({ bride = "", groom = "" } = {}) {
  const body = {};
  if (bride.trim()) body.brideName = bride.trim();
  if (groom.trim()) body.groomName = groom.trim();
  return body;
}

/** Both names typed: the card is theirs and the next move is Make my card. */
export const namesDone = ({ bride = "", groom = "" } = {}) => !!(bride.trim() && groom.trim());

/** What a tap on the first screen's card does. With both names typed it starts the card (visitors
 * tapped a finished card over and over, waiting for it to go on, and left); before that it puts the
 * cursor in the field that part changes. Null: the tap landed outside an editable part. */
export function quickCardTap({ bride = "", groom = "", part = null } = {}) {
  if (namesDone({ bride, groom })) return "start";
  if (!part) return null;
  if (part === "events") return "date";
  return bride.trim() ? "groom" : "bride";
}

/** The hint over the card: what to tap next. */
export const quickHint = (names) => (namesDone(names) ? "Looks good! Tap Make my card to continue ↓" : "✏️ Tap the card to write your names");

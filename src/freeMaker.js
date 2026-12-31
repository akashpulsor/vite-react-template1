// The free wedding invitation maker page (/free-wedding-invitation-maker): its copy lives here so the
// app (WeddingInvite.jsx), the title (App.jsx) and the first paint search engines read
// (scripts/prerender-blog.mjs) say the same thing. Every claim matches what the free plan in the
// studio really does: 11 languages (up to 5 on a card), any function by its own name, photos, maps,
// RSVP, up to 100 guests; our logo and ads on the free card; video made and watched free, paid to download.
import { FREE_GUEST_LIMIT } from "./invites/price.js";

export const FREE_MAKER_PATH = "/free-wedding-invitation-maker";

export const FREE_MAKER_SEO = {
  title: "Free Wedding Invitation Maker With Photo, RSVP Link and WhatsApp, in 11 Languages | Dalaillama",
  description: `Make an Indian wedding invitation online free: your photos, every function with its map, RSVP, and one-tap WhatsApp sending for up to ${FREE_GUEST_LIMIT} guests, in Hindi, English and 9 more languages. No app, no sign-up to start.`,
};

export const FREE_LANGUAGES = ["English", "Hindi", "Gujarati", "Marathi", "Punjabi", "Bengali", "Tamil", "Telugu", "Malayalam", "Kannada", "Urdu"];

export const FREE_POINTS = [
  ["Your own link", "Published at a link with your names in it, like dalaillama.in/w/priya-weds-rahul. Not a JPG that gets lost in the chat."],
  ["Every function, with its map", "Haldi, mehndi, sangeet, the wedding and the reception, or any function by its own name (roka, tilak, nikah, Anand Karaj, muhurtham), each with its date, time and a map guests can tap."],
  ["In 11 languages", `${FREE_LANGUAGES.join(", ")}. Put up to five on one card, so both families read it in their own language.`],
  ["Your photos on the card", "Add couple photos and memories. They appear as guests scroll, with your song if you add one."],
  ["RSVP on the card", "Guests tap yes or no for each function, and you see who is coming in one list."],
  [`One-tap WhatsApp sending, up to ${FREE_GUEST_LIMIT} guests`, "Add your guests and send each one the card on WhatsApp with a single tap."],
  ["Designs that open like a card", "It opens from an envelope, petals fall, and your photos and song play as guests scroll."],
  ["What's different on paid plans", "The free card shows our logo and ads. Paid plans remove them, greet every family by name, allow any number of guests, and let you download your card as a video."],
];

/** Card image or PDF vs an invitation link: the choice people make first (no other makers named). */
export const FREE_COMPARE = {
  head: ["", "A card image or PDF", "A free invitation link (this one)"],
  rows: [
    ["Change a time or venue after sending", "Make and send a new card", "Edit it; everyone sees the change at the same link"],
    ["Maps for each venue", "Typed address", "A map guests tap for each function"],
    ["Know who is coming", "Count WhatsApp replies", "RSVP per function, in one list"],
    ["Many functions", "Squeezed onto one or two pages", "Every function, each with its own details"],
    ["Photos and song", "One or two photos", "Your photos, and your song as guests scroll"],
    ["Opens on a phone", "Pinch and zoom", "Made for phones, opens in WhatsApp"],
  ],
};

export const FREE_FAQS = [
  ["Is it really free?", `Yes. Making, previewing and publishing your card costs nothing, for up to ${FREE_GUEST_LIMIT} guests. The free card shows our logo and ads; you pay only if you want them gone, more guests, or the video download.`],
  ["Do I need to sign up?", "Not to start. Type your names and make the whole card first. You sign up only when you publish."],
  ["Is there a watermark?", "The free card shows a small Dalaillama logo and ads. If you want a card with no logo or ads, the guest plan removes them."],
  ["Can I add photos?", "Yes. Add couple photos and memories on the free card; they show as guests scroll."],
  ["Which languages can the card be in?", `${FREE_LANGUAGES.join(", ")}. You can show up to five on one card.`],
  ["Does it work for every tradition?", "Yes. Add any function under its own name, such as roka, tilak, haldi, mehndi, sangeet, nikah, Anand Karaj, muhurtham, the church wedding or the reception, each with its own date, time and map."],
  ["Can I download it as a PDF or image?", "It's a link, not a PDF: guests open it on their phone, tap the maps and RSVP. You can make your card as a video and watch it free; downloading the video is part of the video plan."],
  ["Do my guests need an app?", "No. They open the link from WhatsApp in their phone's browser. You don't need an app either."],
  ["Can I change it after sending?", "Yes. Edit the card and everyone sees the change at the same link, so a new time or venue doesn't mean a new card."],
];

/** Proof from the database (real accounts only, the owner's own excluded), counted 31 Dec 2026.
 * Recount before changing: cards started and the people who started them since the studio opened. */
export const SEASON_PROOF = { families: 75, cards: 93, since: "13 December", asOf: "31 December 2026" };
export const seasonProofLine = () =>
  `${SEASON_PROOF.families} families have started ${SEASON_PROOF.cards} wedding cards with us since ${SEASON_PROOF.since}.`;

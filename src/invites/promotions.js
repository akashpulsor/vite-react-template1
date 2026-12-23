// What a published card shows of ours. A free card (plan FREE) carries our stamp and one of our own
// promotions; a paid card shows only a small "Made with" line. Never in a recording (the card video
// is paid for) or in the studio's preview, and the sample card has its own "make one" button.

export const showsOurPromotions = (invite, { preview = false, recording = false } = {}) =>
  invite?.plan === "FREE" && invite?.handle !== "demo" && !preview && !recording;

const PROMOS = [
  { title: "Make your own wedding card, free", text: "Pick a design, add your names and functions, and share your link on WhatsApp.", cta: "Make yours free", href: "https://dalaillama.in/invite-studio" },
  { title: "Greet every guest by name", text: "Each guest opens a card with their own name and only their functions, sent on WhatsApp.", cta: "See how", href: "https://dalaillama.in/invite-studio" },
  { title: "Your card as a video", text: "Your invitation as a video for WhatsApp status and family groups.", cta: "Make the video", href: "https://dalaillama.in/invite-studio" },
];

/** The same promotion for a card every time it opens: chosen from its link name. */
export function promoFor(handle = "") {
  let h = 0;
  for (const ch of handle) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PROMOS[h % PROMOS.length];
}

// "What's holding you back?": one tap when someone looks like leaving the studio. The answer goes
// to Google Analytics as its own event (studio_exit_<key>, so it shows in the events list with no
// set-up) and to Clarity, and rides along on the call-back request if they leave a number.

export const REASONS = [
  { key: "kharmas", label: "Waiting for Kharmas to end, or a shubh muhurat",
    reply: "Make it now, while you have the time: your draft stays saved. Publish it after Makar Sankranti (14 January) or on your muhurat. Leave your number and we'll remind you." },
  { key: "browsing", label: "Just looking at designs for now",
    reply: "Take your time. Making it and previewing it is free, so you can try your names on any design. Leave your number if you'd like us to keep a few ideas ready for you." },
  { key: "price", label: "The price",
    reply: "Making and previewing it is free, and you pay only when you publish. Tell us your number and we'll talk you through what's included." },
  { key: "printed", label: "I want a printed card",
    reply: "Many families send both: the printed card to elders and this link on WhatsApp, with RSVP and maps. Leave your number and we'll help you match the two." },
  { key: "too_much", label: "Too much to fill in",
    reply: "Our invitation maker can fill it in for you from a few details on a call. Leave your number." },
  { key: "make_for_me", label: "I'd like someone to make it for me",
    reply: "Our invitation maker will build it for you. Leave your number and we'll call you." },
];

export const reasonOf = (key) => REASONS.find((r) => r.key === key) || null;

/** The line we add to the call-back request, so the maker knows why they hesitated. */
export function reasonLine(key) {
  const r = reasonOf(key);
  return r ? `Holding back: ${r.label}` : "";
}

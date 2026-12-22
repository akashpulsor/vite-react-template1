// Ready-made words for the card's video, in the couple's own names and date, timed to land on
// the opening, the names, the functions and the end (see cardAutoplay.js for the timeline).

const first = (name) => String(name || "").trim().split(/\s+/)[0] || "";

function weddingDate(inv) {
  const events = inv.events || [];
  const wedding = events.find((e) => e.type === "WEDDING") || events[0];
  if (!wedding?.startsAt) return "";
  return new Date(wedding.startsAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", timeZone: "Asia/Kolkata" });
}

/** Suggestions not yet on the video. */
export function captionIdeas(inv, existing = []) {
  const bride = first(inv.brideName);
  const groom = first(inv.groomName);
  const date = weddingDate(inv);
  const ideas = [
    { text: "You're invited", at: 0.5, for: 3 },
    bride && groom ? { text: `${bride} weds ${groom}`, at: 6, for: 3.5 } : null,
    date ? { text: `Save the date · ${date}`, at: 11, for: 3.5 } : null,
    { text: "We can't wait to celebrate with you", at: 20, for: 4 },
  ].filter(Boolean);
  const taken = new Set(existing.map((c) => c.text));
  return ideas.filter((i) => !taken.has(i.text));
}

/** Where a new caption of their own starts: a second after the last one ends. */
export function nextStart(captions) {
  const end = Math.max(0, ...captions.map((c) => (Number(c.at) || 0) + (Number(c.for) || 3)));
  return Math.min(60, captions.length ? end + 1 : 0.5);
}

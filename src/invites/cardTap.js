// In the studio, people tap the card itself to change it rather than look for the form. Each part
// of the card preview carries data-edit (InviteView, preview only); a tap there opens the step that
// changes it and puts the cursor in the matching field (data-field in the studio's forms).

export const CARD_PARTS = {
  names: { tab: "couple", field: "brideName" },
  family: { tab: "couple", field: "family" },
  story: { tab: "couple", field: "story" },
  hashtag: { tab: "couple", field: "hashtag" },
  events: { tab: "events", field: "event" },
  photos: { tab: "photos", field: "photos" },
};

/** The part of the card a tap landed on, or null (RSVP buttons, music, links outside a part). */
export function cardPartOf(target) {
  const part = target?.closest?.("[data-edit]")?.getAttribute("data-edit");
  return part && CARD_PARTS[part] ? part : null;
}

/** After the step has opened: bring its field into view, put the cursor in it and flash it. */
export function focusField(field, root = document) {
  const el = root.querySelector(`.st-tab-body [data-field="${field}"]`);
  if (!el) return false;
  el.scrollIntoView?.({ block: "center", behavior: "smooth" });
  const input = el.matches("input, textarea, select") ? el : el.querySelector("input:not([type=file]), textarea, select, button");
  input?.focus({ preventScroll: true });
  el.classList.add("st-flash-field");
  setTimeout(() => el.classList.remove("st-flash-field"), 1600);
  return true;
}

// ---- editing on the card (CardEditor.jsx) ----

const startRows = (rows, relation) => (rows?.length ? rows : [{ relation, name: "" }]);

/** What each part edits, and the patch it sends (partial: the server keeps every other field). */
export const EDITABLE = {
  names: { title: "Your names", from: (inv) => ({ brideName: inv.brideName || "", groomName: inv.groomName || "" }) },
  // No lines yet: one to fill on each side, so there is something to type in straight away.
  family: { title: "Family lines", from: (inv) => ({ brideFamily: startRows(inv.brideFamily, "Daughter of"), groomFamily: startRows(inv.groomFamily, "Son of") }) },
  story: { title: "Your story", from: (inv) => ({ story: inv.story || "" }) },
  hashtag: { title: "Hashtag", from: (inv) => ({ hashtag: inv.hashtag || "" }) },
};

/** The patch to save: family lines missing a relation or a name are dropped, names trimmed. */
export function cardPatch(part, f) {
  const clean = (rows) => rows.map((r) => ({ relation: r.relation.trim(), name: r.name.trim() })).filter((r) => r.relation && r.name);
  if (part === "names") return { brideName: f.brideName.trim(), groomName: f.groomName.trim() };
  if (part === "family") return { brideFamily: clean(f.brideFamily), groomFamily: clean(f.groomFamily) };
  if (part === "story") return { story: f.story.trim() };
  return { hashtag: f.hashtag.trim() };
}

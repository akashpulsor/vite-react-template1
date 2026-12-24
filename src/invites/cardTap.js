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

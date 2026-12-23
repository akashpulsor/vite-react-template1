// The studio preview is never empty: what the couple hasn't filled in yet is shown with the sample
// couple's details (demo.js) and marked "Sample", and the parts still to add are listed, each with
// the tab that fills it. Only the preview does this: a published card shows only their own details.
import { demoInvite } from "./demo.js";

/** The parts of a card a couple fills in, in the order of the studio's steps. */
export const PARTS = [
  { key: "names", tab: "couple", label: "Your names", missing: (inv) => !inv.brideName?.trim() || !inv.groomName?.trim() },
  { key: "families", tab: "couple", label: "Family names", missing: (inv) => !inv.brideFamily?.length && !inv.groomFamily?.length },
  { key: "events", tab: "events", label: "Your functions", missing: (inv) => !inv.events?.length },
  { key: "photos", tab: "photos", label: "Your photo", missing: (inv) => !inv.cover && !inv.photos?.length },
];

/** The parts still to add, as PARTS entries. */
export function missingParts(inv) {
  return PARTS.filter((p) => p.missing(inv));
}

/** The tabs with something still to add, for the red dot on each. */
export function tabsToFill(inv) {
  return new Set(missingParts(inv).map((p) => p.tab));
}

/** The preview with the sample's details in the missing parts and `samples` naming them. */
export function withSamples(invite) {
  const missing = missingParts(invite);
  if (!missing.length) return { ...invite, samples: [] };
  const demo = demoInvite(invite.template, invite.palette);
  const shown = { ...invite, samples: missing.map((p) => p.key) };
  for (const { key } of missing) {
    if (key === "names") {
      shown.brideName = invite.brideName?.trim() || demo.brideName;
      shown.groomName = invite.groomName?.trim() || demo.groomName;
    }
    if (key === "families") Object.assign(shown, { brideFamily: demo.brideFamily, groomFamily: demo.groomFamily });
    if (key === "events") Object.assign(shown, { events: demo.events, weddingCity: invite.weddingCity || demo.weddingCity });
    if (key === "photos") Object.assign(shown, { cover: demo.cover, photos: demo.photos });
  }
  return shown;
}

/** A card's name on the home list: the couple's names, or "Not named yet" for a draft with neither. */
export const cardName = (inv) => {
  const bride = inv.brideName?.trim(), groom = inv.groomName?.trim();
  return bride || groom ? `${bride || "Bride"} & ${groom || "Groom"}` : "Not named yet";
};

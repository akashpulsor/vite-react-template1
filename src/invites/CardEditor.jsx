// Change the card on the card: a tap on the names, family lines, story or hashtag in the studio
// preview opens this small editor right there, over the card, with the full text to change.
// People tapped the card itself instead of looking for the form (Clarity, Dec 2026).
import { useEffect, useRef, useState } from "react";
import FamilyRows from "./FamilyRows.jsx";
import { EDITABLE, cardPatch } from "./cardTap.js";

export default function CardEditor({ part, inv, top, onSave, onClose }) {
  const [f, setF] = useState(() => EDITABLE[part].from(inv));
  const box = useRef(null);
  useEffect(() => {
    // The cursor goes to the first empty box (the name after a filled-in "Daughter of"), else the first.
    const boxes = [...(box.current?.querySelectorAll("input, textarea") || [])];
    (boxes.find((b) => !b.value) || boxes[0])?.focus({ preventScroll: true });
    box.current?.scrollIntoView?.({ block: "nearest", behavior: "smooth" });
    const esc = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = (e) => { e.preventDefault(); onSave(cardPatch(part, f)); };
  return (
    <form ref={box} className="st-card-editor" style={{ top }} onSubmit={submit} data-clarity-unmask="true" role="dialog" aria-label={EDITABLE[part].title}>
      <div className="st-card-editor-head"><b>{EDITABLE[part].title}</b><button type="button" className="st-icon" onClick={onClose} aria-label="Close">×</button></div>
      <div data-clarity-mask="true">
        {part === "names" && <>
          <label>Bride's name<input value={f.brideName} onChange={set("brideName")} maxLength={80} placeholder="Ananya Sharma" /></label>
          <label>Groom's name<input value={f.groomName} onChange={set("groomName")} maxLength={80} placeholder="Kabir Mehta" /></label>
        </>}
        {part === "family" && <>
          <FamilyRows label="Bride's family" rows={f.brideFamily} onChange={(v) => setF({ ...f, brideFamily: v })} />
          <FamilyRows label="Groom's family" rows={f.groomFamily} onChange={(v) => setF({ ...f, groomFamily: v })} />
        </>}
        {part === "story" && <textarea rows={5} value={f.story} onChange={set("story")} maxLength={2000} placeholder="How you met, in a few lines" aria-label="Your story" />}
        {part === "hashtag" && <input value={f.hashtag} onChange={set("hashtag")} maxLength={60} placeholder="#PriyaKiRahul" aria-label="Hashtag" />}
      </div>
      <div className="st-actions"><button className="st-primary">Save on the card</button><button type="button" className="st-link" onClick={onClose}>Cancel</button></div>
    </form>
  );
}

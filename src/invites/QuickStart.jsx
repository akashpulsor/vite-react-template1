// dalaillama.in/invite-studio, first screen: type the two names and the date, see your own card in a
// real design straight away, leave a WhatsApp number for the link, and go on to finish it.
import { useEffect, useMemo, useRef, useState } from "react";
import InviteView from "./InviteView.jsx";
import { paletteOf } from "./themes.jsx";
import { studioStep } from "./funnel.js";
import { featured, quickCard, quickCardTap, quickHint } from "./quickStart.js";
import { cardPartOf } from "./cardTap.js";

export default function QuickStart({ templates, busy, onStart, onBrowse, onSignIn }) {
  const picks = useMemo(() => featured(templates), [templates]);
  const [code, setCode] = useState("");
  const [bride, setBride] = useState("");
  const [groom, setGroom] = useState("");
  const [date, setDate] = useState("");
  const [phone, setPhone] = useState("");
  const [nudge, setNudge] = useState(false);
  const brideRef = useRef(null);
  const groomRef = useRef(null);
  const dateRef = useRef(null);
  const t = picks.find((x) => x.code === code) || picks[0];
  const palette = Object.keys(t?.spec?.palettes || {})[0];
  const [typed, setTyped] = useState(false);
  useEffect(() => { if (typed) studioStep("quick_names"); }, [typed]);
  const type = (set) => (e) => { set(e.target.value); setTyped(true); };
  const pick = (c) => { studioStep("design_view", { template: c, how: "quick" }); setCode(c); };
  const today = new Date().toISOString().slice(0, 10);
  // The button always answers: with a name missing it takes them to the empty field instead of
  // sitting greyed out (a disabled button read as a dead page, and visitors left).
  const submit = (e) => {
    e.preventDefault();
    const empty = !bride.trim() ? brideRef.current : !groom.trim() ? groomRef.current : null;
    if (empty) {
      studioStep("quick_go_empty");
      setNudge(true);
      empty.scrollIntoView?.({ block: "center", behavior: "smooth" });
      empty.focus({ preventScroll: true });
      return;
    }
    onStart(t, palette, { bride, groom, date, phone });
  };
  // People tap the card itself. Before both names are in, a tap takes them to the field that part
  // changes; after, the card is done and a tap goes on, as Make my card does.
  const editFromCard = (e) => {
    const part = cardPartOf(e.target);
    const action = quickCardTap({ bride, groom, part });
    if (!action) return;
    e.preventDefault();
    studioStep("card_tap", { part: part || "card", how: "quick" });
    if (action === "start") {
      if (!busy) onStart(t, palette, { bride, groom, date, phone });
      return;
    }
    const field = { date: dateRef, groom: groomRef, bride: brideRef }[action].current;
    field?.scrollIntoView?.({ block: "center", behavior: "smooth" });
    field?.focus({ preventScroll: true });
  };
  if (!t) return <div className="inv-spinner" aria-label="Loading designs" />;
  return (
    <form className="st-quick-start" onSubmit={submit} data-clarity-mask="true">
      <div className="st-qs-form">
        <h1 data-clarity-unmask="true">Your wedding invitation, ready in a minute</h1>
        <p className="st-muted" data-clarity-unmask="true">Type your names and see your card. Free to make and publish. No sign-up.</p>
        <div className="st-qs-names">
          <label>Bride's name<input ref={brideRef} value={bride} onChange={type(setBride)} autoComplete="off" maxLength={80} placeholder="Ananya" /></label>
          <label>Groom's name<input ref={groomRef} value={groom} onChange={type(setGroom)} autoComplete="off" maxLength={80} placeholder="Kabir" /></label>
        </div>
        {nudge && (!bride.trim() || !groom.trim()) && <p className="st-qs-nudge" role="status" data-clarity-unmask="true">Type both names first: your card appears as you type.</p>}
        <label>Wedding date<input ref={dateRef} type="date" min={today} value={date} onChange={type(setDate)} /></label>
      </div>
      <div className="st-qs-preview">
        <p className="st-tap-hint" role="status" data-clarity-unmask="true">{quickHint({ bride, groom })}</p>
        <div className="st-phone st-tap-edit" key={t.code} onClickCapture={editFromCard}><InviteView invite={quickCard(t, palette, { bride, groom, date })} preview /></div>
        <div className="st-qs-designs" data-clarity-unmask="true">
          {picks.map((d) => {
            const c = paletteOf(d.spec);
            return <button key={d.code} type="button" className={d.code === t.code ? "on" : ""} style={{ background: c.deep, color: c.paper }} onClick={() => pick(d.code)}>{d.name}</button>;
          })}
          <button type="button" className="st-link" onClick={onBrowse}>All {templates.length} designs →</button>
        </div>
      </div>
      <div className="st-qs-finish">
        <label className="st-qs-phone">WhatsApp number <small className="st-muted">(optional: we'll send your card's link)</small>
          <input inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} placeholder="+91 98765 43210" /></label>
      </div>
      <div className="st-qs-go-bar">
        <button className="st-primary st-qs-go" disabled={busy} data-clarity-unmask="true">
          {busy ? "Opening your card…" : "Make my card · free"}
        </button>
        <p className="st-muted st-small" data-clarity-unmask="true">Made one here before? <button type="button" className="st-link" onClick={onSignIn}>Sign in</button></p>
      </div>
    </form>
  );
}

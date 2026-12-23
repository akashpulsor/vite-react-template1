// "Talk to a professional": a couple who is about to leave the studio can leave a WhatsApp number,
// and one of our invitation makers calls them. Offered once a session, when they look like leaving:
// the mouse heads for the tab bar (desktop), they sit idle, or they come back after switching away
// (phones have no "mouse left"). A small button keeps it in reach the whole time.
import { useCallback, useEffect, useState } from "react";
import { lastStudioStep, studioStep } from "./funnel.js";
import { REASONS, reasonOf } from "./exitReasons.js";
import { callbackBody } from "./HelpAskBody.js";

export { callbackBody, helpContext } from "./HelpAskBody.js";

const OFFERED_KEY = "inv_help_offered";
const SENT_KEY = "inv_help_sent";
const REASON_KEY = "inv_exit_reason";
export const IDLE_SECONDS = 45;
/** Away this long and back again: they were comparing elsewhere, so offer help. */
export const AWAY_SECONDS = 8;
export const WHATSAPP = "919818972040";

const flag = {
  get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } },
  set: (k) => { try { sessionStorage.setItem(k, "1"); } catch { /* private mode */ } },
};

/**
 * quiet: the open card is already published, so they are a customer, not someone leaving: never pop up
 * on them (the "Need help?" button stays). And no idle pop-up while a video or song is being made
 * (a role="status" or aria-busy element): they are waiting on us, not stuck.
 */
export default function HelpAsk({ design = "", quiet = false }) {
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [state, setState] = useState(() => (flag.get(SENT_KEY) ? "sent" : "idle"));
  const [error, setError] = useState("");
  const [reason, setReason] = useState(() => flag.get(REASON_KEY) || "");
  const pickReason = (key) => {
    studioStep(`exit_${key}`);
    try { sessionStorage.setItem(REASON_KEY, key); } catch { /* private mode */ }
    setReason(key);
  };

  const offer = useCallback((why) => {
    if (quiet || flag.get(OFFERED_KEY) || flag.get(SENT_KEY)) return;
    if (why === "idle" && document.querySelector('[role="status"], [aria-busy="true"]')) return;
    flag.set(OFFERED_KEY);
    studioStep("help_offered", { why });
    setOpen(true);
  }, [quiet]);

  useEffect(() => {
    let idle;
    let hiddenAt = 0;
    const rearm = () => { clearTimeout(idle); idle = setTimeout(() => offer("idle"), IDLE_SECONDS * 1000); };
    const onOut = (e) => { if (!e.relatedTarget && e.clientY <= 0) offer("exit"); };
    const onVisible = () => {
      if (document.visibilityState === "hidden") { hiddenAt = Date.now(); return; }
      if (hiddenAt && Date.now() - hiddenAt > AWAY_SECONDS * 1000) offer("came_back");
    };
    const events = ["pointerdown", "keydown", "scroll", "touchstart"];
    events.forEach((e) => window.addEventListener(e, rearm, { passive: true, capture: true }));
    document.addEventListener("mouseout", onOut);
    document.addEventListener("visibilitychange", onVisible);
    rearm();
    return () => {
      clearTimeout(idle);
      events.forEach((e) => window.removeEventListener(e, rearm, { capture: true }));
      document.removeEventListener("mouseout", onOut);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [offer]);

  const close = () => { setOpen(false); if (state !== "sent") studioStep("help_dismissed"); };
  const send = async (e) => {
    e.preventDefault();
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/wedding-requests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(callbackBody({ phone, name, step: lastStudioStep(), design, reason })),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.message || "Could not send. Please WhatsApp us instead.");
      flag.set(SENT_KEY);
      studioStep("help_sent");
      setState("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setState("idle");
    }
  };

  return (
    <>
      {!open && (
        <button type="button" className="st-help-fab" data-clarity-unmask="true"
          onClick={() => { studioStep("help_open"); setOpen(true); }}>
          {state === "sent" ? "We'll call you soon" : "Need help? Talk to a professional"}
        </button>
      )}
      {open && (
        <div className="st-modal st-help-modal" role="dialog" aria-label="Talk to a professional" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
          <div className="st-modal-card st-help-card">
            <button className="st-close" onClick={close} aria-label="Close">×</button>
            {state === "sent" ? (
              <>
                <h2>Thank you. We'll call you soon.</h2>
                <p className="st-muted">One of our invitation makers will call or WhatsApp you, usually within the hour (9 AM to 9 PM).</p>
                <button className="st-primary" onClick={() => setOpen(false)}>Back to the designs</button>
              </>
            ) : (
              <form onSubmit={send} data-clarity-mask="true">
                {!reason && (
                  <div className="st-exit-q" data-clarity-unmask="true">
                    <h2>What's holding you back?</h2>
                    <p className="st-muted st-small">One tap helps us make this better for you.</p>
                    <div className="st-exit-reasons">
                      {REASONS.map((r) => <button key={r.key} type="button" className="st-exit-reason" onClick={() => pickReason(r.key)}>{r.label}</button>)}
                    </div>
                  </div>
                )}
                {reason && <p className="st-exit-reply" data-clarity-unmask="true">{reasonOf(reason)?.reply}</p>}
                <h2>Talk to a professional</h2>
                {!reason && <p className="st-muted">Not sure where to start? Our invitation maker will help you pick a design, add your names and photos, and set up RSVP. Give us your number and we'll call you.</p>}
                <label>WhatsApp number<input inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)} required maxLength={20} /></label>
                <label>Your name (optional)<input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} /></label>
                <button className="st-primary" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Call me"}</button>
                {error && <p className="st-error">{error}</p>}
                <p className="st-muted st-small">Or <a href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Hi, I need help making my wedding invitation.")}`} target="_blank" rel="noopener noreferrer"
                  onClick={() => studioStep("help_whatsapp")}>message us on WhatsApp</a>.</p>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}

import { useState } from "react";
import { trackEvent } from "../analytics.js";
import { AUDIENCE, CLIPPER_CONTENT, NETWORK_PRIORITY, NETWORK_SIDE } from "../clipper.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const cameFrom = () => (document.referrer ? new URL(document.referrer).pathname : "");

/** Shared by both waitlists: posts to /api/waitlist; the form decides what is asked. */
function useWaitlist(initial, check, eventName) {
  const [form, setForm] = useState({ email: "", phone: "", reason: "", website: "", ...initial });
  const [state, setState] = useState({ status: "idle", message: "" });
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  async function submit(event) {
    event.preventDefault();
    const problem = check(form) || (!EMAIL.test(form.email.trim()) && "Add an email we can reach.");
    if (problem) { setState({ status: "error", message: problem }); return; }
    setState({ status: "saving", message: "" });
    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...form, page: form.page ?? cameFrom() }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok || !body.ok) throw new Error(body.message || "Could not save. Please try again.");
      trackEvent(eventName, {});
      setState({ status: "done", message: "" });
    } catch (error) {
      setState({ status: "error", message: error.message });
    }
  }
  return { form, set, state, submit };
}

function Chips({ options, isOn, onPick }) {
  return (
    <div className="clipper-chips">
      {options.map(([code, label]) => (
        <button type="button" key={code} className={`clipper-chip${isOn(code) ? " is-on" : ""}`} aria-pressed={isOn(code)} onClick={() => onPick(code)}>
          {label}
        </button>
      ))}
    </div>
  );
}

/** Email (required: a work address tells us a company from a person), WhatsApp, why, honeypot, button, error. */
function ContactAndSend({ form, set, state, why, button }) {
  return (
    <>
      <div className="clipper-row">
        <label><span>Work email</span>
          <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@company.com" autoComplete="email" required />
        </label>
        <label><span>WhatsApp <small>(optional)</small></span>
          <input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+91 98765 43210" autoComplete="tel" />
        </label>
      </div>
      <label><span>{why.label} <small>(optional)</small></span>
        <input value={form.reason} onChange={(e) => set("reason", e.target.value)} placeholder={why.placeholder} />
      </label>
      <input className="hp-field" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={(e) => set("website", e.target.value)} name="website" />
      <button type="submit" className="creator-primary hero-button" disabled={state.status === "saving"}>
        {state.status === "saving" ? "Sending…" : button}
      </button>
      {state.status === "error" && <p className="form-note form-error" role="alert">{state.message}</p>}
    </>
  );
}

function Pick({ label, options, value, onChange }) {
  return (
    <label><span>{label} <small>(optional)</small></span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Choose</option>
        {options.map(([code, text]) => <option key={code} value={code}>{text}</option>)}
      </select>
    </label>
  );
}

function Thanks({ title, text }) {
  return (
    <div className="clipper-form creator-panel-muted" role="status">
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}

export function ClipperWaitlistForm() {
  const { form, set, state, submit } = useWaitlist({ kind: "CLIPPER", content: [] }, (f) => !f.content.length && "Pick what you would clip.", "waitlist_join");
  const toggle = (code) => set("content", form.content.includes(code) ? form.content.filter((c) => c !== code) : [...form.content, code]);
  if (state.status === "done") return <Thanks title="You're on the list." text="We'll write as soon as early access opens. Thank you for telling us what you want: it decides what we build first." />;
  return (
    <form className="clipper-form creator-panel-muted" onSubmit={submit} noValidate>
      <fieldset>
        <legend>What would you clip? <small>(tap all that fit)</small></legend>
        <Chips options={CLIPPER_CONTENT} isOn={(c) => form.content.includes(c)} onPick={toggle} />
      </fieldset>
      <ContactAndSend form={form} set={set} state={state} why={{ label: "Why do you want in?", placeholder: "e.g. we post 20 news clips a day" }} button="Join the waitlist" />
    </form>
  );
}

/** The poll at the end of the network posts: network or Clipper first, which side, audience, contact. */
export function NetworkPoll({ slug }) {
  const { form, set, state, submit } = useWaitlist(
    { kind: "NETWORK", priority: "", side: "", audience: "", page: `/blog/${slug}` },
    (f) => !f.priority && "Tell us which you want first.",
    "network_poll",
  );
  const pick = (key) => (code) => set(key, form[key] === code ? "" : code);
  return (
    <section className="network-poll creator-panel" id="network-poll">
      <div className="network-poll-intro">
        <p className="kicker">This is what we're building</p>
        <h2>Network first, or Clipper first?</h2>
        <p>A clip network (trusted accounts publish your best moments and keep what their Shorts earn) and Clipper (long video to Shorts in minutes). Tell us which you need first, or ask us anything.</p>
      </div>
      {state.status === "done"
        ? <Thanks title="Thank you, we've got it." text="Your answer decides what we build first. We'll write when it's ready." />
        : (
          <form className="clipper-form network-poll-form" onSubmit={submit} noValidate>
            <fieldset>
              <legend>Do you want the network before Clipper?</legend>
              <Chips options={NETWORK_PRIORITY} isOn={(c) => form.priority === c} onPick={pick("priority")} />
            </fieldset>
            <div className="clipper-row">
              <Pick label="You are" options={NETWORK_SIDE} value={form.side} onChange={(v) => set("side", v)} />
              <Pick label="Audience" options={AUDIENCE} value={form.audience} onChange={(v) => set("audience", v)} />
            </div>
            <ContactAndSend form={form} set={set} state={state} why={{ label: "Your question", placeholder: "Ask us anything about the network" }} button="Send my answer" />
          </form>
        )}
    </section>
  );
}

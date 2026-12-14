import { useState } from "react";
import { trackEvent, trackMetaEvent } from "../analytics.js";
import { PHONE_DISPLAY, PHONE_LINK } from "./HireCreator.jsx";

// A consumer test: a personalised digital wedding invitation, made by a Dalaillama creator and
// published at the couple's own named link, at a fixed Rs 1,999, sold through Google Search ads
// to see how many requests come in. Requests go to /api/wedding-requests
// (KV + owner mail), not to the brand request flow. The success event reuses
// "inquiry_submit_success" so Google Ads counts it as a conversion for this campaign too.
export const WEDDING_PRICE = "₹1,999";
export const WEDDING_WHATSAPP_LINK = `https://wa.me/919818972040?text=${encodeURIComponent("Hi, I'd like a wedding invitation.")}`;

// The paid cards a couple can request (the server accepts only these codes). "FREE" is offered only
// so that people after a free template find out here, and never send a request.
export const WEDDING_PLANS = [
  ["CARD", "Invitation card", WEDDING_PRICE],
  ["GUESTS", "Card + a personal link for every guest", "₹2,999"],
  ["VIDEO", "Card + AI wedding video", "Quoted on WhatsApp"],
  ["FREE", "I'm looking for a free card", ""],
];

const proofPoints = [
  `${WEDDING_PRICE} for your invitation`,
  "Your photos, names and family details",
  "Your own link with your names, ready for WhatsApp",
  "Hindi, English and regional languages",
];

const included = [
  ["Your own link", "Your invitation is published at a link with your names in it, like dalaillama.in/w/priya-weds-rahul. Send that one link to every guest."],
  ["Made from your photos", "Send 3 to 5 photos of the couple. The invitation is built around you, not a stock couple."],
  ["Your family, in the right order", "Names of the couple, parents and grandparents, the blessing line and the opening your family uses."],
  ["Every event and venue", "Dates, times and venues for the wedding day, with the events you want listed."],
  ["Your language", "Hindi, English or a regional language, in the words your family uses."],
];

const steps = [
  ["Send the details", "Fill the short form below, or message us on WhatsApp."],
  ["Share photos on WhatsApp", "We confirm the names, dates and style with you, and you send the photos."],
  ["Approve and share", "A creator makes your invitation. You check it, ask for changes, then send your link to your guests."],
];

const faqs = [
  ["What does it cost?", `${WEDDING_PRICE} for one wedding invitation. If you want separate invitations for haldi, mehndi or sangeet, we'll tell you the price on WhatsApp before we start.`],
  ["Who makes it?", "A Dalaillama creator designs your invitation and publishes it at your link. Creators can also show the invitations they make on their creator profile."],
  ["Do I pay before seeing anything?", `Sending a request costs nothing. You see your invitation and ask for changes first, then pay (${WEDDING_PRICE}, or ₹2,999 with a personal link for every guest) before it goes live. We don't make free cards.`],
  ["What do I need to send?", "The couple's names, wedding date and venue, family names you want on the card, and 3 to 5 photos."],
  ["Which languages?", "Hindi, English, and regional languages like Marathi, Gujarati, Punjabi, Bengali, Tamil and Telugu."],
];

const emptyForm = { plan: "", name: "", phone: "", email: "", coupleNames: "", weddingDate: "", city: "", language: "Hindi", message: "", website: "" };

function RequestForm() {
  const [form, setForm] = useState(emptyForm);
  const [state, setState] = useState({ status: "idle", message: "" });
  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setState({ status: "saving", message: "" });
    trackEvent("wedding_request_attempt", { event_category: "wedding" });
    try {
      const gclid = new URLSearchParams(window.location.search).get("gclid") || "";
      const response = await fetch("/api/wedding-requests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...form, source: "wedding_page", gclid }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.ok === false) throw new Error(result.message || "Could not send. Please WhatsApp us instead.");
      trackEvent("inquiry_submit_success", { event_category: "inquiry", from: "wedding_page", plan: form.plan });
      trackMetaEvent("Lead", { content_name: "Wedding invitation" });
      setState({ status: "sent", message: "Thank you! We'll message you on WhatsApp shortly." });
      setForm(emptyForm);
    } catch (error) {
      trackEvent("wedding_request_error", { event_category: "wedding" });
      setState({ status: "error", message: error instanceof Error ? error.message : "Could not send. Please WhatsApp us instead." });
    }
  };

  const wantsFree = form.plan === "FREE";

  if (state.status === "sent") {
    return <p className="form-note" role="status">{state.message}</p>;
  }

  return (
    <form id="wedding_request_form" className="lead-form" onSubmit={submit} data-clarity-mask="true">
      <label className="hp-field" aria-hidden="true">
        <span>Website</span>
        <input value={form.website} onChange={update("website")} tabIndex={-1} autoComplete="off" />
      </label>
      <fieldset className="wedding-plans">
        <legend>Which invitation do you want?</legend>
        {WEDDING_PLANS.map(([code, label, price]) => (
          <label key={code} className={`wedding-plan${form.plan === code ? " on" : ""}`}>
            <input type="radio" name="plan" value={code} checked={form.plan === code} onChange={update("plan")} required />
            <span>{label}</span>{price && <strong>{price}</strong>}
          </label>
        ))}
      </fieldset>
      {wantsFree ? (
        <p className="form-note" role="status">
          We only make paid invitations: a creator makes yours from your own photos and family details, from {WEDDING_PRICE}.
          If that works for you, pick a card above.
        </p>
      ) : (<>
      <label>Your name<input value={form.name} onChange={update("name")} required autoComplete="name" /></label>
      <label>WhatsApp number<input value={form.phone} onChange={update("phone")} required inputMode="tel" autoComplete="tel" placeholder="+91" /></label>
      <label>Couple's names<input value={form.coupleNames} onChange={update("coupleNames")} required placeholder="e.g. Priya & Rahul" /></label>
      <label>Wedding date<input value={form.weddingDate} onChange={update("weddingDate")} required placeholder="e.g. 14 February 2027" /></label>
      <label>City<input value={form.city} onChange={update("city")} required /></label>
      <label>Language
        <select value={form.language} onChange={update("language")}>
          {["Hindi", "English", "Hindi + English", "Marathi", "Gujarati", "Punjabi", "Bengali", "Tamil", "Telugu", "Other"].map((language) => (
            <option key={language}>{language}</option>
          ))}
        </select>
      </label>
      <label>Email (optional)<input type="email" value={form.email} onChange={update("email")} autoComplete="email" /></label>
      <label>Anything else? (optional)<textarea value={form.message} onChange={update("message")} rows={3} placeholder="Events, style, colours, a card you like..." /></label>
      <button type="submit" className="creator-primary hero-button" disabled={state.status === "saving"}>
        {state.status === "saving" ? "Sending..." : "Request my invitation"}
      </button>
      {state.status === "error" && <p className="form-note form-error" role="alert">{state.message}</p>}
      </>)}
    </form>
  );
}

export default function WeddingInvite() {
  const formButton = (location) => (
    <a className="creator-primary hero-button" href="#request"
       data-ga-event="cta_click" data-ga-cta-location={location} data-ga-cta-text="Request my invitation">
      Request my invitation
    </a>
  );
  const whatsappButton = (location, className = "creator-secondary hero-button whatsapp-button") => (
    <a className={className} href={WEDDING_WHATSAPP_LINK} target="_blank" rel="noopener noreferrer"
       data-ga-event="whatsapp_click" data-ga-cta-location={location} data-ga-cta-text="WhatsApp" data-meta-event="Contact">
      WhatsApp us
    </a>
  );

  return (
    <article className="landing-page">
      <section className="landing-section" id="hero" aria-label="Wedding invitation">
        <div className="hero-copy">
          <p className="kicker">Digital wedding invitation for WhatsApp</p>
          <h1>Your wedding invitation, at your own link.</h1>
          <div className="hero-body">
            <p>
              Your photos, your names, your family and your venues, on an invitation page made just for you,
              at a link with your names in it. Hindi, English or your language. {WEDDING_PRICE}.
            </p>
          </div>
          <div className="hero-actions">
            {formButton("wedding_hero")}
            {whatsappButton("wedding_hero")}
          </div>
          <ul className="hire-proof">
            {proofPoints.map((point) => <li key={point}>{point}</li>)}
          </ul>
        </div>
      </section>

      <section className="landing-section essay-section" id="included">
        <p className="kicker">What's in your invitation</p>
        <h2>Personal, not a template with your name pasted in.</h2>
        <div className="crew-grid crew-grid-two crew-grid-pairs">
          {included.map(([title, body]) => (
            <div className="crew-card creator-panel-muted" key={title}>
              <h3>{title}</h3>
              <p>{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="landing-section split-section" id="how">
        <div>
          <p className="kicker">How it works</p>
          <h2>Three steps, all on WhatsApp.</h2>
          <div className="hero-actions">{formButton("wedding_how")}{whatsappButton("wedding_how")}</div>
        </div>
        <div className="stage-list">
          {steps.map(([title, body], index) => (
            <div className="stage-row" key={title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <p><strong className="row-title">{title}.</strong> {body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="landing-section access-section creator-panel" id="request">
        <p className="kicker">From {WEDDING_PRICE} · Pay after you approve your card</p>
        <h2>Tell us about your wedding.</h2>
        <p className="section-lede">
          Two minutes. We'll message you on WhatsApp to confirm the details. Prefer to talk? Call{" "}
          <a className="hero-link" href={PHONE_LINK} data-ga-event="call_click" data-ga-cta-location="wedding_form" data-ga-cta-text="Call">{PHONE_DISPLAY}</a>.
        </p>
        <RequestForm />
      </section>

      <section className="landing-section essay-section" id="faq">
        <p className="kicker">Questions</p>
        <h2>Before you request.</h2>
        <div className="crew-grid crew-grid-two crew-grid-pairs">
          {faqs.map(([question, answer]) => (
            <div className="crew-card creator-panel-muted" key={question}>
              <h3>{question}</h3>
              <p>{answer}</p>
            </div>
          ))}
        </div>
      </section>
      {whatsappButton("wedding_float", "whatsapp-float")}
    </article>
  );
}

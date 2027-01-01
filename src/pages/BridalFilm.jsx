import { useState } from "react";
import { trackEvent, trackMetaEvent } from "../analytics.js";
import { VideoPhone } from "./WeddingInvite.jsx";
import { HERO_VIDEO } from "./weddingVideos.js";
import { FILM_POINTS, FILM_PRICE, FILM_ROLES, filmPageRequestBody } from "../invites/filmUpsell.js";

// Where the bridal film ads land. One job: a serious couple (or their family) sends a request.
// The form asks who they are, name, WhatsApp, email and the date, so casual taps drop off and the
// people who submit are the ones Meta learns to find (the Lead event fires only on a saved request).

const FILM_STEPS = [
  ["Today:", "we WhatsApp you to say hello and ask for a few clear photos of the two of you."],
  ["Your story:", "tell us how you met, or how you want the film to feel."],
  ["In about a day:", "you see your film, ask for changes, and approve it. Then it's yours to post as a reel, put on your status and share with both families."],
];

const emptyForm = { role: "", name: "", phone: "", email: "", weddingDate: "", website: "" };

function FilmRequestForm() {
  const [form, setForm] = useState(emptyForm);
  const [state, setState] = useState({ status: "idle", message: "" });
  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setState({ status: "saving", message: "" });
    trackEvent("film_request_attempt", { event_category: "bridal_film" });
    try {
      const response = await fetch("/api/wedding-requests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(filmPageRequestBody(form, window.location.search)),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.ok === false) throw new Error(result.message || "Could not send. Please try again.");
      trackEvent("film_request_success", { event_category: "bridal_film", role: form.role });
      trackMetaEvent("Lead", { content_name: "Bridal film", value: 5999, currency: "INR" });
      setState({ status: "sent", message: "Thank you! We'll WhatsApp you soon to collect your photos and the story." });
      setForm(emptyForm);
    } catch (error) {
      trackEvent("film_request_error", { event_category: "bridal_film" });
      setState({ status: "error", message: error instanceof Error ? error.message : "Could not send. Please try again." });
    }
  };

  if (state.status === "sent") return <p className="form-note" role="status">{state.message}</p>;

  return (
    <form id="film_request_form" className="lead-form" onSubmit={submit} data-clarity-mask="true">
      <label className="hp-field" aria-hidden="true">
        <span>Website</span>
        <input value={form.website} onChange={update("website")} tabIndex={-1} autoComplete="off" />
      </label>
      <fieldset className="wedding-plans film-roles" data-clarity-unmask="true">
        <legend>I am the</legend>
        {FILM_ROLES.map((role) => (
          <label key={role} className={`wedding-plan${form.role === role ? " on" : ""}`}>
            <input type="radio" name="role" value={role} checked={form.role === role} onChange={update("role")} required />
            <span>{role}</span>
          </label>
        ))}
      </fieldset>
      <label>Your name<input value={form.name} onChange={update("name")} required autoComplete="name" /></label>
      <label>WhatsApp number<input type="tel" value={form.phone} onChange={update("phone")} required inputMode="tel" autoComplete="tel" placeholder="+91" /></label>
      <label>Email<input type="email" value={form.email} onChange={update("email")} required autoComplete="email" /></label>
      <label>Wedding date<input type="date" value={form.weddingDate} onChange={update("weddingDate")} required /></label>
      <button type="submit" className="creator-primary hero-button" disabled={state.status === "saving"}>
        {state.status === "saving" ? "Sending..." : "Request our film"}
      </button>
      {state.status === "error" && <p className="form-note form-error" role="alert">{state.message}</p>}
    </form>
  );
}

export default function BridalFilm() {
  return (
    <article className="landing-page wedding-video-guide bridal-film">
      <section className="landing-hero" id="hero" aria-label="AI bridal and couple film">
        <div className="hero-copy">
          <p className="kicker">AI bridal / couple film</p>
          <h1>Your wedding, your film.</h1>
          <ul className="hero-body film-points">
            {FILM_POINTS.map(([lead, rest]) => <li key={lead}><b>{lead}</b> {rest}</li>)}
          </ul>
          <p className="film-price"><b>{FILM_PRICE}</b> for a 1-minute film · views and earnings are never guaranteed</p>
          <div className="hero-actions">
            <a className="creator-primary hero-button" href="#request" data-ga-event="cta_click" data-ga-cta-location="film_hero" data-ga-cta-text="Request our film">Request our film</a>
          </div>
        </div>
        <div className="wedding-hero-phone"><VideoPhone video={HERO_VIDEO} autoPlay /></div>
      </section>

      <section className="landing-section access-section creator-panel film-request" id="request">
        <div>
          <p className="kicker">{FILM_PRICE} · You approve it before it's final</p>
          <h2>Tell us a little, and we'll WhatsApp you.</h2>
          <p className="section-lede">Sending a request is free and takes a minute.</p>
          <ol className="wedding-next" id="how">
            {FILM_STEPS.map(([when, what]) => <li key={when}><b>{when}</b> {what}</li>)}
          </ol>
          <p className="film-ai-note">The sample film is made in our AI studio: the people and the voice in it are AI-generated.</p>
        </div>
        <FilmRequestForm />
      </section>
    </article>
  );
}

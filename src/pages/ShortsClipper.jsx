import ClipperFilm from "./ClipperFilm.jsx";
import { ClipperWaitlistForm as WaitlistForm } from "./WaitlistForm.jsx";
import {
  CLIPPER_HERO, CLIPPER_READING, CLIPPER_STORIES, CLIPPER_STAGES, CLIPPER_USES,
} from "../clipper.js";

/** Clipper, before it exists: what it does (the animated workflow), who it's for, the guides, and the waitlist. */
export default function ShortsClipper() {
  const join = (location) => (
    <a className="creator-primary hero-button" href="#waitlist" data-ga-event="cta_click" data-ga-cta-location={location} data-ga-cta-text="Join the waitlist">
      Join the waitlist
    </a>
  );
  return (
    <article className="landing-page clipper-page">
      <section className="landing-hero" id="hero" aria-label="Dalaillama Clipper">
        <div className="hero-copy">
          <p className="kicker">{CLIPPER_HERO.kicker}</p>
          <h1>{CLIPPER_HERO.title}</h1>
          <div className="hero-body"><p>{CLIPPER_HERO.body}</p></div>
          <div className="hero-actions">
            {join("clipper_hero")}
            <a className="creator-secondary hero-button" href="#guides" data-ga-event="cta_click" data-ga-cta-location="clipper_hero" data-ga-cta-text="Read the guides">Read the guides</a>
          </div>
        </div>
        <ClipperFilm />
      </section>

      <section className="landing-section" id="how">
        <p className="kicker">How it works</p>
        <h2>Three steps, a few minutes.</h2>
        <ol className="guide-steps">
          {CLIPPER_STAGES.map(([title, body], i) => (
            <li className="guide-step creator-panel-muted" key={title}>
              <span className="guide-step-number">{i + 1}</span>
              <div><h3>{title}</h3><p>{body}</p></div>
            </li>
          ))}
        </ol>
      </section>

      <section className="landing-section" id="uses">
        <p className="kicker">Made for</p>
        <h2>News desks, podcasters, streamers and teams.</h2>
        <div className="crew-grid crew-grid-two">
          {CLIPPER_USES.map(([title, body]) => (
            <div className="crew-card creator-panel-muted" key={title}><h3>{title}</h3><p>{body}</p></div>
          ))}
        </div>
      </section>

      <section className="landing-section access-section creator-panel" id="waitlist">
        <div>
          <p className="kicker">Early access</p>
          <h2>Get in first.</h2>
          <p className="section-lede">A tap or two and a way to reach you. We'll write when early access opens, starting with the people who join now.</p>
        </div>
        <WaitlistForm />
      </section>

      <section className="landing-section" id="guides">
        <p className="kicker">Guides</p>
        <h2>Doing it by hand today? Start here.</h2>
        <p className="section-lede">Step-by-step guides with worked examples: finding the moment, writing the hook, cropping to vertical and captioning.</p>
        <div className="clipper-stories">
          {CLIPPER_STORIES.map((story) => (
            <a key={story.slug} className="clipper-story" href={`/blog/${story.slug}`} data-ga-event="cta_click" data-ga-cta-location="clipper_stories" data-ga-cta-text={story.title}>
              <img src={story.img} alt={story.alt} loading="lazy" />
              <span><b>{story.title}</b><small>{story.line}</small><em>{story.credit}</em></span>
            </a>
          ))}
        </div>
        <ul className="clipper-guides">
          {CLIPPER_READING.map(([slug, label]) => (
            <li key={slug}>
              <a href={`/blog/${slug}`} data-ga-event="cta_click" data-ga-cta-location="clipper_guides" data-ga-cta-text={label}>{label}<span aria-hidden="true">→</span></a>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}

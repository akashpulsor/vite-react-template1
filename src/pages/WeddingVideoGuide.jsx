import { VideoPhone } from "./WeddingInvite.jsx";
import { WANT_VIDEO_KEY } from "../invites/price.js";
import { SAMPLE_FILM, getWeddingVideoGuide, guideSteps, weddingVideoGuidePath, weddingVideoGuides } from "../weddingVideoGuides.js";

/** One wedding-video search intent: what it is, how it's made step by step, then the finished film. */
export default function WeddingVideoGuide({ slug }) {
  const guide = getWeddingVideoGuide(slug);
  if (!guide) return null;
  const steps = guideSteps(guide);
  const others = weddingVideoGuides.filter((g) => g.slug !== guide.slug);

  // Into the studio with "Card with video" picked at the pay step.
  const videoButton = (location, className = "creator-primary hero-button") => (
    <a className={className} href="/invite-studio" onClick={() => { try { sessionStorage.setItem(WANT_VIDEO_KEY, "1"); } catch { /* private mode */ } }}
       data-ga-event="cta_click" data-ga-cta-location={location} data-ga-cta-text="Get my invitation video">
      Get my invitation video
    </a>
  );

  return (
    <article className="landing-page wedding-video-guide">
      <section className="landing-hero" id="hero" aria-label={guide.title}>
        <div className="hero-copy">
          <p className="kicker">{guide.kicker}</p>
          <h1>{guide.headline}</h1>
          <div className="hero-body">{guide.intro.map((p) => <p key={p}>{p}</p>)}</div>
          <div className="hero-actions">
            {videoButton("guide_hero")}
            <a className="creator-secondary hero-button" href="#result" data-ga-event="cta_click" data-ga-cta-location="guide_hero" data-ga-cta-text="Watch the sample">Watch the sample</a>
          </div>
        </div>
        <div className="wedding-hero-phone"><VideoPhone video={SAMPLE_FILM} autoPlay /></div>
      </section>

      <section className="landing-section" id="how">
        <p className="kicker">How it's made</p>
        <h2>From your photos to the finished video, in five steps.</h2>
        <ol className="guide-steps">
          {steps.map((step, i) => (
            <li className="guide-step creator-panel-muted" id={`step-${i + 1}`} key={step.title}>
              <span className="guide-step-number">{i + 1}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
                {i === 1 && (
                  <ul className="guide-scenes">
                    {guide.scenes.map(([name, line]) => <li key={name}><b>{name}</b> · {line}</li>)}
                  </ul>
                )}
                {step.images.length > 0 && (
                  <div className="guide-frames">
                    {step.images.map((img) => <img key={img.src} src={img.src} alt={img.alt} loading="lazy" width="180" height="320" />)}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="landing-section wedding-videos" id="result">
        <p className="kicker">The result</p>
        <h2>The finished video.</h2>
        <p className="section-lede">{guide.sampleNote}</p>
        <div className="wedding-video-row"><VideoPhone video={SAMPLE_FILM} /></div>
        <div className="hero-actions">{videoButton("guide_result")}</div>
      </section>

      <section className="landing-section" id="included">
        <p className="kicker">In yours</p>
        <h2>Made for your wedding.</h2>
        <div className="crew-grid crew-grid-two">
          {guide.extras.map(([title, body]) => (
            <div className="crew-card creator-panel-muted" key={title}><h3>{title}</h3><p>{body}</p></div>
          ))}
        </div>
      </section>

      <section className="landing-section" id="faq">
        <p className="kicker">Questions</p>
        <h2>Before you start.</h2>
        <div className="crew-grid">
          {guide.faq.map(([q, a]) => (
            <div className="crew-card creator-panel-muted" key={q}><h3>{q}</h3><p>{a}</p></div>
          ))}
        </div>
        <div className="hero-actions">{videoButton("guide_faq")}</div>
      </section>

      <section className="landing-section" id="more">
        <p className="kicker">More</p>
        <ul className="guide-links">
          {others.map((g) => <li key={g.slug}><a href={weddingVideoGuidePath(g)}>{g.title}</a></li>)}
          <li><a href="/wedding-invitation-video">Wedding invitation card + video</a></li>
          <li><a href="/wedding-invitation-with-rsvp">Wedding invitation with RSVP</a></li>
          <li><a href="/blog/ai-wedding-video">AI wedding video and bridal video: turn your wedding into content</a></li>
        </ul>
      </section>
    </article>
  );
}

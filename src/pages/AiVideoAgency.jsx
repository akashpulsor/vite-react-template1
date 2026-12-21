import { brandWork } from "../brandWork.js";
import BrandPoll from "../components/BrandPoll.jsx";
import { BRAND_VIDEO_BASE, HeroReel, WorkGrid, useFilmPlayer, useLandingFilms } from "./Home.jsx";
import { PHONE_DISPLAY, PHONE_LINK } from "./HireCreator.jsx";

// For brands that searched for an agency ("ai video agency", "ai ad agency", "ai video production
// company"). Dalai Llama is the agency alternative: send a brief instead of running an agency
// process. Production is standardised (the same pipeline for every creator), so quality doesn't
// depend on who picks it up; the creator brings storytelling for the brand's category. Every claim
// here is one the site already makes elsewhere; nothing about clients or results is invented.
export const AGENCY_WHATSAPP_LINK = `https://wa.me/919818972040?text=${encodeURIComponent("Hi, I'd like to send a brief for a video ad.")}`;
const PRICE_FROM = `₹${BRAND_VIDEO_BASE.INR.toLocaleString("en-IN")}`;

const proofPoints = [
  `From ${PRICE_FROM} per 60-second ad`,
  "A priced brief, usually the same day",
  "Approve the storyboard before it's made",
  "Pay per ad, no retainer",
];

// The agency process on the left, ours on the right.
const comparison = [
  ["Discovery calls, a proposal, then a quote", "A few lines of brief, and a priced brief back, usually the same day"],
  ["A retainer or a minimum spend", `Pay per ad, from ${PRICE_FROM}: a share to start, the rest when you approve the final video`],
  ["Quality depends on who's on your account", "Every ad goes through the same production pipeline, whoever makes it"],
  ["Feedback scattered over mail and calls", "Brief, storyboard review and final video in one link"],
];

const pipeline = [
  ["Brief", "What the ad should do, the product, who it's for, length and languages."],
  ["Script and storyboard", "Written by a creator who makes ads for your category, so the story fits brands like yours. You approve it before anything is made."],
  ["Production", "The same pipeline for every ad: scene plan, the right AI model per shot, voice, captions and sound."],
  ["Delivery", "The finished ad, ready for Reels, Shorts and YouTube, in Hindi, English and more."],
];

const faqs = [
  ["Is this an agency?", "It does an agency's job without the agency process. You send a brief; a creator who knows your category writes the story, and our standardised production makes the ad."],
  ["Will the quality be consistent?", "Yes. Every creator uses the same production pipeline, and you approve the storyboard before anything is made, so there are no surprises at the end."],
  ["What does it cost?", `Ads start at ${PRICE_FROM} for a 60-second video; the creator's own rate adds to that. Your brief shows the exact price before you pay anything.`],
  ["Can you make ads every month?", "Yes. The same creator can keep making them, with your brand rules carried over from one ad to the next."],
  ["What do I need to send?", "A few lines on what the ad should do, the product and who it's for. Product photos or a reference ad help, but aren't required."],
];

export default function AiVideoAgency() {
  const films = useLandingFilms();
  // Brands see brand ads only: no weddings, file-named films or other companies' ads.
  const workItems = brandWork(films.workItems);
  const heroItems = brandWork(films.heroItems).length ? brandWork(films.heroItems) : workItems.slice(0, 1);
  const { requestVideo, play, modals } = useFilmPlayer();
  const briefButton = (location) => (
    <button type="button" className="creator-primary hero-button" onClick={() => requestVideo({ source: "agency_page" })}
            data-ga-event="cta_click" data-ga-cta-location={location} data-ga-cta-text="Send a brief">
      Send a brief
    </button>
  );
  const whatsappButton = (location, className = "creator-secondary hero-button whatsapp-button") => (
    <a className={className} href={AGENCY_WHATSAPP_LINK} target="_blank" rel="noopener noreferrer"
       data-ga-event="whatsapp_click" data-ga-cta-location={location} data-ga-cta-text="WhatsApp" data-meta-event="Contact">
      WhatsApp us
    </a>
  );
  const callButton = (location) => (
    <a className="creator-secondary hero-button" href={PHONE_LINK}
       data-ga-event="call_click" data-ga-cta-location={location} data-ga-cta-text="Call" data-meta-event="Contact">
      Call {PHONE_DISPLAY}
    </a>
  );

  return (
    <article className="landing-page">
      <section className="landing-hero" id="hero" aria-label="AI video ad agency alternative">
        <div className="hero-copy">
          <p className="kicker">The AI-native alternative to an ad agency</p>
          <h1>Agency-grade video ads. Just send a brief.</h1>
          <div className="hero-body">
            <p>
              A creator who makes ads for brands like yours writes the story. Our standardised production makes the ad,
              the same way every time. You get a priced brief, usually the same day. From {PRICE_FROM}.
            </p>
            <p>No pitch meetings, no retainer, no waiting weeks for a quote.</p>
          </div>
          <div className="hero-actions">
            {briefButton("agency_hero")}
            {whatsappButton("agency_hero")}
            {callButton("agency_hero")}
          </div>
          <ul className="hire-proof">
            {proofPoints.map((point) => <li key={point}>{point}</li>)}
          </ul>
        </div>
        <HeroReel items={heroItems} onPlay={play} />
      </section>

      <section className="landing-section essay-section" id="compare">
        <p className="kicker">Agency vs Dalai Llama</p>
        <h2>Everything an agency does, without the agency process.</h2>
        <div className="crew-grid crew-grid-two crew-grid-pairs">
          {comparison.map(([agency, ours]) => (
            <div className="crew-card creator-panel-muted" key={agency}>
              <h3>{ours}</h3>
              <p>Instead of: {agency.toLowerCase()}.</p>
            </div>
          ))}
        </div>
      </section>

      <WorkGrid ideas={workItems} onPlay={play} onRequest={(item) => requestVideo(item.prefill)} />

      <section className="landing-section split-section" id="how">
        <div>
          <p className="kicker">Standardised production</p>
          <h2>Same pipeline, every ad. The story fits your brand.</h2>
          <div className="hero-actions">{briefButton("agency_how")}{whatsappButton("agency_how")}</div>
        </div>
        <div className="stage-list">
          {pipeline.map(([title, body], index) => (
            <div className="stage-row" key={title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <p><strong className="row-title">{title}.</strong> {body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="landing-section essay-section" id="faq">
        <p className="kicker">Questions brands ask</p>
        <h2>Before you send a brief.</h2>
        <div className="crew-grid crew-grid-two">
          {faqs.map(([question, answer]) => (
            <div className="crew-card creator-panel-muted" key={question}>
              <h3>{question}</h3>
              <p>{answer}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="landing-section access-section creator-panel" id="request">
        <p className="kicker">Start here</p>
        <h2>Send a brief. Get a priced plan back.</h2>
        <p className="section-lede">
          Two minutes to send. You get a creator and a price, usually the same day. Prefer to talk first? WhatsApp or call
          us, or mail{" "}
          <a className="hero-link" href="mailto:outreach@dalaillama.in" data-ga-event="cta_click" data-ga-cta-location="agency_final" data-ga-cta-text="Email">outreach@dalaillama.in</a>.
        </p>
        <div className="hero-actions">
          {briefButton("agency_final")}
          {whatsappButton("agency_final")}
          {callButton("agency_final")}
        </div>
      </section>
      {modals}
      <BrandPoll page="agency" priceFrom={PRICE_FROM} whatsappLink={AGENCY_WHATSAPP_LINK} onRequest={() => requestVideo({ source: "agency_poll" })} />
      {whatsappButton("agency_float", "whatsapp-float")}
    </article>
  );
}

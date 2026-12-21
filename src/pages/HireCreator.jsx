import { brandWork } from "../brandWork.js";
import BrandPoll from "../components/BrandPoll.jsx";
import { BRAND_VIDEO_BASE, HeroReel, WorkGrid, brandAnswers, brandSteps, useFilmPlayer, useLandingFilms } from "./Home.jsx";

// The page our Google Search ads land on: brands only, one action. It sells work for the creators
// on Dalai Llama, so nothing here recruits creators (no creator pricing, no "you make videos?").
// Requests go through the same form as the home page, so "inquiry_submit_success" (the Google Ads
// "Request quotes" conversion) fires here too; the call button is the other conversion.
export const PHONE_DISPLAY = "+91 87799 16646";
export const PHONE_LINK = "tel:+918779916646";
// WhatsApp goes to +91 98189 72040 (calls stay on 87799 16646), with an opening line so the founder only has to press send.
export const WHATSAPP_LINK = `https://wa.me/919818972040?text=${encodeURIComponent("Hi, I'd like an AI video ad for my brand.")}`;
const PRICE_FROM = `₹${BRAND_VIDEO_BASE.INR.toLocaleString("en-IN")}`;

const proofPoints = [
  `From ${PRICE_FROM} for a 60-second ad`,
  "A priced brief, usually the same day",
  "Approve the storyboard before it's made",
  "Hindi, English and more",
];

const useCases = [
  ["D2C product ads", "Launch ads, product demos and offer ads for Reels, Shorts and YouTube, made by a creator who already makes ads for your category."],
  ["EdTech course promos", "Course ads, concept explainers and lesson shorts, with your facts checked in the storyboard before anything is rendered."],
  ["UGC-style and influencer ads", "Ads that look and sound native to the feed, in the language your buyers speak."],
  ["A series, not a one-off", "Need a video every week? The same creator can keep making them, with your brand rules carried over."],
];

const faqs = [
  ["What does it cost?", `Ads start at ${PRICE_FROM} for a 60-second video; the creator's own rate adds to that. Your brief shows the exact price before you pay anything.`],
  ["Do I pay everything upfront?", "No. You pay a share to start, and the rest when you approve the final video."],
  ["How fast do I hear back?", "A creator for your industry takes your request and you get the brief with the price, usually the same day."],
  ["What do I need to send?", "A few lines on what the ad should do, the product and who it's for. Product photos or a reference ad help, but aren't required."],
  ["What's included?", "Script, storyboard, the video, captions, voice and sound. You approve the storyboard first, then the finished ad."],
];

export default function HireCreator() {
  const films = useLandingFilms();
  // Brands see brand ads only: no weddings, file-named films or other companies' ads.
  const workItems = brandWork(films.workItems);
  const heroItems = brandWork(films.heroItems).length ? brandWork(films.heroItems) : workItems.slice(0, 1);
  const { requestVideo, play, modals } = useFilmPlayer();
  const requestButton = (location) => (
    <button type="button" className="creator-primary hero-button" onClick={() => requestVideo({ source: "hire_page" })}
            data-ga-event="cta_click" data-ga-cta-location={location} data-ga-cta-text="Request a video">
      Request a video
    </button>
  );
  const callButton = (location) => (
    <a className="creator-secondary hero-button" href={PHONE_LINK}
       data-ga-event="call_click" data-ga-cta-location={location} data-ga-cta-text="Call" data-meta-event="Contact">
      Call {PHONE_DISPLAY}
    </a>
  );

  const whatsappButton = (location, className = "creator-secondary hero-button whatsapp-button") => (
    <a className={className} href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer"
       data-ga-event="whatsapp_click" data-ga-cta-location={location} data-ga-cta-text="WhatsApp" data-meta-event="Contact">
      WhatsApp us
    </a>
  );

  return (
    <article className="landing-page">
      <section className="landing-hero" id="hero" aria-label="Hire an AI video creator">
        <div className="hero-copy">
          <p className="kicker">For D2C, edtech and consumer brands</p>
          <h1>Hire an AI video creator for your next ad.</h1>
          <div className="hero-body">
            <p>
              Say what the ad should do. A creator who makes ads for brands like yours sends you a priced brief,
              usually the same day. From {PRICE_FROM}.
            </p>
            <p>No open calls, no chasing portfolios, no price after three calls.</p>
          </div>
          <div className="hero-actions">
            {requestButton("hire_hero")}
            {whatsappButton("hire_hero")}
            {callButton("hire_hero")}
          </div>
          <ul className="hire-proof">
            {proofPoints.map((point) => <li key={point}>{point}</li>)}
          </ul>
        </div>
        <HeroReel items={heroItems} onPlay={play} />
      </section>

      <WorkGrid ideas={workItems} onPlay={play} onRequest={(item) => requestVideo(item.prefill)} />

      <section className="landing-section split-section" id="how">
        <div>
          <p className="kicker">How it works</p>
          <h2>From a few lines to a finished ad.</h2>
          <div className="hero-actions">{requestButton("hire_how")}{whatsappButton("hire_how")}</div>
        </div>
        <div className="stage-list">
          {brandSteps.map(([title, body], index) => (
            <div className="stage-row" key={title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <p><strong className="row-title">{title}.</strong> {body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="landing-section essay-section" id="use-cases">
        <p className="kicker">What brands hire creators for</p>
        <h2>The ads you need every month.</h2>
        <div className="crew-grid crew-grid-two">
          {useCases.map(([title, body]) => (
            <div className="crew-card creator-panel-muted" key={title}>
              <h3>{title}</h3>
              <p>{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="landing-section split-section" id="why">
        <div>
          <p className="kicker">Why brands use Dalai Llama</p>
          <h2>A creator who fits, a price up front, one place for the work.</h2>
        </div>
        <div className="stage-list">
          {brandAnswers.map(([title, body], index) => (
            <div className="stage-row" key={title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <p><strong className="row-title">{title}.</strong> {body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="landing-section essay-section" id="faq">
        <p className="kicker">Questions brands ask</p>
        <h2>Before you request.</h2>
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
        <h2>Tell us what the ad should do.</h2>
        <p className="section-lede">
          Two minutes to request. You get a creator and a price, usually the same day. Prefer to talk? Call us, or mail{" "}
          <a className="hero-link" href="mailto:outreach@dalaillama.in" data-ga-event="cta_click" data-ga-cta-location="hire_final" data-ga-cta-text="Email">outreach@dalaillama.in</a>.
        </p>
        <div className="hero-actions">
          {requestButton("hire_final")}
          {callButton("hire_final")}
        </div>
      </section>
      {modals}
      <BrandPoll page="hire" priceFrom={PRICE_FROM} whatsappLink={WHATSAPP_LINK} onRequest={() => requestVideo({ source: "hire_poll" })} />
      {whatsappButton("hire_float", "whatsapp-float")}
    </article>
  );
}

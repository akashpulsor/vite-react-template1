import { useEffect, useRef, useState } from "react";
import { trackEvent, trackMetaEvent } from "../analytics.js";
import { useAfterLoad } from "../afterLoad.js";
import { HERO_VIDEO, SAMPLE_VIDEOS } from "./weddingVideos.js";
import { PHONE_DISPLAY, PHONE_LINK } from "./HireCreator.jsx";
import { FREE_GUEST_LIMIT, LAUNCH_ENDS_LABEL, WANT_VIDEO_KEY, inr, priceNow, riseNote } from "../invites/price.js";

// A consumer test: a personalised digital wedding invitation, made by a Dalaillama creator and
// published at the couple's own named link, at a fixed price (see invites/price.js), sold through Google Search ads
// to see how many requests come in. Requests go to /api/wedding-requests
// (KV + owner mail), not to the brand request flow. The success event reuses
// "inquiry_submit_success" so Google Ads counts it as a conversion for this campaign too.
// The plans (see invites/price.js): the free e-card, card + guest management, card video, card video + AI song.
export const WEDDING_PRICE = inr(priceNow("GUESTS"));
export const WEDDING_GUESTS_PRICE = WEDDING_PRICE;
export const WEDDING_VIDEO_PRICE = inr(priceNow("VIDEO"));
export const WEDDING_VIDEO_MUSIC_PRICE = inr(priceNow("VIDEO_MUSIC"));
// "launch price till 14 Jan, ₹1,999 from 15 Jan" while it runs; empty once the price has risen.
const LAUNCH_NOTE = riseNote("GUESTS") ? `launch price till ${LAUNCH_ENDS_LABEL}, ${riseNote("GUESTS")}` : "";
export const WEDDING_WHATSAPP_LINK = `https://wa.me/919818972040?text=${encodeURIComponent("Hi, I'd like a wedding invitation.")}`;

// The paid cards a couple can request (the server accepts only these codes). "FREE" is offered only
// so that people after a free template find out here, and never send a request.
export const WEDDING_PLANS = [
  ["GUESTS", "Card + guest management", WEDDING_GUESTS_PRICE],
  ["VIDEO", "Card video", WEDDING_VIDEO_PRICE],
  ["VIDEO_MUSIC", "Card video + AI song", WEDDING_VIDEO_MUSIC_PRICE],
  ["FREE", "I'm looking for a free card", ""],
];

const proofPoints = [
  `Free e-card at your own link, up to ${FREE_GUEST_LIMIT} guests`,
  LAUNCH_NOTE ? `${WEDDING_PRICE} with every guest greeted by name (${LAUNCH_NOTE})` : `${WEDDING_PRICE} with every guest greeted by name`,
  `Your card as a video ${WEDDING_VIDEO_PRICE}, ready in minutes`,
  "RSVP built in: see who is coming to each function",
  "Your photos, names and family details",
  "Your own link with your names, ready for WhatsApp",
  "Hindi, English and regional languages",
];

// What the RSVP does, in the words people search with ("wedding invitation website with rsvp").
export const RSVP_POINTS = [
  ["Guests answer on the invitation", "Every invitation has an RSVP: guests tap yes or no for each function, right on the card. No app, no sign-up."],
  ["A personal link for every guest", `With guest management (${WEDDING_GUESTS_PRICE}), each family gets their own link that greets them by name and shows only the functions they're invited to.`],
  ["One list of who is coming", "You see every answer in one table: who said yes, how many people, and for which function, so catering counts are easy."],
  ["Works on WhatsApp", "Send the link on WhatsApp like any message. Guests open it on their phone and answer in a few seconds."],
];

const included = [
  ["Your own link", "Your invitation is published at a link with your names in it, like dalaillama.in/w/priya-weds-rahul. Send that one link to every guest."],
  ["Made from your photos", "Send 3 to 5 photos of the couple. The invitation is built around you, not a stock couple."],
  ["Your family, in the right order", "Names of the couple, parents and grandparents, the blessing line and the opening your family uses."],
  ["Every event and venue", "Dates, times and venues for the wedding day, with the events you want listed."],
  ["Your language", "Hindi, English or a regional language, in the words your family uses."],
  ["Envelope, flowers and music", "It opens from an envelope with the family's name, petals fall, and your song plays as guests scroll."],
];

const steps = [
  ["Send the details", "Fill the short form below, or message us on WhatsApp."],
  ["Share photos on WhatsApp", "We confirm the names, dates and style with you, and you send the photos."],
  ["Approve and share", "A creator makes your invitation. You check it, ask for changes, then send your link to your guests."],
];

// What the free card really includes, in the words people search with ("free wedding invitation maker").
export const FREE_POINTS = [
  ["Your own link", "Published at a link with your names in it, like dalaillama.in/w/priya-weds-rahul. Not a JPG that gets lost in the chat."],
  ["Every function, with its map", "Haldi, mehndi, sangeet, the wedding and the reception, each with its date, time and a map guests can tap."],
  ["RSVP on the card", "Guests tap yes or no for each function, and you see who is coming in one list."],
  [`One-tap WhatsApp sending, up to ${FREE_GUEST_LIMIT} guests`, "Add your guests and send each one the card on WhatsApp with a single tap."],
  ["Designs that open like a card", "It opens from an envelope, petals fall, and your photos and song play as guests scroll."],
  ["What's different on paid plans", "The free card shows our logo and ads. Paid plans remove them, greet every family by name, allow any number of guests, and add your card as a video."],
];

const FREE_FAQS = [
  ["Is it really free?", `Yes. Making, previewing and publishing your card costs nothing, for up to ${FREE_GUEST_LIMIT} guests. The free card shows our logo and ads; you pay only if you want them gone, more guests, or a video.`],
  ["Do I need to sign up?", "Not to start. Type your names and make the whole card first. You sign up only when you publish."],
];

const faqs = [
  ["How does the invitation video work?", `Make your card in the studio and open "Card as video": your card opens from its envelope and moves through your photos, functions and RSVP, with your words on screen and your song. Preview it free; card video ${WEDDING_VIDEO_PRICE} (with your own song) or ${WEDDING_VIDEO_MUSIC_PRICE} (with a song made for you with AI). It's ready in minutes to download and send on WhatsApp.`],
  ["What does it cost?", `The e-card is free: your card at your own link, with up to ${FREE_GUEST_LIMIT} guests, our logo and our ads. Card + guest management ${WEDDING_GUESTS_PRICE} (no logo or ads, any number of guests, each greeted by name), card video ${WEDDING_VIDEO_PRICE}, card video + AI song ${WEDDING_VIDEO_MUSIC_PRICE}. If you want separate invitations for haldi, mehndi or sangeet, we'll tell you the price on WhatsApp before we start.`],
  ["Who makes it?", "A Dalaillama creator designs your invitation and publishes it at your link. Creators can also show the invitations they make on their creator profile."],
  ["Do I pay before seeing anything?", `Sending a request costs nothing. You see your invitation and ask for changes first, then pay (from ${WEDDING_PRICE}, with a personal link for every guest) before it goes live. If you'd rather make it yourself, the studio is free.`],
  ["What do I need to send?", "The couple's names, wedding date and venue, family names you want on the card, and 3 to 5 photos."],
  ["Can guests RSVP on the invitation?", "Yes. Guests answer yes or no for each function on the invitation itself, and you see all the answers in one list. With personal guest links, each family's answers come in under their name."],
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
          You can make your card yourself and publish it free: <a href="/invite-studio">start here</a>.
          Here, a creator makes yours for you from your own photos and family details, from {WEDDING_PRICE}. If that works for you, pick a card above.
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

const HEROES = {
  default: {
    kicker: "Wedding invitation card + video",
    title: "Make your wedding invitation free, and publish it free.",
    body: `Pick a design, add your photos, names and functions, and publish it at your own link at no cost, with up to ${FREE_GUEST_LIMIT} guests. Every guest greeted by name and no logo: ${WEDDING_PRICE}. Your card as a video for WhatsApp status: ${WEDDING_VIDEO_PRICE}.`,
  },
  free: {
    kicker: "Free wedding invitation maker",
    title: "Make your wedding invitation online, free.",
    body: `Type your two names and your card appears in a real design straight away. Add every function with its map, your photos and your family names, then publish it free at your own link, with RSVP and one-tap WhatsApp sending for up to ${FREE_GUEST_LIMIT} guests. No sign-up to start, no design work.`,
  },
  rsvp: {
    kicker: "Wedding invitation website with RSVP",
    title: "Your wedding invitation, with RSVP built in.",
    body: `An invitation website made from your photos and family details, where guests RSVP for each function, and you see who is coming in one list. A personal link for every guest if you want. From ${WEDDING_PRICE}.`,
  },
};

/** A sample video in a phone: plays muted on its own, sound on a tap. */
export function VideoPhone({ video, autoPlay = false }) {
  // React never writes the muted attribute, and browsers only autoplay muted video, so set it here.
  const ref = useRef(null);
  // The film (3 MB+) starts only once the page has shown: until then the poster stands in.
  const loaded = useAfterLoad();
  useEffect(() => {
    const el = ref.current;
    if (!autoPlay || !loaded || !el) return;
    el.muted = true;
    el.preload = "auto";
    el.play().catch(() => { /* data saver or low power: the poster and controls stay */ });
  }, [autoPlay, loaded]);
  return (
    <figure className="wedding-video">
      <div className="wedding-phone">
        <video ref={ref} src={video.src} poster={video.poster} controls playsInline muted={autoPlay} loop={autoPlay}
          preload="none" aria-label={`Sample invitation video: ${video.title}`} />
      </div>
      <figcaption><b>{video.title}</b> · {video.note}</figcaption>
    </figure>
  );
}

function VideoSamples({ videoButton }) {
  return (
    <section className="landing-section wedding-videos" id="videos">
      <p className="kicker">Sample invitation videos</p>
      <h2>A video your guests will watch to the end.</h2>
      <p className="section-lede">Vertical, under a minute, made for WhatsApp status and family groups. Your own card becomes the video in minutes: preview it free in the studio.</p>
      <div className="wedding-video-row">
        {SAMPLE_VIDEOS.map((video) => <VideoPhone key={video.src} video={video} />)}
      </div>
      <div className="hero-actions">{videoButton("wedding_videos")}</div>
    </section>
  );
}

/** The live sample card in a phone, for the top of the page. Replay starts it again. */
function SamplePhone() {
  const [round, setRound] = useState(0);
  // The live card is a whole second page: it loads after this one has shown, a picture meanwhile.
  const loaded = useAfterLoad();
  return (
    <div className="wedding-hero-phone">
      <div className="wedding-phone">
        {loaded
          ? <iframe key={round} src="/w/demo" title="Sample wedding invitation: Ananya and Kabir" />
          : <img src="/wedding/sample-couple.webp" alt="Sample wedding invitation: Ananya and Kabir" width="360" height="720" />}
      </div>
      <p className="wedding-phone-note">
        A real sample: tap the envelope ·{" "}
        <button type="button" className="hero-link" onClick={() => setRound(round + 1)} data-ga-event="cta_click" data-ga-cta-location="wedding_hero_phone" data-ga-cta-text="Replay">Replay</button>{" · "}
        <a className="hero-link" href="/w/demo" target="_blank" rel="noopener" data-ga-event="cta_click" data-ga-cta-location="wedding_hero_phone" data-ga-cta-text="Open full screen">Open full screen</a>
      </p>
    </div>
  );
}

const SAMPLE_SHOTS = [
  ["/wedding/sample-petals.webp", "Petals fall as it opens"],
  ["/wedding/sample-memories.webp", "Your memories on a rolling film"],
  ["/wedding/sample-rsvp.webp", "They reply on the card"],
];

/** What guests go through, with screenshots from the sample card. */
function SampleCard() {
  return (
    <section className="landing-section split-section wedding-sample" id="sample">
      <div>
        <p className="kicker">What your guests see</p>
        <h2>An invitation they will remember.</h2>
        <ol className="wedding-sample-steps">
          <li><strong>It arrives sealed.</strong> Each family gets an envelope with their own name on it.</li>
          <li><strong>Flowers fall as it opens.</strong> Marigold and rose petals shower over your photo.</li>
          <li><strong>Your story in pictures.</strong> Your photos, mehndi, haldi and every function with a map.</li>
          <li><strong>They reply on the card.</strong> One tap for each function, and you see who is coming.</li>
        </ol>
        <a className="creator-primary hero-button" href="/w/demo" target="_blank" rel="noopener" data-ga-event="cta_click" data-ga-cta-location="wedding_sample" data-ga-cta-text="Open the sample card">Open the sample card</a>
      </div>
      <div className="wedding-shots">
        {SAMPLE_SHOTS.map(([src, label]) => (
          <figure key={src}><img src={src} alt={label} loading="lazy" width="348" height="690" /><figcaption>{label}</figcaption></figure>
        ))}
      </div>
    </section>
  );
}

function FreeSection({ createButton }) {
  return (
    <section className="landing-section" id="free">
      <p className="kicker">What's free</p>
      <h2>A complete wedding card, not a free sample.</h2>
      <div className="crew-grid">
        {FREE_POINTS.map(([title, body]) => (
          <div className="crew-card creator-panel-muted" key={title}><h3>{title}</h3><p>{body}</p></div>
        ))}
      </div>
      <div className="hero-actions">{createButton("wedding_free", "Make my invitation free")}</div>
    </section>
  );
}

function RsvpSection() {
  return (
    <section className="landing-section split-section wedding-rsvp" id="rsvp">
      <div>
      <p className="kicker">RSVP</p>
      <h2>Know who is coming, function by function.</h2>
      <div className="crew-grid crew-grid-two crew-grid-pairs">
        {RSVP_POINTS.map(([title, body]) => (
          <div className="crew-card creator-panel-muted" key={title}>
            <h3>{title}</h3>
            <p>{body}</p>
          </div>
        ))}
      </div>
      </div>
      <figure className="wedding-rsvp-shot">
        <img src="/wedding/sample-couple.webp" alt="The couple's list of who is coming to each function" loading="lazy" width="348" height="690" />
        <figcaption>What you see: every family and function in one list</figcaption>
      </figure>
    </section>
  );
}

export default function WeddingInvite({ focus = "default" }) {
  const hero = HEROES[focus] || HEROES.default;
  // Make it yourself first: no sign-up, free to make and preview, pay to publish.
  const createButton = (location, label = "Create my invitation", className = "creator-primary hero-button") => (
    <a className={className} href="/invite-studio" onClick={() => { try { sessionStorage.removeItem(WANT_VIDEO_KEY); } catch { /* private mode */ } }}
       data-ga-event="cta_click" data-ga-cta-location={location} data-ga-cta-text="Create my invitation">
      {label}
    </a>
  );
  // Into the studio with "Card with video" picked at the pay step.
  const videoButton = (location, className = "creator-primary hero-button") => (
    <a className={className} href="/invite-studio" onClick={() => { try { sessionStorage.setItem(WANT_VIDEO_KEY, "1"); } catch { /* private mode */ } }}
       data-ga-event="cta_click" data-ga-cta-location={location} data-ga-cta-text="Get my invitation video">
      Get my invitation video · {WEDDING_VIDEO_PRICE}
    </a>
  );
  const formButton = (location) => (
    <a className="creator-secondary hero-button" href="#request"
       data-ga-event="cta_click" data-ga-cta-location={location} data-ga-cta-text="Request my invitation">
      Have us make it
    </a>
  );
  const sampleButton = (location) => (
    <a className="creator-secondary hero-button" href="/w/demo" target="_blank" rel="noopener"
       data-ga-event="cta_click" data-ga-cta-location={location} data-ga-cta-text="See a sample card">
      See a sample card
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
      <section className="landing-hero" id="hero" aria-label="Wedding invitation">
        <div className="hero-copy">
          <p className="kicker">{hero.kicker}</p>
          <h1>{hero.title}</h1>
          <div className="hero-body"><p>{hero.body}</p></div>
          <div className="hero-actions">
            {createButton("wedding_hero", "Make my invitation free")}
            {focus === "rsvp" ? formButton("wedding_hero") : focus === "free" ? sampleButton("wedding_hero") : videoButton("wedding_hero_video", "creator-secondary hero-button")}
          </div>
          <p className="hero-note">No sign-up to start · Make it and publish it free · Sign up only when you publish</p>
          <ul className="hire-proof">
            {proofPoints.map((point) => <li key={point}>{point}</li>)}
          </ul>
        </div>
        {focus === "rsvp" || focus === "free" ? <SamplePhone /> : <div className="wedding-hero-phone"><VideoPhone video={HERO_VIDEO} autoPlay /></div>}
      </section>

      {focus === "free" && <FreeSection createButton={createButton} />}
      {focus === "default" && <VideoSamples videoButton={videoButton} />}
      <SampleCard />
      {focus === "rsvp" && <RsvpSection />}
      <section className="landing-section" id="included">
        <p className="kicker">What's in your invitation</p>
        <h2>Personal, not a template with your name pasted in.</h2>
        <div className="crew-grid">
          {included.map(([title, body]) => (
            <div className="crew-card creator-panel-muted" key={title}>
              <h3>{title}</h3>
              <p>{body}</p>
            </div>
          ))}
        </div>
      </section>

      {focus !== "rsvp" && <RsvpSection />}
      <section className="landing-section split-section" id="how">
        <div>
          <p className="kicker">How it works</p>
          <h2>Three steps, all on WhatsApp.</h2>
          <div className="hero-actions">{createButton("wedding_how")}{formButton("wedding_how")}</div>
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
        <div>
          <p className="kicker">From {WEDDING_PRICE}{LAUNCH_NOTE && ` · Launch price till ${LAUNCH_ENDS_LABEL}`} · Pay after you approve your card</p>
          <h2>Tell us about your wedding.</h2>
          <p className="section-lede">
            Two minutes. We'll message you on WhatsApp to confirm the details. Prefer to talk? Call{" "}
            <a className="hero-link" href={PHONE_LINK} data-ga-event="call_click" data-ga-cta-location="wedding_form" data-ga-cta-text="Call">{PHONE_DISPLAY}</a>.
          </p>
          <div className="wedding-prices">
            <div><span>Card + guest management</span><b>{WEDDING_GUESTS_PRICE}</b><small>Envelope, photos, every function with maps, RSVP; each family greeted by name{riseNote("GUESTS") && ` · ${riseNote("GUESTS")}`}</small></div>
            <div><span>Card video</span><b>{WEDDING_VIDEO_PRICE}</b><small>All of that, and your card as a video with your own song{riseNote("VIDEO") && ` · ${riseNote("VIDEO")}`}</small></div>
            <div><span>Card video + AI song</span><b>{WEDDING_VIDEO_MUSIC_PRICE}</b><small>The video, with a song made for you with AI{riseNote("VIDEO_MUSIC") && ` · ${riseNote("VIDEO_MUSIC")}`}</small></div>
          </div>
          <ol className="wedding-next">
            <li><b>Today:</b> we message you on WhatsApp to confirm names, dates and style.</li>
            <li><b>Next:</b> your creator makes the invitation and sends it to you to check.</li>
            <li><b>When you're happy:</b> you pay, it goes live, and you send your link.</li>
          </ol>
        </div>
        <RequestForm />
      </section>

      <section className="landing-section" id="faq">
        <p className="kicker">Questions</p>
        <h2>Before you request.</h2>
        <div className="crew-grid">
          {(focus === "free" ? [...FREE_FAQS, ...faqs] : faqs).map(([question, answer]) => (
            <div className="crew-card creator-panel-muted" key={question}>
              <h3>{question}</h3>
              <p>{answer}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="landing-section" id="guides">
        <p className="kicker">Guides</p>
        <h2>Planning your invitation.</h2>
        <div className="crew-grid">
          {[
            ["/free-wedding-invitation-maker", "Free wedding invitation maker", "What the free card includes: your own link, every function with its map, RSVP and WhatsApp sending."],
            ["/blog/ai-wedding-video", "AI wedding video and bridal video", "Turn your wedding into content: a 1-minute wedding, bridal or couple film from your phone photos, made in a day."],
            ["/blog/wedding-invitation-maker-india", "Wedding card makers compared", "Free and paid wedding card makers in India side by side, with what each costs."],
            ["/blog/wedding-invitation-website-with-rsvp", "Wedding invitation website with RSVP", "How RSVP works for an Indian wedding with many functions, and how you see who is coming."],
            ["/blog/digital-kankotri", "Digital kankotri", "What goes on a Gujarati kankotri, from the Ganesh blessing to the functions, and sending it on WhatsApp."],
            ["/blog/marathi-wedding-invitation-online", "Marathi lagna patrika online", "The blessing, the akshata muhurta and every function, on a patrika guests open on their phone."],
            ["/blog/wedding-invitation-video-with-photos", "Invitation video from your photos", "Which photos make the best video, what it should say, and sending it with your card."],
            ["/blog/wedding-e-invite", "Wedding e-invite", "What to put on an e-invite for a wedding with many functions, and sending it on WhatsApp."],
            ["/blog/whatsapp-wedding-invitation", "WhatsApp wedding invitation", "Card, PDF, video or link: what each does well, and sending it so elders read it."],
            ["/blog/hindi-wedding-invitation-online", "Hindi shaadi card online", "From Shri Ganeshay Namah to the vidaai, on a card guests open on their phone."],
            ["/wedding-invitation-video/bengali-wedding-invitation-video", "Bengali wedding invitation video", "From gaye holud to sindoor daan: how the video is made, step by step, and a sample."],
            ["/wedding-invitation-video/marriage-invitation-video", "Marriage invitation video", "The shadi card as a short video: one scene per function, and how we make it."],
            ["/wedding-invitation-video/ai-wedding-invitation-video", "AI wedding invitation video", "Film-like scenes made from your photos in our AI studio, with each step shown."],
          ].map(([href, title, body]) => (
            <a className="crew-card creator-panel-muted wedding-guide" href={href} key={href}>
              <h3>{title}</h3>
              <p>{body}</p>
              <span className="hero-link">Read the guide →</span>
            </a>
          ))}
        </div>
      </section>
      {whatsappButton("wedding_float", "whatsapp-float")}
    </article>
  );
}

// One tap: "What brought you here?" Ad visitors on the brand pages left within seconds and we never
// learnt whether they wanted a tool, a person or a price. The answer goes to GA4 and Clarity as its
// own event (brand_poll_<answer>), and each answer gets a useful next step instead of a dead end.
import { useEffect, useState } from "react";
import { trackEvent } from "../analytics.js";

const ASKED_KEY = "brand_poll_asked";
/** Long enough not to greet them with a pop-up, short enough to catch most of a quick visit. */
export const ASK_AFTER_SECONDS = 6;

export const POLL_ANSWERS = [
  ["tool", "An AI tool to make videos myself"],
  ["hire", "Someone to make my ad"],
  ["price", "Comparing prices"],
  ["other", "Something else"],
];

export const FOLLOW_UPS = {
  tool: {
    text: "We're not a tool: a creator makes the ad for you, script to final video. If you'd still rather do it yourself, this guide compares the two honestly.",
    link: ["/blog/ai-video-creator-or-ai-video-tool", "AI video creator or AI video tool?"],
  },
  hire: {
    text: "Tell us what the ad should do. A creator for your industry sends a priced brief, usually the same day.",
    request: true,
  },
  price: {
    text: "Ads start at {price} for a 60-second video, and your brief shows the exact price before you pay. This guide explains what changes the price.",
    link: ["/blog/how-to-hire-an-ai-video-creator", "How to hire an AI video creator"],
    request: true,
  },
  other: {
    text: "Tell us on WhatsApp what you're looking for, and we'll say plainly whether we can help.",
    whatsapp: true,
  },
};

function clarity(...args) {
  try { if (typeof window.clarity === "function") window.clarity(...args); } catch { /* blocked */ }
}

const asked = {
  get: () => { try { return sessionStorage.getItem(ASKED_KEY); } catch { return "1"; } },
  set: () => { try { sessionStorage.setItem(ASKED_KEY, "1"); } catch { /* private mode */ } },
};

export default function BrandPoll({ page, onRequest, whatsappLink, priceFrom }) {
  const [open, setOpen] = useState(false);
  const [answer, setAnswer] = useState(null);

  useEffect(() => {
    if (asked.get()) return undefined;
    const show = (why) => {
      if (asked.get()) return;
      asked.set();
      trackEvent("brand_poll_shown", { event_category: "brand_poll", page, why });
      clarity("event", "brand_poll_shown");
      setOpen(true);
    };
    const timer = setTimeout(() => show("time"), ASK_AFTER_SECONDS * 1000);
    const onOut = (e) => { if (!e.relatedTarget && e.clientY <= 0) show("exit"); };
    document.addEventListener("mouseout", onOut);
    return () => { clearTimeout(timer); document.removeEventListener("mouseout", onOut); };
  }, [page]);

  if (!open) return null;
  const pick = (code) => {
    setAnswer(code);
    trackEvent(`brand_poll_${code}`, { event_category: "brand_poll", page });
    clarity("event", `brand_poll_${code}`);
    clarity("set", "brand_poll", code);
  };
  const close = () => {
    if (!answer) trackEvent("brand_poll_dismissed", { event_category: "brand_poll", page });
    setOpen(false);
  };
  const next = answer && FOLLOW_UPS[answer];
  return (
    <aside className="brand-poll creator-panel" role="dialog" aria-label="What brought you here?">
      <button type="button" className="brand-poll-close" onClick={close} aria-label="Close">×</button>
      {!next ? (
        <>
          <p className="brand-poll-q">Quick question: what brought you here?</p>
          <div className="brand-poll-options">
            {POLL_ANSWERS.map(([code, label]) => <button type="button" key={code} onClick={() => pick(code)}>{label}</button>)}
          </div>
        </>
      ) : (
        <>
          <p>{next.text.replace("{price}", priceFrom)}</p>
          <div className="brand-poll-options">
            {next.request && <button type="button" className="creator-primary" onClick={() => { setOpen(false); onRequest(); }}>Request a video</button>}
            {next.link && <a className="creator-secondary" href={next.link[0]}>{next.link[1]}</a>}
            {next.whatsapp && <a className="creator-secondary" href={whatsappLink} target="_blank" rel="noopener noreferrer"
              data-ga-event="whatsapp_click" data-ga-cta-location="brand_poll">WhatsApp us</a>}
          </div>
        </>
      )}
    </aside>
  );
}

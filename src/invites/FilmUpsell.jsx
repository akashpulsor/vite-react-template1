import { useEffect, useRef, useState } from "react";
import { api, session } from "./inviteApi.js";
import { studioStep } from "./funnel.js";
import { FILM_POINTS, FILM_PRICE, filmRequestBody, filmViewer, guestFilmRequestBody, isOwnCard } from "./filmUpsell.js";
import { HERO_VIDEO } from "../pages/weddingVideos.js";

/** A live card's film offer: "Make our bridal / couple film" for the couple on their own card, and
 * "Make your wedding film" for guests, on a FREE card only (filmViewer). */
export default function FilmUpsell({ invite, handle }) {
  const [viewer, setViewer] = useState(null); // "owner" | "guest" | null
  const [weddingDate, setWeddingDate] = useState("");
  const [me, setMe] = useState(null);
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");
  const seen = useRef(new Set());

  useEffect(() => {
    const plan = invite?.plan;
    const asGuest = () => { if (filmViewer({ cards: [], handle, plan }) === "guest") { setViewer("guest"); studioStep("film_guest_offer_seen"); } };
    if (!session.get()) { asGuest(); return; }
    api.list()
      .then((cards) => {
        if (!isOwnCard(cards, handle)) { asGuest(); return; }
        setViewer("owner");
        studioStep("film_offer_seen");
        api.me().then((m) => { setMe(m); setPhone(m?.phone || ""); }).catch(() => {});
      })
      .catch(asGuest); // a session that has ended: they are a guest here
  }, [handle, invite?.plan]);

  if (!viewer) return null;
  const guest = viewer === "guest";
  const step = (name) => studioStep(guest ? name.replace(/^film_/, "film_guest_") : name);

  // Sample film plays: counted once each per open card, in Google Analytics and Clarity (studio_film_sample_*).
  const watched = (step) => { if (!seen.current.has(step)) { seen.current.add(step); studioStep(step); } };
  const onProgress = (e) => { const v = e.currentTarget; if (v.duration && v.currentTime / v.duration >= 0.5) watched("film_sample_half"); };

  const show = () => { setOpen(true); step("film_offer_open"); };
  const send = async (e) => {
    e.preventDefault();
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/wedding-requests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(guest ? guestFilmRequestBody({ handle, phone, weddingDate }) : filmRequestBody({ invite, handle, phone, name: me?.name })),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.message || "Could not send. Please WhatsApp us instead.");
      step("film_requested");
      setState("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setState("idle");
    }
  };

  return (
    <>
      <button type="button" className={`inv-film-fab${invite?.plan === "FREE" ? " inv-film-fab--above-stamp" : ""}`} onClick={show}>
        <span aria-hidden="true">🎬</span> {guest ? "Make your wedding film" : "Make our bridal / couple film"}
      </button>
      {open && (
        <div className="inv-film-sheet" role="dialog" aria-modal="true" aria-label="Bridal or couple film" onClick={() => setOpen(false)}>
          <form className="inv-film-card" onClick={(e) => e.stopPropagation()} onSubmit={send}>
            <button type="button" className="inv-film-close" aria-label="Close" onClick={() => setOpen(false)}>×</button>
            {state === "sent" ? (
              <>
                <h2>We'll WhatsApp you soon</h2>
                <p>We'll ask for your photos and the story you'd like, then make your film. You see it before it's final.</p>
              </>
            ) : (
              <>
                {guest
                  ? <h2>Getting married? Get your film 🎬</h2>
                  : <><p className="inv-film-only">Only you see this. Your guests don't.</p><h2>Your wedding, your film 🎬</h2></>}
                <figure className="inv-film-sample">
                  <video src={HERO_VIDEO.src} poster={HERO_VIDEO.poster} controls playsInline preload="none"
                    onPlay={() => watched("film_sample_play")} onTimeUpdate={onProgress} onEnded={() => watched("film_sample_end")} />
                  <figcaption>Sample · the people and the voice are AI-generated</figcaption>
                </figure>
                <ul className="inv-film-points">
                  {FILM_POINTS.map(([lead, rest]) => <li key={lead}><b>{lead}</b> {rest}</li>)}
                </ul>
                <p className="inv-film-price">{FILM_PRICE} · <span>views and earnings are never guaranteed</span></p>
                <label>Your WhatsApp number
                  <input type="tel" inputMode="tel" autoComplete="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="98765 43210" />
                </label>
                {guest && (
                  <label>Your wedding date <span className="inv-film-optional">(optional)</span>
                    <input type="text" value={weddingDate} onChange={(e) => setWeddingDate(e.target.value)} placeholder="e.g. 14 Feb 2027" maxLength={40} />
                  </label>
                )}
                {error && <p className="inv-film-error">{error}</p>}
                <button type="submit" className="inv-film-go" disabled={state === "sending"}>{state === "sending" ? "Sending…" : guest ? "Request my film" : "Request our film"}</button>
                <a className="inv-film-more" href="/blog/ai-wedding-video" target="_blank" rel="noreferrer">See how it's made</a>
              </>
            )}
          </form>
        </div>
      )}
    </>
  );
}

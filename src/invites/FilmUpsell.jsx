import { useEffect, useRef, useState } from "react";
import { api, session } from "./inviteApi.js";
import { studioStep } from "./funnel.js";
import { FILM_PRICE, filmRequestBody, isOwnCard } from "./filmUpsell.js";
import { HERO_VIDEO } from "../pages/weddingVideos.js";

/** The couple's own live card: a small "Make our bridal / couple film" button only they see. */
export default function FilmUpsell({ invite, handle }) {
  const [mine, setMine] = useState(false);
  const [me, setMe] = useState(null);
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");
  const seen = useRef(new Set());

  useEffect(() => {
    if (!session.get()) return;
    api.list()
      .then((cards) => {
        if (!isOwnCard(cards, handle)) return;
        setMine(true);
        studioStep("film_offer_seen");
        api.me().then((m) => { setMe(m); setPhone(m?.phone || ""); }).catch(() => {});
      })
      .catch(() => {}); // a guest, or a session that has ended: no offer
  }, [handle]);

  if (!mine) return null;

  // Sample film plays: counted once each per open card, in Google Analytics and Clarity (studio_film_sample_*).
  const watched = (step) => { if (!seen.current.has(step)) { seen.current.add(step); studioStep(step); } };
  const onProgress = (e) => { const v = e.currentTarget; if (v.duration && v.currentTime / v.duration >= 0.5) watched("film_sample_half"); };

  const show = () => { setOpen(true); studioStep("film_offer_open"); };
  const send = async (e) => {
    e.preventDefault();
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/wedding-requests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(filmRequestBody({ invite, handle, phone, name: me?.name })),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.message || "Could not send. Please WhatsApp us instead.");
      studioStep("film_requested");
      setState("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setState("idle");
    }
  };

  return (
    <>
      <button type="button" className="inv-film-fab" onClick={show}>
        <span aria-hidden="true">🎬</span> Make our bridal / couple film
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
                <p className="inv-film-only">Only you see this. Your guests don't.</p>
                <h2>Your wedding, your film 🎬</h2>
                <figure className="inv-film-sample">
                  <video src={HERO_VIDEO.src} poster={HERO_VIDEO.poster} controls playsInline preload="none"
                    onPlay={() => watched("film_sample_play")} onTimeUpdate={onProgress} onEnded={() => watched("film_sample_end")} />
                  <figcaption>Sample · the people and the voice are AI-generated</figcaption>
                </figure>
                <ul className="inv-film-points">
                  <li><b>💍 You marry once.</b> Your best look deserves a film.</li>
                  <li><b>▶️ YouTube:</b> your guests are your first viewers, a start toward a channel you can monetise.</li>
                  <li><b>📈 Instagram:</b> a good reel can bring views and new followers.</li>
                  <li><b>🎞️ 1-minute AI film</b> from your photos, made in a day. You approve it first.</li>
                </ul>
                <p className="inv-film-price">{FILM_PRICE} · <span>views and earnings are never guaranteed</span></p>
                <label>Your WhatsApp number
                  <input type="tel" inputMode="tel" autoComplete="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="98765 43210" />
                </label>
                {error && <p className="inv-film-error">{error}</p>}
                <button type="submit" className="inv-film-go" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Request our film"}</button>
                <a className="inv-film-more" href="/blog/ai-wedding-video" target="_blank" rel="noreferrer">See how it's made</a>
              </>
            )}
          </form>
        </div>
      )}
    </>
  );
}

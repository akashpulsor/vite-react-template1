import { useEffect, useState } from "react";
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
                <h2>Your wedding, as your own film</h2>
                <figure className="inv-film-sample">
                  <video src={HERO_VIDEO.src} poster={HERO_VIDEO.poster} controls playsInline preload="none" onPlay={() => studioStep("film_sample_play")} />
                  <figcaption>A sample we made · the people and the voice are AI-generated</figcaption>
                </figure>
                <p>You get married once. It's one of the few days the whole family, and everyone who follows you, wants to see you. Dressed up, styled, at your best: it's the best content you'll ever have.</p>
                <p>Share it as a reel, on your status and in both families' groups, and let people see who you are. No one can promise a reel goes viral, but a wedding film is the kind people watch to the end and send on, and it may bring you new followers.</p>
                <ul>
                  <li>A 1-minute AI bridal or couple film, from your phone photos</li>
                  <li>Made in a day, around a story you choose</li>
                  <li>You approve it before it's final</li>
                  <li>{FILM_PRICE} for the 1-minute film</li>
                </ul>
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

import { useEffect, useState } from "react";
import InviteView from "./InviteView.jsx";
import { api } from "./inviteApi.js";
import { sampleCard } from "./demo.js";
import SampleRsvps from "./SampleRsvps.jsx";
import FilmUpsell from "./FilmUpsell.jsx";
import { paletteOf } from "./themes.jsx";
import { runAutoplay } from "./cardAutoplay.js";
import "./invites.css";

// dalaillama.in/w/<link>[?g=<guest>]. The Worker sends links that makers published by hand
// straight on; every other /w/ link lands here and is read from the invitation studio.
const guestKey = (handle) => `inv_guest_${handle}`;

/** The sample card (dalaillama.in/w/demo): a real design, a sample couple and family, nothing saved. */
function SampleCard() {
  const [invite, setInvite] = useState(null);
  // ?autoplay=1: the sample plays itself like a couple's card video (for our own sample videos).
  const autoplay = new URLSearchParams(window.location.search).get("autoplay") === "1";
  useAutoplay(autoplay ? invite : null);
  useEffect(() => {
    if (window.self !== window.top) document.documentElement.style.scrollbarWidth = "none"; // inside the wedding page's phone
    const q = new URLSearchParams(window.location.search);
    // Never a spinner for ever: give the designs 6 seconds, then ask again (three tries).
    const load = (tries) => Promise.race([api.templates("INVITATION"), new Promise((_, no) => setTimeout(() => no(new Error("slow")), 6000))])
      .catch((e) => (tries > 1 ? load(tries - 1) : Promise.reject(e)));
    load(3).then((list) => {
      const template = list.find((t) => t.code === q.get("design")) || list.find((t) => t.code === "shubh-aarambh") || list[0];
      const opts = {};
      if (q.get("lang")) opts.lang = q.get("lang");
      if (q.get("photo")) opts.photo = q.get("photo");
      setInvite(sampleCard(template, opts));
      document.title = "Ananya & Kabir | Sample wedding invitation";
    });
  }, []);
  if (!invite) return <div className="inv-message"><div className="inv-spinner" aria-label="Loading" /></div>;
  if (new URLSearchParams(window.location.search).get("view") === "rsvps") {
    return <SampleRsvps colours={paletteOf(invite.template?.spec || {}, invite.palette)} />;
  }
  return <InviteView invite={invite} onRsvp={async () => ({})} recording={autoplay} />;
}

/** Once the card is loaded and its fonts are in, it plays itself (cardAutoplay.js). */
function useAutoplay(invite) {
  useEffect(() => {
    if (!invite) return undefined;
    let stop = () => {};
    let cancelled = false;
    // Fonts first, so the video never starts on a half-drawn card.
    const ready = Promise.race([document.fonts?.ready || Promise.resolve(), new Promise((r) => setTimeout(r, 4000))]);
    ready.then(() => new Promise((r) => setTimeout(r, 600))).then(() => { if (!cancelled) stop = runAutoplay(window); });
    return () => { cancelled = true; stop(); };
  }, [invite]);
}

/** dalaillama.in/w/_render?t=<token>: the couple's card playing itself, for its video. The studio's
 * video editor shows it in a phone; post-production records it. The token is the only key. */
function RecordingCard() {
  const [invite, setInvite] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    document.documentElement.style.scrollbarWidth = "none";
    api.renderInvite(new URLSearchParams(window.location.search).get("t") || "")
      .then((data) => { setInvite(data); document.title = `${data.brideName} & ${data.groomName} | Invitation video`; })
      .catch(setError);
  }, []);
  useAutoplay(invite);
  if (error) return <div className="inv-message"><h1>This preview link has expired</h1><p>Open the video editor again in the studio.</p></div>;
  if (!invite) return <div className="inv-message"><div className="inv-spinner" aria-label="Loading" /></div>;
  return <InviteView invite={invite} onRsvp={async () => ({})} recording />;
}

export default function InvitePage({ handle }) {
  if (handle === "demo") return <SampleCard />;
  if (handle === "_render") return <RecordingCard />;
  return <LiveCard handle={handle} />;
}

function LiveCard({ handle }) {
  const [invite, setInvite] = useState(null);
  const [error, setError] = useState(null);
  const params = new URLSearchParams(window.location.search);
  const [guestToken, setGuestToken] = useState(params.get("g") || localStorage.getItem(guestKey(handle)) || "");

  useEffect(() => {
    api.publicInvite(handle, guestToken)
      .then((data) => { setInvite(data); document.title = `${data.brideName} & ${data.groomName} | Wedding invitation`; })
      .catch((err) => setError(err));
  }, [handle]);

  async function onRsvp({ eventId, answer, headcount, name, phone }) {
    const result = await api.rsvp(handle, { guestToken: guestToken || null, name, phone, eventId, answer, headcount });
    if (result.guestToken && result.guestToken !== guestToken) {
      localStorage.setItem(guestKey(handle), result.guestToken);
      setGuestToken(result.guestToken);
    }
    return result;
  }

  if (error) {
    const ended = error.status === 410;
    return (
      <div className="inv-message">
        <h1>{ended ? "This invitation has ended" : "Invitation not found"}</h1>
        <p>{ended ? "Thank you for being part of the celebration." : "Please check the link you were sent."}</p>
        <a href="/invite-studio">Make your own invitation →</a>
      </div>
    );
  }
  if (!invite) return <div className="inv-message"><div className="inv-spinner" aria-label="Loading" /></div>;
  return (
    <>
      <InviteView invite={invite} onRsvp={onRsvp} />
      <FilmUpsell invite={invite} handle={handle} />
    </>
  );
}

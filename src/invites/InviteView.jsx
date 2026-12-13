import { useEffect, useMemo, useState } from "react";
import { Ornament, fontsHref, layoutOf, paletteOf, particlesOf } from "./themes.jsx";

// Renders one invitation in its template. Used for the live page at /w/<link> and, with
// preview=true, inside the studio while the couple edits (same component, so what they see
// is what guests get).

const WORDS = {
  en: { invite: "Together with their families", request: "request the pleasure of your company", weds: "weds", events: "Celebrations", venue: "Venue", map: "Open map", dress: "Dress code", rsvp: "Will you join us?", yes: "Joyfully yes", no: "Sadly no", maybe: "Maybe", gallery: "Moments", story: "Our story", family: "Families", days: "days to go", thanks: "Thank you! Your answer is saved." },
  hi: { invite: "सपरिवार", request: "आपको सादर आमंत्रित करते हैं", weds: "संग", events: "शुभ अवसर", venue: "स्थान", map: "नक्शा खोलें", dress: "पोशाक", rsvp: "क्या आप पधारेंगे?", yes: "ज़रूर आएँगे", no: "नहीं आ पाएँगे", maybe: "शायद", gallery: "यादें", story: "हमारी कहानी", family: "परिवार", days: "दिन शेष", thanks: "धन्यवाद! आपका उत्तर मिल गया।" },
};

const fmtDate = (iso) => new Date(iso).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
const fmtTime = (iso) => new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
const firstName = (n = "") => n.trim().split(/\s+/)[0] || "";

function useFonts(fonts) {
  useEffect(() => {
    const href = fontsHref(fonts);
    if (!href || document.querySelector(`link[href="${href}"]`)) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    document.head.appendChild(link);
  }, [fonts?.join("|")]);
}

function Particles({ motion, colour }) {
  const p = particlesOf(motion);
  const items = useMemo(() => (p ? Array.from({ length: p.count }, (_, i) => ({
    left: (i * 37) % 100, delay: (i * 0.7) % 9, duration: 7 + ((i * 13) % 7), size: 10 + ((i * 7) % 12),
  })) : []), [motion]);
  if (!p) return null;
  return (
    <div className="inv-particles" aria-hidden="true">
      {items.map((it, i) => (
        <span key={i} style={{ left: `${it.left}%`, animationDelay: `${it.delay}s`, animationDuration: `${it.duration}s`, fontSize: it.size, color: colour }}>{p.glyph}</span>
      ))}
    </div>
  );
}

function Countdown({ events, w }) {
  const next = events.map((e) => new Date(e.startsAt)).filter((d) => d > new Date()).sort((a, b) => a - b)[0];
  if (!next) return null;
  const days = Math.ceil((next - new Date()) / 86400000);
  return <div className="inv-countdown"><strong>{days}</strong> {w.days}</div>;
}

function Families({ invite, w }) {
  const rows = [[invite.brideName, invite.brideFamily], [invite.groomName, invite.groomFamily]].filter(([, f]) => f?.length);
  if (!rows.length) return null;
  return (
    <section className="inv-section inv-families">
      <h3>{w.family}</h3>
      <div className="inv-family-grid">
        {rows.map(([name, fam], i) => (
          <div key={i}>
            <div className="inv-family-of">{firstName(name)}</div>
            {fam.map((m, j) => <p key={j}><span>{m.relation}</span> {m.name}</p>)}
          </div>
        ))}
      </div>
    </section>
  );
}

function EventCard({ e, w, layout }) {
  if (layout === "ticket") {
    return (
      <article className="inv-event inv-ticket">
        <div className="inv-ticket-main">
          <small>FLIGHT</small><h4>{e.title}</h4>
          <div className="inv-ticket-row"><span><small>DATE</small>{fmtDate(e.startsAt)}</span><span><small>BOARDING</small>{fmtTime(e.startsAt)}</span></div>
          {e.venueName && <span><small>GATE</small>{e.venueName}</span>}
        </div>
        <div className="inv-ticket-stub"><small>{e.type}</small>{e.mapUrl && <a href={e.mapUrl} target="_blank" rel="noopener noreferrer">{w.map}</a>}</div>
      </article>
    );
  }
  return (
    <article className="inv-event">
      <div className="inv-event-type">{e.type}</div>
      <h4>{e.title}</h4>
      <p className="inv-event-when">{fmtDate(e.startsAt)} · {fmtTime(e.startsAt)}</p>
      {e.venueName && <p><strong>{e.venueName}</strong>{e.venueAddress ? <><br />{e.venueAddress}</> : null}</p>}
      {e.dressCode && <p className="inv-muted">{w.dress}: {e.dressCode}</p>}
      {e.note && <p className="inv-muted">{e.note}</p>}
      {e.mapUrl && <a className="inv-map" href={e.mapUrl} target="_blank" rel="noopener noreferrer">{w.map} →</a>}
    </article>
  );
}

function Rsvp({ invite, w, onRsvp, preview }) {
  const known = invite.guest;
  const answered = Object.fromEntries((known?.rsvps || []).map((r) => [r.eventId, r.answer]));
  const [answers, setAnswers] = useState(answered);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [headcount, setHeadcount] = useState(known?.partySize || 1);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  if (!invite.events.length) return null;

  async function answer(eventId, value) {
    if (preview) { setAnswers({ ...answers, [eventId]: value }); return; }
    if (!known && (!name.trim() || !phone.trim())) { setMsg("Please add your name and phone first."); return; }
    setBusy(true); setMsg("");
    try {
      await onRsvp({ eventId, answer: value, headcount: value === "YES" ? headcount : 0, name, phone });
      setAnswers({ ...answers, [eventId]: value });
      setMsg(w.thanks);
    } catch (err) { setMsg(err.message); } finally { setBusy(false); }
  }

  return (
    <section className="inv-section inv-rsvp" id="rsvp">
      <h3>{known ? `${w.rsvp} — ${known.name}` : w.rsvp}</h3>
      {!known && (
        <div className="inv-rsvp-who">
          <input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
          <input placeholder="Phone" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
      )}
      <label className="inv-headcount">Guests coming <input type="number" min="1" max="20" value={headcount} onChange={(e) => setHeadcount(Number(e.target.value) || 1)} /></label>
      {invite.events.map((e) => (
        <div key={e.id} className="inv-rsvp-row">
          <span>{e.title}</span>
          <div>
            {[["YES", w.yes], ["MAYBE", w.maybe], ["NO", w.no]].map(([v, label]) => (
              <button key={v} type="button" disabled={busy} className={answers[e.id] === v ? "on" : ""} onClick={() => answer(e.id, v)}>{label}</button>
            ))}
          </div>
        </div>
      ))}
      {msg && <p className="inv-rsvp-msg">{msg}</p>}
    </section>
  );
}

function Hero({ invite, layout, motif, colours, w, cover }) {
  const bride = firstName(invite.brideName) || "Bride";
  const groom = firstName(invite.groomName) || "Groom";
  const firstEvent = [...invite.events].sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt))[0];

  if (layout === "poster") {
    return (
      <header className="inv-hero inv-poster" style={cover ? { backgroundImage: `linear-gradient(to bottom, transparent 30%, ${colours.deep} 92%), url(${cover})` } : undefined}>
        <div className="inv-poster-tag">A DALAILLAMA WEDDING PRODUCTION</div>
        <h1>{bride} <em>&</em> {groom}</h1>
        {firstEvent && <div className="inv-poster-date">IN CINEMAS {fmtDate(firstEvent.startsAt).toUpperCase()}</div>}
        <div className="inv-credits">
          {[...(invite.brideFamily || []), ...(invite.groomFamily || [])].map((m, i) => <span key={i}>{m.relation.toUpperCase()} <b>{m.name.toUpperCase()}</b></span>)}
        </div>
      </header>
    );
  }
  if (layout === "comic") {
    return (
      <header className="inv-hero inv-comic">
        <div className="inv-panel inv-pop">{cover ? <img src={cover} alt="" /> : <span className="inv-bubble">Once upon a time…</span>}</div>
        <div className="inv-panel inv-pop" style={{ animationDelay: ".2s" }}><span className="inv-bubble">{bride} met {groom}!</span></div>
        <div className="inv-panel inv-pop inv-panel-wide" style={{ animationDelay: ".4s" }}><h1>KA-BOOM! WE'RE GETTING MARRIED!</h1></div>
      </header>
    );
  }
  if (layout === "tv") {
    return (
      <header className="inv-hero inv-tv">
        <div className="inv-bars">{["#c0c0c0", "#c0c000", "#00c0c0", "#00c000", "#c000c0", "#c00000", "#0000c0"].map((c) => <i key={c} style={{ background: c }} />)}</div>
        <div className="inv-tv-screen">
          <small>विशेष प्रसारण · SPECIAL BROADCAST</small>
          <h1>{bride} ♥ {groom}</h1>
          {firstEvent && <p>{fmtDate(firstEvent.startsAt)}</p>}
        </div>
      </header>
    );
  }
  return (
    <header className={`inv-hero inv-${layout}`}>
      <Ornament motif={motif} colour={colours.accent} size={layout === "starry" ? 160 : 120} className="inv-hero-ornament" />
      {cover && <div className="inv-cover" style={{ borderColor: colours.accent }}><img src={cover} alt={`${bride} and ${groom}`} /></div>}
      <p className="inv-kicker">{w.invite}</p>
      <h1 className="inv-names">
        <span>{bride}</span>
        <span className="inv-weds">{w.weds}</span>
        <span>{groom}</span>
      </h1>
      <p className="inv-kicker">{w.request}</p>
      {firstEvent && <p className="inv-hero-date">{fmtDate(firstEvent.startsAt)}{invite.weddingCity ? ` · ${invite.weddingCity}` : ""}</p>}
    </header>
  );
}

export default function InviteView({ invite, onRsvp, preview = false }) {
  const spec = invite.template?.spec || {};
  const layout = layoutOf(spec.motif);
  const colours = paletteOf(spec, invite.palette);
  const lang = (invite.languages || []).find((l) => WORDS[l]) || "en";
  const w = WORDS[lang];
  useFonts(spec.fonts);

  const events = [...(invite.events || [])].sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));
  const photos = invite.photos || [];
  const cover = invite.cover?.url || photos[0]?.url || null;
  const style = {
    "--inv-deep": colours.deep, "--inv-accent": colours.accent, "--inv-paper": colours.paper,
    "--inv-display": `"${spec.fonts?.[0] || "Playfair Display"}", serif`, "--inv-body": `"${spec.fonts?.[1] || "Lora"}", serif`,
  };

  return (
    <div className={`inv-page inv-layout-${layout} inv-motion-${spec.motion || "fade-rise"}${preview ? " inv-preview" : ""}`} style={style}>
      <Particles motion={spec.motion} colour={colours.accent} />
      <Hero invite={{ ...invite, events }} layout={layout} motif={spec.motif} colours={colours} w={w} cover={cover} />
      <Countdown events={events} w={w} />
      {invite.story && <section className="inv-section inv-story"><h3>{w.story}</h3><p>{invite.story}</p></section>}
      {layout !== "poster" && <Families invite={invite} w={w} />}
      {events.length > 0 && (
        <section className="inv-section">
          <h3>{w.events}</h3>
          <div className="inv-events">{events.map((e) => <EventCard key={e.id} e={e} w={w} layout={layout} />)}</div>
        </section>
      )}
      {photos.length > 1 && (
        <section className="inv-section">
          <h3>{w.gallery}</h3>
          <div className="inv-gallery">{photos.map((p) => <figure key={p.id}><img src={p.url} alt={p.caption || ""} loading="lazy" />{p.caption && <figcaption>{p.caption}</figcaption>}</figure>)}</div>
        </section>
      )}
      <Rsvp invite={{ ...invite, events }} w={w} onRsvp={onRsvp} preview={preview} />
      <footer className="inv-footer">
        {invite.hashtag && <div className="inv-hashtag">#{invite.hashtag.replace(/^#/, "")}</div>}
        <a href="https://dalaillama.in/invite-studio" target="_blank" rel="noopener noreferrer">Made with Dalaillama Invitations</a>
      </footer>
    </div>
  );
}

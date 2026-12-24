import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import InviteView, { SECTIONS, lookOf, mapsFor } from "./InviteView.jsx";
import { Ornament, fontsHref, paletteOf } from "./themes.jsx";
import { demoInvite } from "./demo.js";
import { api, designLinkFor, newKey, rupees, session, sharedBy } from "./inviteApi.js";
import { FREE_GUEST_LIMIT, PLANS, RISE_LABEL, planIncludes, priceNow, unlockedTab, WANT_VIDEO_KEY } from "./price.js";
import { Flash, flash } from "./flash.jsx";
import { payWith } from "./razorpay.js";
import { studioStep, watchLeaving } from "./funnel.js";
import { cardName, missingParts, tabsToFill, withSamples } from "./sampleFill.js";
import { placeSearchUrl, venuesFrom } from "./venueSearch.js";
import { canPickContacts, cleanPhone, fromContacts, parseList, roomFor } from "./guestPaste.js";
import HelpAsk from "./HelpAsk.jsx";
import QuickStart from "./QuickStart.jsx";
import { quickFill, quickLeadBody, startsAtOf } from "./quickStart.js";
import CardVideoTab from "./CardVideoTab.jsx";
import { inviteSignInUrl } from "./links.js";
import { CARD_PARTS, EDITABLE, cardPartOf, focusField } from "./cardTap.js";
import FamilyRows from "./FamilyRows.jsx";
import CardEditor from "./CardEditor.jsx";
import "./invites.css";

// dalaillama.in/invite-studio: the couple builds, shares and tracks their invitation themselves.

const LANGUAGES = [["en", "English"], ["hi", "हिन्दी"], ["gu", "ગુજરાતી"], ["mr", "मराठी"], ["pa", "ਪੰਜਾਬੀ"], ["bn", "বাংলা"], ["ta", "தமிழ்"], ["te", "తెలుగు"], ["ml", "മലയാളം"], ["kn", "ಕನ್ನಡ"], ["ur", "اردو"]];
const EVENT_TYPES = [["HALDI", "Haldi"], ["MEHNDI", "Mehndi"], ["SANGEET", "Sangeet"], ["WEDDING", "Wedding"], ["RECEPTION", "Reception"], ["OTHER", "Other"]];
// Make the card, add its song, guests and video, then publish last; RSVPs come in after.
const TABS = [["design", "Design"], ["couple", "Couple & family"], ["events", "Events"], ["photos", "Photos"], ["music", "Music"], ["guests", "Guests"], ["cardvideo", "Card as video"], ["publish", "Publish"], ["rsvps", "RSVPs"], ["team", "Need help?"]];
/** The steps that lead on to the next one with a "Next" button (the extras don't). */
const MAIN_STEPS = ["design", "couple", "events", "photos", "music", "guests", "cardvideo", "publish"];

/** Font pairs for the composed look: [display, body], all Google Fonts with Devanagari or a fallback. */
const FONT_PAIRS = [
  ["Design default", null],
  ["Classic serif", ["Playfair Display", "Lora"]],
  ["Royal", ["Cinzel Decorative", "Cormorant Garamond"]],
  ["Handwritten", ["Great Vibes", "Lora"]],
  ["Modern", ["Poppins", "Inter"]],
  ["Hindi elegant", ["Tiro Devanagari Hindi", "Noto Serif Devanagari"]],
  ["Hindi modern", ["Yatra One", "Hind"]],
  ["Playful", ["Pacifico", "Nunito"]],
];

function useAsync() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = useCallback(async (fn) => {
    setBusy(true); setError("");
    try { return await fn(); } catch (err) { setError(err.message); return undefined; } finally { setBusy(false); }
  }, []);
  return { busy, error, setError, run };
}

/** Scrolls itself into view: on a phone the visitor is often far down the form (at the Pay button)
 * when the message appears at the top, and would otherwise see nothing happen. */
function Err({ text }) {
  const ref = useRef(null);
  useEffect(() => { if (text) ref.current?.scrollIntoView({ block: "center", behavior: "smooth" }); }, [text]);
  return text ? <p ref={ref} className="st-error" role="alert">{text}</p> : null;
}

// ---- sign in ----------------------------------------------------------------------------------

// Sign-in lives in the creator app (one Keycloak login): ?from=wedding opens it in wedding mode,
// on the couple's invitation. The design picked here rides along in the link and opens there as
// their first card.
function SignIn({ chosen, onBack, onSignedIn }) {
  const signInUrl = inviteSignInUrl({ code: chosen?.code, palette: chosen?.palette, via: sharedBy.get() });
  return (
    <div className="st-signin">
      <div className="st-signin-card">
        <Ornament motif={chosen?.spec?.motif || "ganesha"} colour="#d4af37" size={72} />
        <h1>Welcome back</h1>
        <KeepCard account={null} onSignedIn={onSignedIn} start="login" />
        <p className="st-muted st-small">Creators and couples who signed up in the Dalaillama app: <a href={signInUrl}>sign in there</a>.</p>
        {onBack && <button type="button" className="st-link" onClick={onBack}>← Back to the designs</button>}
      </div>
    </div>
  );
}

/** Saving a guest's cards (made, maybe paid and published, before signing in) to an account.
 * register: email + password on the spot, no mail to wait for. login: an email that already has
 * a password; the cards join it. code: a mailed code, for accounts with no password or a
 * forgotten one. Without an account (the site's Sign in page) it starts at login. */
/** Who is signing up (AccountRelation on the server): asked once, so we know who we're talking to. */
const RELATIONS = [["BRIDE", "Bride"], ["GROOM", "Groom"], ["FAMILY", "Family of the couple"], ["FRIEND", "Friend"], ["PLANNER", "Wedding planner"]];

function KeepCard({ account, onSignedIn, title, intro, start = "register" }) {
  const [mode, setMode] = useState(start);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState(account?.phone || "");
  const [relation, setRelation] = useState(account?.relation || "");
  const [name, setName] = useState(account?.name || "");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [wait, setWait] = useState(0);
  const { busy, error, setError, run } = useAsync();
  useEffect(() => {
    if (wait <= 0) return undefined;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);
  const done = (s) => { session.set(s.token); studioStep("account_saved", { how: mode }); onSignedIn(s.account); };
  const go = (next, why = "") => { setMode(next); setNote(why); setError(""); setSent(false); setCode(""); };
  const register = (e) => {
    e.preventDefault();
    run(async () => {
      try { done(await api.register(email.trim(), password, phone, name.trim() || undefined, relation)); } catch (err) {
        // No password on that account: straight to a mailed code, which is the only way it signs in.
        if (err.code === "EMAIL_NEEDS_CODE") { go("code", err.message); await api.requestCode(email.trim(), phone, name.trim() || undefined, relation); setSent(true); setWait(30); return; }
        if (err.code !== "EMAIL_IN_USE") throw err;
        go("login", "This email already has an account. Sign in to add this card to it.");
      }
    });
  };
  const login = (e) => { e.preventDefault(); run(async () => done(await api.login(email.trim(), password))); };
  const send = () => run(async () => { await api.requestCode(email.trim(), phone, name.trim() || account?.name || undefined, relation || undefined); setSent(true); setWait(30); });
  const verify = (e) => { e.preventDefault(); run(async () => done(await api.verify(email.trim(), code.trim()))); };
  const emailField = <label>Your email<input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={254} /></label>;
  const passwordField = (autoComplete) => (
    <label>Password
      <span className="st-pass">
        <input type={show ? "text" : "password"} autoComplete={autoComplete} minLength={8} maxLength={72} value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="button" className="st-link" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button>
      </span>
    </label>
  );
  const relationField = (
    <fieldset className="st-relation">
      <legend>You are the</legend>
      <div className="st-chips">{RELATIONS.map(([code, label]) => <button key={code} type="button" className={relation === code ? "on" : ""} aria-pressed={relation === code} onClick={() => setRelation(code)}>{label}</button>)}</div>
    </fieldset>
  );
  const phoneField = <label>WhatsApp number<input inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)} required maxLength={16} /></label>;
  return (
    <div className="st-card st-keep">
      <h3>{mode === "register" ? title : mode === "login" ? "Sign in" : "Sign in with a mailed code"}</h3>
      {mode === "register" && <p className="st-muted">{intro}</p>}
      {note && <p className="st-ok">{note}</p>}
      {mode === "register" && (
        <form onSubmit={register} data-clarity-mask="true">
          {relationField}<label>Your name<input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} /></label>{emailField}{phoneField}{passwordField("new-password")}
          <small className="st-muted">At least 8 characters.</small>
          <button className="st-primary" disabled={busy || !relation || !name.trim()}>Save my invitation</button>
          {!relation && <small className="st-muted">Tell us who you are: bride, groom, family, friend or planner.</small>}
          <button type="button" className="st-link" onClick={() => go("login")}>I already have an account</button>
        </form>
      )}
      {mode === "login" && (
        <form onSubmit={login} data-clarity-mask="true">
          {emailField}{passwordField("current-password")}
          <button className="st-primary" disabled={busy}>Sign in</button>
          <button type="button" className="st-link" onClick={() => go("code")}>Forgot it, or no password? Mail me a code</button>
          {account?.guest && <button type="button" className="st-link" onClick={() => go("register")}>New here? Save with a new email</button>}
        </form>
      )}
      {mode === "code" && (!sent ? (
        <form onSubmit={(e) => { e.preventDefault(); send(); }} data-clarity-mask="true">
          {emailField}{phoneField}
          <button className="st-primary" disabled={busy}>Mail me a code</button>
          <button type="button" className="st-link" onClick={() => go("login")}>Back to password</button>
        </form>
      ) : (
        <form onSubmit={verify} data-clarity-mask="true">
          <label>The 6-digit code we mailed to {email}<input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} required /></label>
          <p className="st-muted st-small">It can take a minute or two to arrive. Check Spam and Promotions too.</p>
          <button className="st-primary" disabled={busy}>Sign in</button>
          <button type="button" className="st-link" disabled={busy || wait > 0} onClick={send}>{wait > 0 ? `Send it again in ${wait}s` : "Send it again"}</button>
        </form>
      ))}
      <Err text={error} />
    </div>
  );
}

/** Keycloak sign-up asks no phone; we ask once, so the maker and payments can reach them. */
/** Before a free card goes live: their name, WhatsApp number and who they are to the couple, if sign-up
 * didn't ask (older accounts). So we know who to call about their card. */
function AboutYou({ account, onSaved }) {
  const [name, setName] = useState(account.name || "");
  const [phone, setPhone] = useState(account.phone || "");
  const [relation, setRelation] = useState(account.relation || "");
  const { busy, error, run } = useAsync();
  const save = (e) => { e.preventDefault(); run(async () => { onSaved(await api.updateMe(name.trim(), phone.trim(), relation)); flash("Saved ✓"); studioStep("about_you"); }); };
  return (
    <form className="st-card st-keep" onSubmit={save} data-clarity-mask="true">
      <h3>One last thing: about you</h3>
      <p className="st-muted">So we know who to talk to about your card.</p>
      <fieldset className="st-relation">
        <legend>You are the</legend>
        <div className="st-chips">{RELATIONS.map(([code, label]) => <button key={code} type="button" className={relation === code ? "on" : ""} aria-pressed={relation === code} onClick={() => setRelation(code)}>{label}</button>)}</div>
      </fieldset>
      <label>Your name<input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} /></label>
      <label>WhatsApp number<input inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)} required maxLength={16} /></label>
      <button className="st-primary" disabled={busy || !relation || !name.trim() || phone.replace(/\D/g, "").length < 10}>Save and continue</button>
      <Err text={error} />
    </form>
  );
}

function PhoneAsk({ account, onSaved }) {
  const [phone, setPhone] = useState("");
  const [skipped, setSkipped] = useState(() => !!localStorage.getItem("inv_phone_skip"));
  const { busy, error, run } = useAsync();
  if (skipped) return null;
  const save = (e) => { e.preventDefault(); run(async () => { onSaved(await api.updateMe(account.name, phone)); flash("Saved ✓"); }); };
  return (
    <form className="st-card st-phone-ask" onSubmit={save} data-clarity-mask="true">
      <span>Add your phone number, so we can reach you about your card.</span>
      <input inputMode="tel" placeholder="+91 98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)} required maxLength={16} />
      <button className="st-primary" disabled={busy}>Save</button>
      <button type="button" className="st-link" onClick={() => { localStorage.setItem("inv_phone_skip", "1"); setSkipped(true); }}>Not now</button>
      <Err text={error} />
    </form>
  );
}

// ---- try the designs before signing in ------------------------------------------------------

const PENDING_KEY = "inv_pending_design";

/** One design, running live with a sample couple, with its colours and a "use it" button. */
function DesignDemo({ templates, code, onClose, onUse, busy, onShown }) {
  const index = Math.max(0, templates.findIndex((t) => t.code === code));
  const [i, setI] = useState(index);
  const t = templates[i];
  const palettes = Object.entries(t?.spec?.palettes || {});
  const [palette, setPalette] = useState(palettes[0]?.[0]);
  useEffect(() => { setPalette(Object.keys(t?.spec?.palettes || {})[0]); }, [t?.code]);
  useEffect(() => { if (t?.code) onShown?.(t.name); }, [t?.code, t?.name, onShown]);
  // Flicking through: each design they move to is a view, so Clarity shows how far they browsed.
  const step = (d) => {
    const next = templates[(i + d + templates.length) % templates.length];
    studioStep("design_view", { template: next.code, how: d > 0 ? "next" : "previous" });
    setI((i + d + templates.length) % templates.length);
  };
  const pickColour = (name) => { studioStep("design_colour", { template: t.code, palette: name }); setPalette(name); };
  const close = () => { studioStep("design_close", { template: t.code }); onClose(); };
  if (!t) return null;
  return (
    <div className="st-demo" role="dialog" aria-label={`${t.name} design preview`}>
      <aside className="st-demo-side">
        <button className="st-link" onClick={close}>← All designs</button>
        <small className="st-muted">Design {i + 1} of {templates.length}</small>
        <h2>{t.name}</h2>
        <p className="st-demo-mood">{t.mood}</p>
        <p>{t.description}</p>
        <h3>Colours</h3>
        <div className="st-chips">
          {palettes.map(([name, cols]) => (
            <button key={name} type="button" className={palette === name ? "on" : ""} onClick={() => pickColour(name)}>
              <span className="st-swatches">{cols.map((c) => <i key={c} style={{ background: c }} />)}</span> {name}
            </button>
          ))}
        </div>
        <ul className="st-demo-points">
          <li>Your names, families and story</li>
          <li>Every function with its own date, venue and Google map</li>
          <li>Your photos, and your song playing as guests open it</li>
          <li>Your guest list: each guest greeted by name, seeing only their functions</li>
          <li>Your card as a video for WhatsApp status</li>
        </ul>
        <p className="st-muted">{t.pricePaise ? `No sign-up to start: make it and preview it free. This design is from ${rupees(priceNow("GUESTS") * 100 + t.pricePaise)} to publish.` : `No sign-up to start. Make it, preview it and publish it at your own link free (with our logo), with up to ${FREE_GUEST_LIMIT} guests. Card + guest management ${rupees(priceNow("GUESTS") * 100)}, card video ${rupees(priceNow("VIDEO") * 100)}, card video with an AI song ${rupees(priceNow("VIDEO_MUSIC") * 100)}.`}</p>
        <button className="st-primary st-demo-use" disabled={busy} onClick={() => onUse(t, palette)}>Create my invitation</button>
        <p className="st-muted st-small st-demo-price">{t.pricePaise ? `Free to make · from ${rupees(priceNow("GUESTS") * 100 + t.pricePaise)} to publish` : "Free to make and publish"}</p>
        <div className="st-demo-nav">
          <button className="st-secondary" onClick={() => step(-1)}>← Previous</button>
          <button className="st-secondary" onClick={() => step(1)}>Next →</button>
        </div>
      </aside>
      <div className="st-demo-stage">
        <div className="st-phone" key={t.code + palette}><InviteView invite={demoInvite(t, palette)} preview /></div>
      </div>
      <div className="st-demo-bar">
        <button className="st-secondary" onClick={() => step(-1)} aria-label="Previous design">←</button>
        <button className="st-primary st-demo-create" disabled={busy} onClick={() => onUse(t, palette)}><span>Create my invitation</span><small>{t.name} · free to make</small></button>
        <button className="st-secondary" onClick={() => step(1)} aria-label="Next design">→</button>
      </div>
    </div>
  );
}


function DesignGallery({ templates, onPick, title, intro, extra }) {
  return (
    <div>
      <div className="st-gallery-head">
        <h1>{title}</h1>
        <p className="st-muted">{intro}</p>
        {extra}
      </div>
      <div className="st-tpl-grid">{templates.map((t) => <TemplateCard key={t.code} t={t} onPick={() => onPick(t.code)} />)}</div>
    </div>
  );
}

function PublicStudio({ templates, inSite, onGuest }) {
  const initial = new URLSearchParams(window.location.search).get("design");
  const [demo, setDemoCode] = useState(initial);
  const [chosen, setChosen] = useState(null);
  const { busy, error, run } = useAsync();
  useEffect(() => { studioStep("open", initial ? { template: initial } : {}); }, [initial]);
  const setDemo = (code) => { if (code) studioStep("design_view", { template: code }); setDemoCode(code); };
  const [designName, setDesignName] = useState("");
  // First screen: their names on a card at once. The full gallery is one tap away (and opens
  // straight away for a ?design= link).
  const [browse, setBrowse] = useState(!!initial);
  if (chosen) {
    return <SignIn chosen={chosen} onBack={() => setChosen(null)} onSignedIn={onGuest} />;
  }
  // No sign-in to start: a guest studio opens on the chosen design. They sign in after paying.
  const use = (t, palette) => run(async () => {
    sharedBy.remember(); // again at the moment they choose, in case the first load missed it
    localStorage.setItem(PENDING_KEY, JSON.stringify({ code: t.code, palette }));
    studioStep("card_started", { template: t.code, signed_in: false });
    const guest = await api.guest();
    session.set(guest.token);
    onGuest(guest.account);
  });
  const quick = (t, palette, typed) => run(async () => {
    sharedBy.remember();
    localStorage.setItem(PENDING_KEY, JSON.stringify({ code: t.code, palette, bride: typed.bride, groom: typed.groom, date: typed.date }));
    studioStep("card_started", { template: t.code, signed_in: false, how: "quick" });
    const guest = await api.guest();
    session.set(guest.token);
    let account = guest.account;
    if (typed.phone.trim()) {
      studioStep("quick_phone");
      account = await api.updateMe(null, typed.phone.trim()).catch(() => account);
      fetch("/api/wedding-requests", { method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify(quickLeadBody({ ...typed, design: t.name })) }).catch(() => {});
    }
    onGuest(account);
  });
  return (
    <div className="st-app">
      {/* Inside the site, its header carries Sign in; a second bar would only repeat it. */}
      {!inSite && <header className="st-header">
        <a href="/invite-studio" className="st-brand">Dalaillama <span>Invitations</span></a>
        <button className="st-wallet" onClick={() => setChosen({ name: "", spec: {} })}>Sign in</button>
      </header>}
      <main className="st-main">
        {!browse ? <QuickStart templates={templates} busy={busy} onStart={quick}
          onBrowse={() => { studioStep("quick_browse"); setBrowse(true); }} onSignIn={() => setChosen({ name: "", spec: {} })} /> :
        <DesignGallery templates={templates} onPick={setDemo}
          title="Wedding invitations at your own link"
          intro="Tap any design to see it working with a sample couple. Pick one and make it yours: no sign-up to start, and free to make, preview and publish at dalaillama.in/w/your-names."
          extra={<><p className="st-muted st-small st-returning">Made your invitation here before? <button type="button" className="st-link" onClick={() => setChosen({ name: "", spec: {} })}>Sign in</button></p></>} />}
      </main>
      {demo && templates.length > 0 && <DesignDemo templates={templates} code={demo} onClose={() => { setDemo(null); setDesignName(""); }} onUse={use} busy={busy} onShown={setDesignName} />}
      {error && <div className="st-demo-error"><Err text={error} /></div>}
      <HelpAsk design={designName} />
    </div>
  );
}

// ---- template cards ---------------------------------------------------------------------------

function TemplateCard({ t, selected, onPick }) {
  const c = paletteOf(t.spec);
  return (
    <button type="button" className={`st-tpl${selected ? " on" : ""}`} onClick={() => onPick(t)} style={{ background: c.deep, color: c.paper }}>
      <span className="st-tpl-orn"><Ornament motif={t.spec?.motif} colour={c.accent} size={56} /></span>
      <strong style={{ fontFamily: `"${t.spec?.fonts?.[0]}", serif` }}>{t.name}</strong>
      <small>{t.mood}</small>
      <span className="st-swatches">{Object.values(t.spec?.palettes || {}).map((p, i) => <i key={i} style={{ background: p[1] }} />)}</span>
      {t.pricePaise > 0 && <span className="st-badge">+{rupees(t.pricePaise)}</span>}
      {t.byCreator && <span className="st-badge st-badge-left">by a creator</span>}
    </button>
  );
}

function DesignTab({ inv, templates, save, busy, onPicked }) {
  const current = templates.find((t) => t.code === inv.templateCode);
  const palettes = Object.entries(current?.spec?.palettes || {});
  const toggleLang = (code) => {
    const has = inv.languages.includes(code);
    const next = has ? inv.languages.filter((l) => l !== code) : [...inv.languages, code].slice(0, 5);
    if (next.length) save({ languages: next });
  };
  return (
    <div>
      <h3>Colours</h3>
      <div className="st-chips">
        {palettes.map(([name, cols]) => (
          <button key={name} type="button" className={inv.palette === name ? "on" : ""} onClick={() => save({ palette: name })}>
            <span className="st-swatches">{cols.map((c) => <i key={c} style={{ background: c }} />)}</span> {name}
          </button>
        ))}
      </div>
      <h3>Languages <small className="st-muted">(up to 5; the page uses the first one you pick)</small></h3>
      <div className="st-chips">{LANGUAGES.map(([code, label]) => <button key={code} type="button" className={inv.languages.includes(code) ? "on" : ""} onClick={() => toggleLang(code)}>{label}</button>)}</div>
      <h3>Design</h3>
      <div className="st-tpl-grid">{templates.map((t) => <TemplateCard key={t.code} t={t} selected={t.code === inv.templateCode} onPick={() => { save({ templateCode: t.code, palette: Object.keys(t.spec?.palettes || {})[0] }); onPicked?.(); }} />)}</div>
      {/* Fewer steps: fonts, headings and section order live here, folded away until wanted. */}
      <details className="st-more">
        <summary>Customise the look: fonts, headings, sections</summary>
        <ComposeTab inv={inv} templates={templates} save={save} busy={busy} />
      </details>
    </div>
  );
}

function ComposeTab({ inv, templates, save, busy }) {
  const look = lookOf(inv.design);
  const base = paletteOf(templates.find((t) => t.code === inv.templateCode)?.spec, inv.palette);
  const colours = { ...base, ...(look.colours || {}) };
  const [headings, setHeadings] = useState(look.headings);
  const put = (patch) => save({ design: { ...(inv.design || {}), ...patch } });
  const move = (i, by) => {
    const order = [...look.order];
    [order[i], order[i + by]] = [order[i + by], order[i]];
    put({ order });
  };
  const toggle = (k) => put({ hidden: look.hidden.includes(k) ? look.hidden.filter((x) => x !== k) : [...look.hidden, k] });
  const label = Object.fromEntries(SECTIONS);
  useEffect(() => { // load every pair once so each chip shows its own font
    const href = fontsHref(FONT_PAIRS.flatMap(([, p]) => p || []));
    if (href && !document.querySelector(`link[href="${href}"]`)) document.head.appendChild(Object.assign(document.createElement("link"), { rel: "stylesheet", href }));
  }, []);
  return (
    <div>
      <p className="st-muted">Compose the card on top of the design: what shows, in which order, with your own headings, fonts and colours. The preview updates as you go.</p>
      <div className="st-card">
        <h3>Sections</h3>
        <ul className="st-list st-sections">
          {look.order.map((k, i) => (
            <li key={k} className={look.hidden.includes(k) ? "off" : ""}>
              <div><b>{label[k]}</b>
                <input placeholder={`Heading (default: ${label[k]})`} value={headings[k] || ""} maxLength={60}
                  onChange={(e) => setHeadings({ ...headings, [k]: e.target.value })}
                  onBlur={() => (headings[k] || "") !== (look.headings[k] || "") && put({ headings })} /></div>
              <div className="st-actions">
                <button className="st-icon" disabled={busy || i === 0} onClick={() => move(i, -1)} aria-label="Move up">↑</button>
                <button className="st-icon" disabled={busy || i === look.order.length - 1} onClick={() => move(i, 1)} aria-label="Move down">↓</button>
                <button className="st-secondary" disabled={busy} onClick={() => toggle(k)}>{look.hidden.includes(k) ? "Show" : "Hide"}</button>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="st-card">
        <h3>Fonts</h3>
        <div className="st-chips">
          {FONT_PAIRS.map(([name, pair]) => (
            <button key={name} type="button" className={JSON.stringify(look.fonts) === JSON.stringify(pair) ? "on" : ""}
              style={pair ? { fontFamily: `"${pair[0]}", serif` } : undefined} onClick={() => put({ fonts: pair })}>{name}</button>
          ))}
        </div>
      </div>
      <div className="st-card">
        <h3>Colours</h3>
        <div className="st-row st-colours">
          {[["deep", "Main"], ["accent", "Accent"], ["paper", "Background"]].map(([k, l]) => (
            <label key={k}>{l}<input type="color" value={colours[k]} onChange={(e) => put({ colours: { ...colours, [k]: e.target.value } })} /></label>
          ))}
          {look.colours && <button className="st-link" onClick={() => put({ colours: null })}>Use the design's colours</button>}
        </div>
      </div>
    </div>
  );
}

function AskCreator({ inv, run, busy }) {
  const [request, setRequest] = useState(undefined);
  const [note, setNote] = useState("");
  useEffect(() => { api.creatorRequest(inv.id).then(setRequest).catch(() => setRequest(null)); }, [inv.id]);
  if (request === undefined) return null;
  if (request?.status === "OPEN") {
    return (
      <div className="st-card"><h3>Asked for a creator ✓</h3>
        <p className="st-muted">A creator will pick it up and start building; we'll mail you who. You can keep editing meanwhile.</p>
        <button className="st-link" disabled={busy} onClick={() => run(async () => { await api.cancelCreatorRequest(inv.id); setRequest(null); })}>Cancel the request</button></div>
    );
  }
  if (request?.status === "TAKEN") return <div className="st-card"><h3>{request.takenByName || "A creator"} is making your card</h3><p className="st-muted">You'll see their changes here. You pay and publish when you're happy.</p></div>;
  return (
    <div className="st-card">
      <h3>Stuck? Ask a creator to make it</h3>
      <p className="st-muted">Most couples finish in a few minutes. If you'd rather someone does it, tell us what you'd like and a creator will build it for you. Publishing your card is free.</p>
      <textarea rows={3} maxLength={1000} placeholder="Wedding date and city, the style you like, anything else" value={note} onChange={(e) => setNote(e.target.value)} />
      <button className="st-secondary" disabled={busy} onClick={() => run(async () => setRequest(await api.askCreator(inv.id, note)))}>Ask a creator</button>
    </div>
  );
}

/** Creators (opened from the creator app) see couples who asked for help and take one. */
function CreatorRequests({ onTaken }) {
  const [rows, setRows] = useState(null);
  const { busy, error, run } = useAsync();
  const load = useCallback(() => api.openRequests().then(setRows).catch(() => setRows([])), []);
  useEffect(() => { load(); }, [load]);
  if (!rows) return null;
  return (
    <div className="st-card">
      <h3>Couples asking for a creator</h3>
      <Err text={error} />
      {!rows.length && <p className="st-muted">No open requests right now.</p>}
      <ul className="st-list">
        {rows.map((r) => (
          <li key={r.id}>
            <div><b>{r.brideName || "Bride"} & {r.groomName || "Groom"}</b>{r.weddingCity ? ` · ${r.weddingCity}` : ""}
              {r.firstEventAt && <> · {new Date(r.firstEventAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}</>}
              {r.note && <><br /><small>{r.note}</small></>}</div>
            <button className="st-primary" disabled={busy} onClick={() => run(async () => { await api.takeRequest(r.id); onTaken(r.invitationId); }).then(load)}>Take this</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TeamTab({ inv, account, run, busy, reload }) {
  const owner = inv.ownerAccountId === account.id;
  const [helper, setHelper] = useState({ email: "", name: "" });
  const [couple, setCouple] = useState({ email: "", name: "", phone: "" });
  const ownerOf = inv.members.find((m) => m.role === "OWNER");
  return (
    <div>
      <div className="st-card">
        <h3>Who works on this card</h3>
        <ul className="st-list">
          {inv.members.map((m) => (
            <li key={m.accountId}>
              <div><b>{m.name || m.email}</b>{m.accountId === account.id ? " (you)" : ""}<br />
                <small className="st-muted">{m.email} · {m.role === "OWNER" ? "the couple: publishes and pays" : "creator: can edit"}</small></div>
              {m.role !== "OWNER" && (owner || m.accountId === account.id) && (
                <button className="st-secondary" disabled={busy} onClick={() => run(async () => { await api.removeMember(inv.id, m.accountId); reload(); })}>
                  {m.accountId === account.id ? "Leave" : "Remove"}
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
      {owner && !account.creatorUserId && <AskCreator inv={inv} run={run} busy={busy} />}
      {owner && (
        <div className="st-card">
          <h3>Know a creator? Add them</h3>
          <p className="st-muted">Add your creator's email: they sign in with it and can edit this card. Only you pay and publish.</p>
          <form className="st-row" onSubmit={(e) => { e.preventDefault(); run(async () => { await api.addMember(inv.id, helper.email, helper.name); setHelper({ email: "", name: "" }); reload(); }); }}>
            <input type="email" placeholder="Creator's email" value={helper.email} onChange={(e) => setHelper({ ...helper, email: e.target.value })} required />
            <input placeholder="Name (optional)" value={helper.name} onChange={(e) => setHelper({ ...helper, name: e.target.value })} maxLength={120} />
            <button className="st-secondary" disabled={busy}>Add creator</button>
          </form>
        </div>
      )}
      {owner && !inv.publishedAt && (
        <div className="st-card">
          <h3>Made this for a couple? Hand it over</h3>
          <p className="st-muted">The couple becomes the owner: they get a mail, sign in with their email, check the card, pay and publish. You stay on as their creator and can keep editing.</p>
          <form className="st-row" onSubmit={(e) => { e.preventDefault(); run(async () => { await api.handover(inv.id, couple.email, couple.name, couple.phone); reload(); }); }}>
            <input type="email" placeholder="Couple's email" value={couple.email} onChange={(e) => setCouple({ ...couple, email: e.target.value })} required />
            <input placeholder="Name" value={couple.name} onChange={(e) => setCouple({ ...couple, name: e.target.value })} maxLength={120} />
            <input placeholder="Phone" inputMode="tel" value={couple.phone} onChange={(e) => setCouple({ ...couple, phone: e.target.value })} maxLength={16} />
            <button className="st-primary" disabled={busy}>Hand over</button>
          </form>
        </div>
      )}
      {!owner && <p className="st-muted">You're helping {ownerOf?.name || ownerOf?.email || "the couple"}. They publish and choose their plan.</p>}
    </div>
  );
}

function CoupleTab({ inv, save, busy }) {
  const [f, setF] = useState({ brideName: inv.brideName || "", groomName: inv.groomName || "", brideFamily: inv.brideFamily || [], groomFamily: inv.groomFamily || [], story: inv.story || "", hashtag: inv.hashtag || "", weddingCity: inv.weddingCity || "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const clean = (rows) => rows.filter((r) => r.relation.trim() && r.name.trim());
  // Saved whenever they leave a field (and on Save), so "Next" or another tab never loses what they typed.
  const payload = () => ({ ...f, brideFamily: clean(f.brideFamily), groomFamily: clean(f.groomFamily) });
  const saved = useRef(JSON.stringify(payload()));
  const saveIfChanged = () => {
    const next = JSON.stringify(payload());
    if (next === saved.current) return;
    saved.current = next;
    save(payload());
  };
  return (
    <form onSubmit={(e) => { e.preventDefault(); saved.current = JSON.stringify(payload()); save(payload()); }} onBlur={saveIfChanged}>
      <div className="st-row">
        <label>Bride's name<input data-field="brideName" value={f.brideName} onChange={set("brideName")} maxLength={80} /></label>
        <label>Groom's name<input value={f.groomName} onChange={set("groomName")} maxLength={80} /></label>
      </div>
      <div data-field="family"><FamilyRows label="Bride's family" rows={f.brideFamily} onChange={(v) => setF({ ...f, brideFamily: v })} />
      <FamilyRows label="Groom's family" rows={f.groomFamily} onChange={(v) => setF({ ...f, groomFamily: v })} /></div>
      <label>Your story <small className="st-muted">(optional)</small><textarea data-field="story" rows={4} value={f.story} onChange={set("story")} maxLength={2000} /></label>
      <div className="st-row">
        <label>Hashtag<input data-field="hashtag" value={f.hashtag} onChange={set("hashtag")} maxLength={60} placeholder="#PriyaKiRahul" /></label>
        <label>City<input value={f.weddingCity} onChange={set("weddingCity")} maxLength={60} /></label>
      </div>
      <button className="st-primary" disabled={busy}>Save</button>
    </form>
  );
}

/** Search the venue as they type and pick it: its name, address and exact pin fill in (venueSearch.js). */
function VenueSearch({ onPick }) {
  const [text, setText] = useState("");
  const [found, setFound] = useState(null);
  useEffect(() => {
    const url = placeSearchUrl(text);
    if (!url) { setFound(null); return undefined; }
    const ctl = new AbortController();
    const t = setTimeout(() => fetch(url, { signal: ctl.signal }).then((r) => r.json()).then((a) => setFound(venuesFrom(a))).catch(() => {}), 350);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [text]);
  return (
    <div className="st-venue-search">
      <label>Find the venue <small className="st-muted">(type its name and city, then pick it)</small>
        <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Taj Palace, New Delhi" autoComplete="off" /></label>
      {found && (
        <ul className="st-venue-results" role="listbox" aria-label="Venues found">
          {found.map((v) => (
            <li key={v.mapUrl + v.venueName}><button type="button" role="option" aria-selected="false"
              onClick={() => { onPick(v); setText(""); setFound(null); studioStep("venue_pick"); }}>
              <b>{v.venueName}</b><small>{v.venueAddress}</small></button></li>
          ))}
          {!found.length && <li className="st-muted st-small">Nothing found. Try the venue's name with its city, or type it below.</li>}
        </ul>
      )}
    </div>
  );
}

/** Venue on Google Maps: a live map from the name and address as they type, a button to find the
 * exact place, and an optional pasted link (a shared pin) that wins over the search. */
function VenuePicker({ f, set }) {
  const maps = mapsFor(f);
  return (
    <div className="st-venue">
      {maps?.embed && <iframe title="Venue map" src={maps.embed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />}
      <div className="st-row">
        <label>Google Maps link <small className="st-muted">(optional: paste the pin you share on WhatsApp)</small>
          <input type="url" value={f.mapUrl} onChange={set("mapUrl")} placeholder="https://maps.app.goo.gl/…" /></label>
      </div>
      {maps && <a className="st-link" href={maps.open} target="_blank" rel="noopener noreferrer">Find on Google Maps ↗</a>}
      <p className="st-muted st-small">Guests see this map and a directions button on the invitation.</p>
    </div>
  );
}

const emptyEvent = { type: "WEDDING", title: "", date: "", time: "19:00", venueName: "", venueAddress: "", mapUrl: "", dressCode: "", note: "" };
/** Ready-made tag lines per function; the couple can also write their own. Saved as the event's note. */
const TAGLINES = {
  HALDI: ["Let the colours of love begin", "A splash of haldi, a lot of love"],
  MEHNDI: ["Henna, laughter and love", "Every pattern tells our story"],
  SANGEET: ["An evening of music and dance", "Let's dance into forever"],
  WEDDING: ["Two hearts, one soul", "Together with our families", "Shubh Vivah"],
  RECEPTION: ["Celebrate with us", "An evening of love, food and dance"],
  OTHER: ["Join us to celebrate"],
};
const OWN = "__own__";
const MAX_PHOTOS = 10;

function TaglinePicker({ type, value, onChange }) {
  const options = TAGLINES[type] || TAGLINES.OTHER;
  const [own, setOwn] = useState(Boolean(value) && !options.includes(value));
  return (
    <label>Tag line <small className="st-muted">(optional)</small>
      <select value={own ? OWN : value} onChange={(e) => {
        const v = e.target.value;
        setOwn(v === OWN);
        onChange(v === OWN ? "" : v);
      }}>
        <option value="">No tag line</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
        <option value={OWN}>Write my own…</option>
      </select>
      {own && <input value={value} onChange={(e) => onChange(e.target.value)} maxLength={120} placeholder="Your own line" autoFocus />}
    </label>
  );
}
const fmtWhen = (iso) => new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

function EventsTab({ inv, reload, run, busy }) {
  const [f, setF] = useState(emptyEvent);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const move = (i, by) => {
    const ids = inv.events.map((x) => x.id);
    [ids[i], ids[i + by]] = [ids[i + by], ids[i]];
    run(async () => { await api.reorderEvents(inv.id, ids); reload(); });
  };
  const add = (e) => {
    e.preventDefault();
    const label = EVENT_TYPES.find(([v]) => v === f.type)?.[1];
    run(async () => {
      await api.addEvent(inv.id, {
        type: f.type, title: f.title || label, startsAt: `${f.date}T${f.time}:00+05:30`,
        venueName: f.venueName || null, venueAddress: f.venueAddress || null, mapUrl: f.mapUrl || null, dressCode: f.dressCode || null, note: f.note || null,
      });
      setF(emptyEvent); reload();
    });
  };
  return (
    <div>
      <ul className="st-list">
        {inv.events.map((e, i) => (
          <li key={e.id}>
            <div><span className="st-tag">{e.type.toLowerCase()}</span> <b>{e.title}</b>{e.note && <> · <i>{e.note}</i></>}<br /><small>{fmtWhen(e.startsAt)}{e.venueName ? ` · ${e.venueName}` : ""}</small></div>
            <span className="st-row-actions">
              <button className="st-icon" disabled={busy || i === 0} onClick={() => move(i, -1)} aria-label="Move up">↑</button>
              <button className="st-icon" disabled={busy || i === inv.events.length - 1} onClick={() => move(i, 1)} aria-label="Move down">↓</button>
              <button className="st-icon" onClick={() => run(async () => { await api.deleteEvent(inv.id, e.id); reload(); })} aria-label="Delete">×</button>
            </span>
          </li>
        ))}
        {inv.events.length > 1 && <li className="st-muted st-small">Guests see the functions in this order. Use ↑ ↓ to change it.</li>}
        {!inv.events.length && <li className="st-muted">No functions yet. Add Haldi, Mehndi, Sangeet, the wedding and the reception, each with its own date.</li>}
      </ul>
      <form onSubmit={add} className="st-card" data-field="event">
        <h3>Add a function</h3>
        <div className="st-row">
          <label>Type<select value={f.type} onChange={set("type")}>{EVENT_TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
          <label>Event name<input value={f.title} onChange={set("title")} placeholder={EVENT_TYPES.find(([v]) => v === f.type)?.[1]} maxLength={80} /></label>
        </div>
        <div className="st-row">
          <label>Date<input type="date" value={f.date} onChange={set("date")} required /></label>
          <label>Time (IST)<input type="time" value={f.time} onChange={set("time")} required /></label>
        </div>
        <TaglinePicker key={f.type} type={f.type} value={f.note} onChange={(note) => setF({ ...f, note })} />
        <VenueSearch onPick={(v) => setF({ ...f, ...v })} />
        <label>Venue<input value={f.venueName} onChange={set("venueName")} maxLength={120} /></label>
        <label>Address<input value={f.venueAddress} onChange={set("venueAddress")} maxLength={300} /></label>
        <VenuePicker f={f} set={set} />
        <div className="st-row">
          <label>Dress code<input value={f.dressCode} onChange={set("dressCode")} maxLength={120} placeholder="Shades of yellow" /></label>
        </div>
        <button className="st-primary" disabled={busy}>Add function</button>
      </form>
    </div>
  );
}

function PhotosTab({ inv, reload, run, busy, save }) {
  const [kind, setKind] = useState("COUPLE");
  const photos = inv.media.filter((m) => m.kind !== "VIDEO" && m.kind !== "MUSIC");
  const uploaded = inv.media.filter((m) => m.kind === "COUPLE" || m.kind === "MEMORY").length;
  const room = Math.max(0, MAX_PHOTOS - uploaded);
  const upload = (files) => run(async () => {
    for (const file of files.slice(0, room)) await api.upload(inv.id, kind, file, null, false);
    reload();
  });
  return (
    <div>
      <div className="st-card">
        <div className="st-chips">
          {[["COUPLE", "Couple photos"], ["MEMORY", "Memories"]].map(([v, l]) => <button key={v} type="button" className={kind === v ? "on" : ""} onClick={() => setKind(v)}>{l}</button>)}
        </div>
        <p className="st-muted st-small">Your journey together: up to {MAX_PHOTOS} of your own photos. {uploaded} of {MAX_PHOTOS} added.</p>
        <p className="st-muted st-small">Tap "Make hero picture" on the photo that should sit at the centre of your card (otherwise the first photo is used).</p>
        <label className="st-drop" data-field="photos">
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => { upload([...e.target.files]); e.target.value = ""; }} disabled={busy || !room} />
          {busy ? "Uploading…" : room ? `Choose photos (up to ${room} more; JPG, PNG or WebP, 10 MB each)` : `All ${MAX_PHOTOS} photos added. Delete one to add another.`}
        </label>
      </div>
      <div className="st-photos">
        {photos.map((m) => (
          <figure key={m.id} className={inv.coverMediaId === m.id ? "cover" : ""}>
            <img src={m.url} alt="" loading="lazy" />
            <figcaption>
              <span className="st-tag">{m.kind.toLowerCase()}</span>
              <button className="st-link" onClick={() => save({ coverMediaId: m.id })}>{inv.coverMediaId === m.id ? "★ Hero picture" : "Make hero picture"}</button>
              <button className="st-icon" onClick={() => run(async () => { await api.deleteMedia(inv.id, m.id); reload(); })} aria-label="Delete">×</button>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

/** Adding guests the quick way: from the phone's contacts, one by one with Enter (it stays on the
 * name box for the next), or a pasted list in any shape. Never more than the plan takes. */
function GuestAdder({ inv, guests, personal, run, busy, after }) {
  const [g, setG] = useState({ name: "", phone: "" });
  const [groupId, setGroupId] = useState("");
  const [partySize, setPartySize] = useState(1);
  const [pasted, setPasted] = useState("");
  const nameRef = useRef(null);
  const phoneRef = useRef(null);
  const room = roomFor(guests.length, personal ? Infinity : FREE_GUEST_LIMIT);
  const batch = parseList(pasted, guests);
  const add = (list, how) => {
    const take = list.slice(0, room === Infinity ? list.length : room);
    if (!take.length) return;
    run(async () => {
      await api.addGuests(inv.id, take.map((x) => ({ ...x, groupId: groupId || null, partySize: Number(partySize) || 1 })));
      studioStep("guests_added", { how, count: take.length });
      after();
    }, take.length < list.length ? `Added ${take.length} ✓ The free card holds ${FREE_GUEST_LIMIT} guests.` : `Added ${take.length} ✓`);
  };
  const pickContacts = async () => {
    try {
      const picked = await navigator.contacts.select(["name", "tel"], { multiple: true });
      const list = fromContacts(picked, guests);
      if (list.length) add(list, "contacts");
    } catch { /* closed the picker */ }
  };
  const quickAdd = (e) => {
    e.preventDefault();
    const one = { name: g.name.trim(), phone: cleanPhone(g.phone) || g.phone.trim() };
    if (!one.name) return;
    add([one], "one");
    setG({ name: "", phone: "" });
    nameRef.current?.focus();
  };
  return (
    <div className="st-card st-adder">
      <div className="st-adder-head">
        <h3>Add your guests</h3>
        <span className="st-room">{room === Infinity ? `${guests.length} added · no limit` : `${guests.length} of ${FREE_GUEST_LIMIT} · ${room} more`}</span>
      </div>
      {room === 0 ? (
        <p className="st-error">The free card holds {FREE_GUEST_LIMIT} guests. Card + guest management ({rupees(priceNow("GUESTS") * 100)}) takes any number.</p>
      ) : (
        <>
          {canPickContacts() && (
            <button type="button" className="st-primary st-wide-btn" disabled={busy} onClick={pickContacts}>📇 Add from my phone's contacts</button>
          )}
          <form className="st-quick" onSubmit={quickAdd}>
            <input ref={nameRef} placeholder="Guest's name" value={g.name} onChange={(e) => setG({ ...g, name: e.target.value })} required maxLength={120} autoComplete="off" enterKeyHint="next"
              onKeyDown={(e) => { if (e.key === "Enter" && g.name.trim()) { e.preventDefault(); phoneRef.current?.focus(); } }} />
            <input ref={phoneRef} placeholder="WhatsApp number" inputMode="tel" value={g.phone} onChange={(e) => setG({ ...g, phone: e.target.value })} maxLength={20} autoComplete="off" enterKeyHint="done" />
            <button className="st-secondary" disabled={busy || !g.name.trim()}>+ Add</button>
          </form>
          <p className="st-muted st-small">Type a name and number, press Enter, and type the next.{personal ? " Each guest sees their own name on their card." : ""}</p>
          <details className="st-more">
            <summary>Paste a list (from WhatsApp, Excel or your notes)</summary>
            <textarea rows={6} value={pasted} onChange={(e) => setPasted(e.target.value)} placeholder={"One guest per line, name and number in any order:\nNeha Sharma 98333 33333\nMama ji, +91 98765 43210\nDadi"} />
            <button type="button" className="st-primary" disabled={busy || !batch.length} onClick={() => { add(batch, "paste"); setPasted(""); }}>
              {batch.length ? `Add ${batch.length} ${batch.length === 1 ? "guest" : "guests"}` : "Add guests"}
            </button>
            {batch.length > room && <p className="st-muted st-small">Only the first {room} fit on the free card.</p>}
          </details>
          <div className="st-adder-opts">
              <label>Group<select value={groupId} onChange={(e) => setGroupId(e.target.value)}><option value="">No group</option>{inv.groups.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
              <label>People each<input type="number" min="1" max="20" value={partySize} onChange={(e) => setPartySize(e.target.value)} /></label>
            </div>
        </>
      )}
    </div>
  );
}

function GuestsTab({ inv, reload, run, busy, seeAs }) {
  const [guests, setGuests] = useState([]);
  const [group, setGroup] = useState({ name: "", eventIds: [] });
  const load = useCallback(() => api.guests(inv.id).then(setGuests).catch(() => {}), [inv.id]);
  useEffect(() => { load(); }, [load]);
  const groupName = (id) => inv.groups.find((x) => x.id === id)?.name || "—";
  const toggle = (id) => setGroup({ ...group, eventIds: group.eventIds.includes(id) ? group.eventIds.filter((x) => x !== id) : [...group.eventIds, id] });
  // Guest management: each guest's own card. A free card: everyone gets the shared card at its link.
  const personal = planIncludes(inv.plan, "GUESTS");
  const live = inv.status === "PUBLISHED";
  const cardFor = (guest) => guest.personalUrl || (live ? inv.url : null);
  const shareText = (guest) => encodeURIComponent(`Namaste ${guest.name}! ${inv.brideName?.split(" ")[0]} & ${inv.groomName?.split(" ")[0]} invite you to their wedding: ${cardFor(guest)}`);
  const waLink = (guest) => {
    const digits = (guest.phone || "").replace(/\D/g, "");
    const to = digits.length === 10 ? "91" + digits : digits; // Indian numbers saved without the country code
    return `https://wa.me/${to}?text=${shareText(guest)}`;
  };
  // Opens their own mail app with the guest's personal link written in (nothing is sent from our servers).
  const mailLink = (guest) => `mailto:${encodeURIComponent(guest.email)}?subject=${encodeURIComponent(`Invitation: ${inv.brideName || ""} & ${inv.groomName || ""}`)}&body=${shareText(guest)}`;
  const sent = (guest) => { if (!guest.sentAt) api.markSent(inv.id, guest.id).then(load).catch(() => {}); };
  const next = guests.find((x) => cardFor(x) && !x.sentAt);
  const download = () => run(async () => {
    const text = await api.exportCsv(inv.id);
    const url = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: "guests.csv" }).click();
    URL.revokeObjectURL(url);
  }, false);
  return (
    <div>
      <p className="st-private-note" data-clarity-unmask="true">🔒 Only you see this list. It never shows on the card: each guest sees just the invitation, with their own name if you send them their link.</p>
      <GuestAdder inv={inv} guests={guests} personal={personal} run={run} busy={busy} after={() => { load(); reload(); }} />
      <details className="st-card st-more st-groups">
        <summary>Groups: who's invited to which function <small className="st-muted">(optional; no groups = everyone to all)</small></summary>
        <ul className="st-list">
          {inv.groups.map((x) => (
            <li key={x.id}><div><b>{x.name}</b> · {x.guestCount} guests<br /><small>{x.eventIds.length ? inv.events.filter((e) => x.eventIds.includes(e.id)).map((e) => e.title).join(", ") : "All functions"}</small></div>
              <button className="st-icon" onClick={() => run(async () => { await api.deleteGroup(inv.id, x.id); reload(); })} aria-label="Delete">×</button></li>
          ))}
        </ul>
        <form onSubmit={(e) => { e.preventDefault(); run(async () => { await api.createGroup(inv.id, group); setGroup({ name: "", eventIds: [] }); reload(); }); }}>
          <input placeholder="Office friends, Mama ji's family…" value={group.name} onChange={(e) => setGroup({ ...group, name: e.target.value })} required maxLength={60} />
          <div className="st-chips">{inv.events.map((e) => <button key={e.id} type="button" className={group.eventIds.includes(e.id) ? "on" : ""} onClick={() => toggle(e.id)}>{e.title}</button>)}</div>
          <button className="st-secondary" disabled={busy}>Add group</button>
        </form>
      </details>
      <div className="st-toolbar"><b>{guests.length} {guests.length === 1 ? "guest" : "guests"}{personal ? "" : ` of ${FREE_GUEST_LIMIT}`}</b><button className="st-link" onClick={download}>Download CSV</button></div>
      {!live && guests.length > 0 && <p className="st-muted">You can send each guest the card once you publish.</p>}
      {!personal && (
        <div className="st-card st-upsell"><b>Greet every guest by name: card + guest management ({rupees(priceNow("GUESTS") * 100)})</b>
          <p className="st-muted">Any number of guests, each with their own card showing their name and only their functions, and you see who opened and replied. {inv.plan ? "Add it from the Publish tab." : "Choose it when you publish."} Tap "See their card" to see what each guest will get.</p></div>
      )}
      {live && guests.length > 0 && (
        <div className="st-card st-send">
          <div className="st-stats">
            <span><b>{guests.filter((x) => x.sentAt).length}</b> sent</span>
            {personal && <span><b>{guests.filter((x) => x.openedAt).length}</b> opened</span>}
            <span><b>{guests.filter((x) => x.rsvps.length).length}</b> replied</span>
          </div>
          {next ? (
            <>
              <p>Next: <b>{next.name}</b>{next.phone ? ` · ${next.phone}` : " (no phone: you'll pick the chat in WhatsApp)"}</p>
              <a className="st-wa" href={waLink(next)} target="_blank" rel="noopener noreferrer" onClick={() => sent(next)}>Send on WhatsApp</a>
              <p className="st-muted">{personal ? "Each guest gets their own card with their name and only the functions they're invited to." : "Each guest gets your card's link."} Tap, send in WhatsApp, come back and tap again for the next one.</p>
            </>
          ) : <p className="st-ok">✓ Everyone has their card.</p>}
        </div>
      )}
      <ul className="st-list">
        {guests.map((x) => (
          <li key={x.id}>
            <div><b>{x.name}</b> {x.partySize > 1 ? `+${x.partySize - 1}` : ""} <small className="st-muted">{groupName(x.groupId)}</small>
              <br /><small>{x.rsvps.map((r) => `${inv.events.find((e) => e.id === r.eventId)?.title || ""}: ${r.answer.toLowerCase()}`).join(" · ") || "No reply yet"}</small></div>
            <div className="st-actions">
              {cardFor(x) && <small className="st-muted">{x.openedAt ? "opened" : x.sentAt ? "sent" : ""}</small>}
              {cardFor(x) && <a className="st-wa" href={waLink(x)} target="_blank" rel="noopener noreferrer" onClick={() => sent(x)}>WhatsApp</a>}
              {cardFor(x) && x.email && <a className="st-link" href={mailLink(x)} onClick={() => sent(x)}>Email</a>}
              {cardFor(x) && <button className="st-link" onClick={() => { navigator.clipboard?.writeText(cardFor(x)); flash("Link copied"); }}>Copy link</button>}
              <button className="st-link" onClick={() => seeAs({ name: x.name, partySize: x.partySize, eventIds: inv.groups.find((g) => g.id === x.groupId)?.eventIds || [] })}>See their card</button>
              <button className="st-icon" onClick={() => run(async () => { await api.deleteGuest(inv.id, x.id); load(); reload(); })} aria-label="Delete">×</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

const SONG_IDEAS = [
  "Soft shehnai and sitar, joyful and warm",
  "Romantic Bollywood-style instrumental with gentle strings and tabla",
  "Festive dhol and nadaswaram, bright and celebratory",
  "Calm flute and santoor, elegant and graceful",
];

/** The card's song: plays while guests open the card and move through it, and under the card video.
 * Anyone can upload their own; the card video + AI song plan also has songs made with AI. */
function MusicTab({ inv, run, busy, reload, goTo }) {
  const music = inv.media.find((m) => m.kind === "MUSIC");
  const fileRef = useRef(null);
  const upload = (file) => file && run(async () => { await api.uploadMusic(inv.id, file); await reload(); });
  return (
    <div>
      <p className="st-muted">A song that starts when guests open the card and keeps playing as they move through it, and plays under your card video. Guests can mute it any time.</p>
      {music ? (
        <div className="st-card">
          <h3>Your card's song</h3>
          <audio key={music.id} controls src={music.url} style={{ width: "100%" }} />
          <button type="button" className="st-link" disabled={busy} onClick={() => run(async () => { await api.removeMusic(inv.id); await reload(); })}>Remove song</button>
        </div>
      ) : <p className="st-muted st-small">No song yet.</p>}
      <div className="st-card">
        <h3>Use your own song</h3>
        <input ref={fileRef} type="file" accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/wav,audio/aac,audio/ogg,.mp3,.m4a,.wav,.aac,.ogg" hidden onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
        <button type="button" disabled={busy} onClick={() => fileRef.current?.click()}>Upload MP3 / M4A (up to 15 MB)</button>
        <p className="st-muted st-small">Use music you have the right to share.</p>
      </div>
      <AiSong inv={inv} reload={reload} goTo={goTo} />
    </div>
  );
}

/** A song made with AI from a few words: part of the card video + AI song plan; otherwise, where to get it. */
function AiSong({ inv, reload, goTo }) {
  const [song, setSong] = useState(null);
  const [prompt, setPrompt] = useState(SONG_IDEAS[0]);
  const { busy, error, run } = useAsync();
  const load = useCallback(() => api.song(inv.id).then(setSong).catch(() => {}), [inv.id]);
  useEffect(() => { load(); }, [load]);
  // While it is being made, look again every few seconds; when it lands, the card's song changes.
  useEffect(() => {
    if (song?.status !== "MAKING") return undefined;
    const t = setInterval(() => api.song(inv.id).then((s) => {
      setSong(s);
      if (s.status === "DONE") { reload(); flash("Your AI song is ready ✓"); }
    }).catch(() => {}), 4000);
    return () => clearInterval(t);
  }, [song?.status, inv.id, reload]);
  if (!song) return null;
  if (!song.included) {
    return (
      <div className="st-card st-upsell">
        <b>Have a song made for you with AI</b>
        <p className="st-muted">Describe it (shehnai, dhol, romantic strings…) and get an instrumental made for your card in about a minute. It comes with card video + AI song ({rupees(priceNow("VIDEO_MUSIC") * 100)}): your card as a video, guest management and up to 5 AI songs.</p>
        <button type="button" className="st-secondary" onClick={() => { studioStep("ai_song_cta"); goTo("publish"); }}>See the plans</button>
      </div>
    );
  }
  const making = song.status === "MAKING";
  return (
    <div className="st-card">
      <h3>Make a song with AI</h3>
      <div className="st-chips">{SONG_IDEAS.map((m) => <button key={m} type="button" className={prompt === m ? "on" : ""} onClick={() => setPrompt(m)}>{m.split(",")[0]}</button>)}</div>
      <textarea rows={2} maxLength={400} value={prompt} onChange={(e) => setPrompt(e.target.value)} aria-label="Describe your song" />
      <button type="button" className="st-primary" aria-busy={making} disabled={busy || making || !prompt.trim() || song.songsLeft < 1}
        onClick={() => run(async () => { setSong(await api.makeSong(inv.id, prompt.trim())); studioStep("ai_song_make"); })}>
        {making ? "Making your song… about a minute" : `Make my song · ${song.songsLeft} left`}
      </button>
      <p className="st-muted st-small">Each new song replaces the one on your card. Instrumental, about a minute long.</p>
      {song.status === "FAILED" && song.error && <p className="st-error" role="alert">{song.error}</p>}
      <Err text={error} />
    </div>
  );
}

/** While the launch price runs (the server says when it rises), what the plan costs from then. */
function RiseNote({ pricing, plan, extra = 0 }) {
  const later = pricing?.regularPlansPaise?.[plan];
  if (!pricing?.priceRisesAt || !later) return null;
  return <small className="st-rise">{rupees(later + extra)} from {RISE_LABEL}</small>;
}

/** What each plan gives, as the plan cards list it. */
const PLAN_POINTS = {
  FREE: [`Your card at your own link`, `Up to ${FREE_GUEST_LIMIT} guests with their WhatsApp numbers; send the card in one tap`, "RSVPs for every function", "Shows our logo and our ads on your card"],
  GUESTS: ["No logo, no notes from us", "Any number of guests, each greeted by name on their own card", "Each guest sees only their functions; who opened and replied"],
  VIDEO: ["Everything in card + guest management", "Your card as a video for WhatsApp status, with your own song", "Preview the video free before you pay"],
  VIDEO_MUSIC: ["Everything in card video", "Songs made for your card with AI (up to 5)"],
};

function PlanCard({ code, name, price, rise, on, onPick }) {
  return (
    <button type="button" className={on ? "on" : ""} onClick={onPick} aria-pressed={on}>
      <b>{name}</b><span className="st-price">{price}{rise}</span>
      <ul className="st-plan-points">{PLAN_POINTS[code].map((p) => <li key={p}>{p}</li>)}</ul>
    </button>
  );
}

function PublishTab({ inv, account, template, run, busy, reload, pricing, onSignedIn, goTo }) {
  const owner = inv.ownerAccountId === account.id;
  const suggestion = `${(inv.brideName || "").split(" ")[0]}-weds-${(inv.groomName || "").split(" ")[0]}`.toLowerCase();
  // The link and plan they picked stay picked while they go to another tab to add something.
  const kept = (k) => { try { return sessionStorage.getItem(`st-${k}-${inv.id}`); } catch { return null; } };
  const keep = (k, v) => { try { sessionStorage.setItem(`st-${k}-${inv.id}`, v); } catch { /* private mode */ } };
  const [handle, setHandleState] = useState(() => inv.handle || kept("link") || suggestion);
  const setHandle = (h) => { setHandleState(h); keep("link", h); };
  const extra = template?.pricePaise || 0;
  // Came from a video page or the video tab: the video plan is chosen. A paid design has no free plan.
  const [plan, setPlanState] = useState(() => {
    try { if (sessionStorage.getItem(WANT_VIDEO_KEY)) return "VIDEO"; } catch { /* private mode */ }
    return kept("plan") || (extra > 0 ? "GUESTS" : "FREE");
  });
  const setPlan = (p) => { setPlanState(p); keep("plan", p); };
  const [check, setCheck] = useState(null);
  const [note, setNote] = useState("");
  useEffect(() => {
    if (inv.status === "PUBLISHED" || !handle) return undefined;
    const t = setTimeout(() => api.checkHandle(inv.id, handle).then((c) => {
      // Our own suggestion is taken: offer the first free one instead of a red "Taken".
      if (!c.available && c.problem === "TAKEN" && handle === suggestion && c.suggestions?.length) { setHandle(c.suggestions[0]); return; }
      setCheck(c);
    }).catch(() => {}), 400);
    return () => clearTimeout(t);
  }, [handle, inv.id, inv.status]);
  const planPrice = (p) => (pricing?.plansPaise?.[p] ?? priceNow(p) * 100) + extra;
  // A card already on a plan moves up for the difference (the server works it out; a free card pays the whole plan).
  const stepUp = (p) => (pricing?.plansPaise?.[p] ?? priceNow(p) * 100) - (inv.plan === "FREE" || !inv.plan ? 0
    : inv.plan === "LINK" ? (pricing?.plansPaise?.GUESTS ?? priceNow("GUESTS") * 100) : (pricing?.plansPaise?.[inv.plan] ?? priceNow(inv.plan) * 100));
  const share = encodeURIComponent(`${(inv.brideName || "").split(" ")[0]} & ${(inv.groomName || "").split(" ")[0]} are getting married! Our invitation: ${inv.url}`);
  const pay = (purpose, chosenPlan, chosenHandle) => run(async () => {
    const result = await payWith(await api.checkout(inv.id, purpose, chosenPlan, chosenHandle));
    if (!result) return;
    try { sessionStorage.removeItem(WANT_VIDEO_KEY); } catch { /* private mode */ }
    studioStep("paid", { purpose, plan: chosenPlan });
    if (result.publishProblem) setNote(`Paid ✓. ${result.publishProblem}`);
    flash("Paid ✓");
    await reload();
    // A move up opens what it just unlocked: the AI song, the card video, or the guest list.
    if (purpose === "UPGRADE") goTo(unlockedTab(chosenPlan));
  }, false);

  if (!owner) {
    const o = inv.members.find((m) => m.role === "OWNER");
    return <div className="st-card"><h3>Ready for the couple</h3><p>Only {o?.name || o?.email || "the couple"} can publish. Tell them the card is ready; they sign in at dalaillama.in/invite-studio with {o?.email || "their email"}.</p></div>;
  }
  // Plans above the card's own: offered on a live card (and a paid card waiting for its link).
  const higher = PLANS.filter((p) => !planIncludes(inv.plan, p.code));
  const upgrades = inv.plan && higher.length > 0 && (
    <div className="st-card st-upsell">
      <b>{inv.plan === "FREE" ? "Take off our logo, and greet every guest by name" : "Move up a plan"}</b>
      <p className="st-muted">Same link; you pay only the difference.</p>
      <div className="st-actions">
        {higher.map((p) => (
          <button key={p.code} className={p.code === "GUESTS" ? "st-primary" : "st-secondary"} disabled={busy}
            onClick={() => pay("UPGRADE", p.code)}>{p.name} · {rupees(stepUp(p.code))}</button>
        ))}
      </div>
    </div>
  );
  if (inv.status === "PUBLISHED") {
    return (
      <div className="st-card st-live">
        {account.guest && <KeepCard account={account} onSignedIn={onSignedIn} title="Last step: save your invitation"
          intro="Choose an email and password, so you can open your card from any phone, change it, send it to guests and see who's coming. Until you do, it lives only in this browser." />}
        <h3>Your invitation is live 🎉</h3>
        <a className="st-url" href={inv.url} target="_blank" rel="noopener noreferrer">{inv.url}</a>
        <div className="st-actions">
          <button className="st-secondary" onClick={() => { navigator.clipboard?.writeText(inv.url); flash("Link copied"); }}>Copy link</button>
          <a className="st-wa" href={`https://wa.me/?text=${share}`} target="_blank" rel="noopener noreferrer">Share on WhatsApp</a>
        </div>
        <p className="st-muted">{planIncludes(inv.plan, "GUESTS")
          ? "Send each guest their own card (their name, only their functions) from the Guests tab."
          : `Add up to ${FREE_GUEST_LIMIT} guests with their WhatsApp numbers in the Guests tab, and send each the card in one tap.`}</p>
        {planIncludes(inv.plan, "VIDEO_MUSIC") && <button className="st-secondary" onClick={() => goTo("music")}>Make your AI song</button>}
        {planIncludes(inv.plan, "VIDEO") && <button className="st-secondary" onClick={() => goTo("cardvideo")}>Make your card video</button>}
        {upgrades}
        <p className="st-muted">Live until {new Date(inv.expiresAt).toLocaleDateString("en-IN", { dateStyle: "long" })}.</p>
        <button className="st-link" disabled={busy} onClick={() => pay("EXTEND")}>Keep it live 6 more months · {rupees(pricing?.pricesPaise?.EXTEND)}</button>
      </div>
    );
  }
  const handleOk = !check || check.available;
  // What publishing needs, said here beside the button rather than after a refused payment.
  const missing = [
    !inv.brideName?.trim() && ["the bride's name", "couple"],
    !inv.groomName?.trim() && ["the groom's name", "couple"],
    !inv.events?.length && ["at least one function (the wedding, haldi, sangeet…)", "events"],
  ].filter(Boolean);
  return (
    <div className="st-card">
      <h3>Choose your link</h3>
      <div className="st-handle"><span>dalaillama.in/w/</span><input value={handle} onChange={(e) => setHandle(e.target.value.toLowerCase())} maxLength={48} /></div>
      {check && (check.available ? <p className="st-ok">✓ {check.handle} is yours if you publish now</p> : (
        <div><p className="st-error">{check.problem === "TAKEN" ? "Taken." : check.problem === "RESERVED" ? "That word is reserved." : "Use letters, numbers and single hyphens (3 to 48)."} Try:</p>
          <div className="st-chips st-links">{check.suggestions.map((x) => <button key={x} type="button" onClick={() => setHandle(x)}>{x}</button>)}</div></div>
      ))}
      {note && <p className="st-ok">{note}</p>}
      {inv.plan ? (
        <>
          <p className="st-ok">Paid ✓ Pick a free link and publish.</p>
          <button className="st-primary" disabled={busy || !handleOk} onClick={() => run(async () => { await api.publish(inv.id, check?.handle || handle, newKey()); studioStep("published"); reload(); }, "Published ✓")}>Publish</button>
        </>
      ) : (
        <>
          <h3>Choose your plan</h3>
          <div className="st-plans st-plans-4">
            {extra === 0 && <PlanCard code="FREE" name="Free e-card" price="₹0" on={plan === "FREE"} onPick={() => setPlan("FREE")} />}
            {PLANS.map((p) => (
              <PlanCard key={p.code} code={p.code} name={p.name} price={rupees(planPrice(p.code))} rise={<RiseNote pricing={pricing} plan={p.code} extra={extra} />}
                on={plan === p.code} onPick={() => setPlan(p.code)} />
            ))}
          </div>
          {planIncludes(plan, "VIDEO") && <p className="st-muted">See your card play as a video before you pay: <button type="button" className="st-link" onClick={() => goTo("cardvideo")}>preview the video →</button></p>}
          {plan === "FREE" && <p className="st-muted st-small">The free e-card shows a small "Free card by Dalaillama" logo and our ads after your card. Any paid plan takes both off.</p>}
          {extra > 0 && <p className="st-muted">Includes {rupees(extra)} for the {template.name} design.</p>}
          {missing.length > 0 && (
            <div className="st-needs">
              <b>Before you publish, add:</b>
              <ul>{missing.map(([what, tab]) => <li key={what}>{what} <button type="button" className="st-link" onClick={() => goTo(tab)}>Add →</button></li>)}</ul>
            </div>
          )}
          {plan === "FREE" ? (
            account.guest || !account.phone?.trim()
              ? <KeepCard account={account} onSignedIn={onSignedIn} title="Sign up to publish free"
                  intro="Your email, a password and your WhatsApp number. Then publish from here, open your card from any phone and see who's coming." />
              : !account.name?.trim() || !account.relation
              ? <AboutYou account={account} onSaved={onSignedIn} />
              : <>
                  <button className="st-primary" disabled={busy || !handleOk || missing.length > 0}
                          onClick={() => run(async () => { await api.publish(inv.id, check?.handle || handle, newKey()); studioStep("published", { plan: "FREE" }); reload(); }, "Published ✓")}>Publish free & get my link</button>
                  <p className="st-muted">The link stays live until 60 days after your last function. Take our logo off later with a paid plan, on the same link.</p>
                </>
          ) : (
            <>
              <button className="st-primary" disabled={busy || !handleOk || missing.length > 0} onClick={() => pay("CARD", plan, check?.handle || handle)}>Pay {rupees(planPrice(plan))} & get my link</button>
              <p className="st-muted">UPI, card or netbanking through Razorpay. The link goes live the moment you pay and stays live until 60 days after your last function.{account.guest ? " After paying, you save it with your email and a password." : ""}</p>
            </>
          )}
        </>
      )}
    </div>
  );
}

function RsvpTab({ inv }) {
  const [rows, setRows] = useState([]);
  useEffect(() => { api.rsvps(inv.id).then(setRows).catch(() => {}); }, [inv.id]);
  if (rows.length === 0) return <p className="st-muted">No replies yet. Each function's Yes, Maybe and No show here as guests answer on your card.</p>;
  return (
    <div className="st-table-scroll">
      <table className="st-table st-rsvp-table">
        <thead><tr><th>Function</th><th>Yes</th><th>Maybe</th><th>No</th><th>Waiting</th><th>Heads</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.eventId}><td>{r.title}</td><td>{r.yes}</td><td>{r.maybe}</td><td>{r.no}</td><td>{r.pending}</td><td><b>{r.headcountYes}</b></td></tr>)}</tbody>
      </table>
    </div>
  );
}

// ---- editor -----------------------------------------------------------------------------------

/** What is still sample in their card, in red: each item opens the step that fills it in. */
function MissingList({ missing, goTo }) {
  if (!missing.length) return null;
  return (
    <div className="st-missing" data-clarity-unmask="true">
      <b>Add {missing.length} {missing.length === 1 ? "detail" : "details"} to finish your card</b>
      <p className="st-muted st-small">The parts marked "Sample" in red are our example couple's. Replace them with yours:</p>
      <div className="st-missing-row">
        {missing.map((p) => (
          <button key={p.key} type="button" className="st-missing-item" onClick={() => { studioStep("sample_fix", { part: p.key }); goTo(p.tab); }}>{p.label} →</button>
        ))}
      </div>
    </div>
  );
}

/** The bar at the bottom (a shopping app's cart bar): what's left, in one tap, and the next step. */
function StepBar({ inv, missing, next, tab, goTo }) {
  const draft = inv.status !== "PUBLISHED";
  const left = missing.find((p) => p.tab !== tab) || missing[0];
  const info = !draft ? null : missing.length
    ? <button type="button" className="st-stepbar-info" onClick={() => { studioStep("bar_fix", { part: left.key }); goTo(left.tab); }}>
        <b>{missing.length} left to add</b><small>{left.label} →</small></button>
    : <button type="button" className="st-stepbar-info st-ready" onClick={() => goTo("publish")} disabled={tab === "publish"}>
        <b>Your card is ready ✓</b><small>{inv.plan ? "Paid · pick your link" : "Free to publish"}</small></button>;
  if (!info && !next) return null;
  return (
    <div className={`st-stepbar${info ? "" : " st-stepbar-bare"}`} data-clarity-unmask="true">
      {info || <button type="button" className="st-link st-stepbar-help" onClick={() => goTo("team")}>Need help?</button>}
      {next && <button className="st-primary st-next" onClick={() => goTo(next[0])}>Next: {next[1]} →</button>}
    </div>
  );
}

function Editor({ id, fresh = false, account, templates, pricing, back, onSignedIn }) {
  const [inv, setInv] = useState(null);
  const [tab, setTab] = useState(fresh ? "couple" : "design");
  // A card just started opens on the finished-looking card (their design, the sample's details),
  // so the result is in view after one tap; the red "Sample" marks show what to replace.
  const [showPreview, setShowPreview] = useState(fresh);
  const [asGuest, setAsGuest] = useState(null);
  const [cardEdit, setCardEdit] = useState(null);
  const [coupleRev, setCoupleRev] = useState(0);
  const photoPick = useRef(null);
  const [loadFailed, setLoadFailed] = useState(false);
  useEffect(() => { studioStep("tab", { tab }); }, [tab]);
  const step = MAIN_STEPS.indexOf(tab);
  const next = step >= 0 && step < MAIN_STEPS.length - 1 ? TABS.find(([k]) => k === MAIN_STEPS[step + 1]) : null;
  const goTo = (k) => {
    setTab(k);
    setShowPreview(false);
    // Phones: keep the chosen tab in view in the swipeable row, and start the step from its top.
    requestAnimationFrame(() => {
      document.querySelector(`.st-tabs [data-tab="${k}"]`)?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
      document.querySelector(".st-tabs")?.scrollIntoView({ block: "nearest" });
    });
  };
  const { busy, error, run: runQuiet } = useAsync();
  // Every change in the editor says "Saved ✓" once it has landed; payments pass false (they say their own thing).
  const run = useCallback((fn, saved = "Saved ✓") => runQuiet(async () => {
    const result = await fn();
    if (saved) flash(saved);
    return result;
  }), [runQuiet]);
  const reload = useCallback(() => api.get(id).then(setInv), [id]);
  // account.id too: a guest who signs in now owns the card under their own account.
  const load = useCallback(() => { setLoadFailed(false); api.get(id).then(setInv).catch(() => setLoadFailed(true)); }, [id]);
  useEffect(() => { load(); }, [load, account.id]);
  const savedTabs = useRef(new Set());
  const save = (patch) => run(async () => {
    setInv(await api.update(id, patch));
    // The first save on each tab: which parts of the card they actually filled in.
    if (!savedTabs.current.has(tab)) { savedTabs.current.add(tab); studioStep("saved", { tab }); }
  });
  const template = templates.find((t) => t.code === inv?.templateCode);

  const preview = useMemo(() => inv && ({
    ...inv,
    template,
    cover: inv.media.find((m) => m.id === inv.coverMediaId) || null,
    photos: inv.media.filter((m) => m.kind !== "VIDEO" && m.kind !== "MUSIC"),
    music: inv.media.find((m) => m.kind === "MUSIC") || null,
    // "See their card": the guest's name and only the functions their group is invited to.
    events: asGuest?.eventIds?.length ? inv.events.filter((e) => asGuest.eventIds.includes(e.id)) : inv.events,
    guest: asGuest ? { name: asGuest.name, partySize: asGuest.partySize, rsvps: [] } : null,
  }), [inv, template, asGuest]);
  // A guest's own card ("See their card") and a live card show only what is really there.
  const draft = inv && inv.status !== "PUBLISHED" && !asGuest;
  const shown = useMemo(() => (preview && draft ? withSamples(preview) : preview), [preview, draft]);
  const missing = preview && draft ? missingParts(preview) : [];
  const toFill = preview && draft ? tabsToFill(preview) : new Set();

  if (!inv && loadFailed) {
    return (
      <div className="st-card" role="alert">
        <p>We couldn't open this invitation. Check your connection and try again.</p>
        <div className="st-actions"><button className="st-primary" onClick={load}>Try again</button><button className="st-link" onClick={back}>← All invitations</button></div>
      </div>
    );
  }
  if (!inv) return <div className="inv-spinner" aria-label="Loading" />;
  const seeAs = (guest) => { setAsGuest(guest); setShowPreview(true); };
  // A tap on the card changes it right there: names, family lines, story and hashtag open a small
  // editor over the card, the photo opens the photo picker; functions open their step (a longer form).
  const editFromCard = (e) => {
    const part = asGuest ? null : cardPartOf(e.target);
    if (!part) return;
    e.preventDefault();
    studioStep("card_tap", { part });
    if (EDITABLE[part]) {
      const wrap = e.currentTarget.parentElement.getBoundingClientRect();
      setCardEdit({ part, top: Math.round(Math.min(Math.max(8, e.clientY - wrap.top - 24), Math.max(8, wrap.height - 340))) });
      return;
    }
    if (part === "photos") { photoPick.current?.click(); return; }
    const { tab: to, field } = CARD_PARTS[part];
    goTo(to);
    setTimeout(() => focusField(field), 80);
  };
  const saveOnCard = (patch) => {
    studioStep("card_edit_saved", { part: cardEdit?.part });
    setCardEdit(null);
    // The Couple step starts again from the saved card, so it never sends back what it had before.
    save(patch).then(() => setCoupleRev((r) => r + 1));
  };
  const photoRoom = MAX_PHOTOS - inv.media.filter((m) => m.kind === "COUPLE" || m.kind === "MEMORY").length;
  const photosFromCard = async (files) => {
    if (!files.length) return;
    if (photoRoom <= 0) { flash(`All ${MAX_PHOTOS} photos are in. Delete one in Photos to add another.`); return; }
    flash(files.length > 1 ? "Adding your photos…" : "Adding your photo…");
    try {
      for (const file of files.slice(0, photoRoom)) await api.upload(id, "COUPLE", file, null, false);
      await reload();
      studioStep("card_photo_added", { count: files.length });
      flash(files.length > 1 ? "Photos added to your card ✓" : "Photo added to your card ✓");
    } catch (err) {
      studioStep("card_photo_failed");
      flash(`That photo didn't upload: ${err.message}. Try a JPG or PNG under 10 MB.`);
    }
  };
  const props = { inv, account, run, busy, reload, save, pricing, seeAs, onSignedIn };
  // A draft: publishing is free (signed up, with our stamp on the card), so say so from the first step.
  const unpublished = !inv.plan && inv.status !== "PUBLISHED";
  return (
    <div className={`st-editor${tab === "cardvideo" ? " st-wide" : ""}`} data-clarity-mask="true">
      <div className="st-pane">
        <div className="st-toolbar" data-clarity-unmask="true">
          <button className="st-link" onClick={back}>← All invitations</button>
          <span className={`st-tag st-${inv.status.toLowerCase()}`}>{inv.status.toLowerCase()}</span>
          <button className="st-secondary st-preview-toggle" onClick={() => { if (!showPreview) studioStep("preview", { tab }); setShowPreview(!showPreview); }}>{showPreview ? "Back to editing" : "Preview"}</button>
        </div>
        {unpublished && inv.ownerAccountId === account.id && (
          <div className="st-paybar" data-clarity-unmask="true">
            <span>Draft · <b>free to make and publish</b> at your own link</span>
            {tab !== "publish" && <button className="st-primary" onClick={() => goTo("publish")}>Publish free</button>}
          </div>
        )}
        <nav className="st-tabs" data-clarity-unmask="true">{TABS.map(([k, l]) => <button key={k} data-tab={k} className={tab === k ? "on" : ""} onClick={() => goTo(k)}>{l}{toFill.has(k) && <i className="st-dot" aria-label="needs your details" />}</button>)}</nav>
        <Err text={error} />
        {inv.status === "PUBLISHED" && tab !== "publish" && tab !== "guests" && tab !== "rsvps" && <p className="st-muted">This invitation is live. Changes show on your link straight away.</p>}
        <div className="st-tab-body">
          {tab === "publish" && <MissingList missing={missing} goTo={goTo} />}
          {tab === "design" && <DesignTab {...props} templates={templates} onPicked={() => goTo("couple")} />}
          {tab === "couple" && <CoupleTab key={`${inv.id}-${coupleRev}`} {...props} />}
          {tab === "events" && <EventsTab {...props} />}
          {tab === "photos" && <PhotosTab {...props} />}
          {tab === "guests" && <GuestsTab {...props} />}
          {tab === "music" && <MusicTab {...props} goTo={goTo} />}
          {tab === "publish" && <PublishTab {...props} template={template} goTo={goTo} />}
          {tab === "cardvideo" && <CardVideoTab {...props} goTo={goTo} />}
          {tab === "rsvps" && <RsvpTab inv={inv} />}
          {tab === "team" && <TeamTab {...props} />}
        </div>
        <StepBar inv={inv} missing={missing} next={next} tab={tab} goTo={goTo} />
      </div>
      <div className={`st-preview${showPreview ? " show" : ""}`}>
        {tab !== "publish" && !cardEdit && <MissingList missing={missing} goTo={goTo} />}
        {asGuest && <p className="st-as-guest">Seeing {asGuest.name}'s card <button className="st-link" onClick={() => setAsGuest(null)}>Back to everyone</button></p>}
        {!asGuest && <p className="st-tap-hint" data-clarity-unmask="true">✏️ Tap anything on the card to change it · tap the photo to add yours</p>}
        <input ref={photoPick} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => { photosFromCard([...e.target.files]); e.target.value = ""; }} />
        <div className="st-phone-wrap">
          <div className={`st-phone${asGuest ? "" : " st-tap-edit"}`} onClickCapture={editFromCard}><InviteView key={asGuest?.name || ""} invite={shown} preview /></div>
          {cardEdit && <CardEditor key={cardEdit.part} part={cardEdit.part} inv={inv} top={cardEdit.top} onSave={saveOnCard} onClose={() => setCardEdit(null)} />}
        </div>
      </div>
    </div>
  );
}

// ---- home -------------------------------------------------------------------------------------

/** A creator sends this link to a client: they browse every design, pick one and sign in; the card is
 * theirs (they pay and publish) and the creator helps build it, like a review link. */
function ShareDesigns({ accountId }) {
  const link = designLinkFor(accountId);
  const [copied, setCopied] = useState(false);
  const copy = () => navigator.clipboard?.writeText(link).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }).catch(() => {});
  const wa = `https://wa.me/?text=${encodeURIComponent(`Pick the design you like for your wedding invitation: ${link}`)}`;
  return (
    <div className="st-card st-share">
      <h3>Share designs with your client</h3>
      <p className="st-muted st-small">They pick a design and sign in; the card is theirs and shows up here for you to build. They pay and publish.</p>
      <div className="st-share-row">
        <input readOnly value={link} onFocus={(e) => e.target.select()} aria-label="Design link" />
        <button type="button" className="st-primary" onClick={copy}>{copied ? "Copied ✓" : "Copy link"}</button>
        <a className="st-secondary" href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a>
      </div>
    </div>
  );
}

/** Delete a draft from the list: tap Delete, then confirm in place (no pop-up). */
function DeleteDraft({ id, onDeleted }) {
  const [asking, setAsking] = useState(false);
  const { busy, run } = useAsync();
  const stop = (e) => e.stopPropagation();
  return (
    <span className="st-del" onClick={stop}>
      {asking ? (
        <>
          <button type="button" className="st-del-yes" disabled={busy} onClick={() => run(async () => { await api.remove(id); onDeleted(); })}>Yes, delete</button>
          <button type="button" className="st-del-no" onClick={() => setAsking(false)}>Keep</button>
        </>
      ) : (
        <button type="button" className="st-del-ask" onClick={() => setAsking(true)} aria-label="Delete draft">Delete</button>
      )}
    </span>
  );
}

function NewInvitation({ templates, onCreated, cancel }) {
  const { busy, error, run } = useAsync();
  const create = (t, palette) => run(async () => {
    const inv = await api.create(t.code, palette || Object.keys(t.spec?.palettes || {})[0], ["hi", "en"]);
    studioStep("card_started", { template: t.code, signed_in: true });
    sharedBy.clear();
    onCreated(inv.id);
  });
  return (
    <div>
      <div className="st-toolbar"><button className="st-link" onClick={cancel}>← Back</button></div>
      <Err text={error} />
      {busy ? <div className="inv-spinner" aria-label="Opening your card" /> : (
        <DesignGallery templates={templates} onPick={(code) => create(templates.find((t) => t.code === code))} title="Pick a design"
          intro="Tap a design to start: you'll fill in your names and functions next. You can switch designs and colours any time, even after publishing." />
      )}
    </div>
  );
}

export default function InviteStudio({ inSite = false }) {
  const [account, setAccount] = useState(null);
  const [checking, setChecking] = useState(!!session.get());
  const [templates, setTemplates] = useState([]);
  const [list, setList] = useState([]);
  const [view, setView] = useState({ name: "home" });
  const [pricing, setPricing] = useState(null);
  const [keepOpen, setKeepOpen] = useState(false);

  useEffect(() => {
    watchLeaving();
    sharedBy.remember();
    if (!inSite) document.title = "Invitation studio | Dalaillama";
    api.templates("INVITATION").then(setTemplates).catch(() => {});
    api.pricing().then(setPricing).catch(() => {});
    if (session.get()) api.me().then(setAccount).catch(() => session.clear()).finally(() => setChecking(false));
  }, []);
  const refreshList = useCallback(() => api.list().then(setList).catch(() => {}), []);
  useEffect(() => { if (account) refreshList(); }, [account, refreshList]);

  // A design picked before signing in becomes their first invitation straight after.
  useEffect(() => {
    const pending = account && JSON.parse(localStorage.getItem(PENDING_KEY) || "null");
    if (!pending) return;
    localStorage.removeItem(PENDING_KEY);
    api.create(pending.code, pending.palette, ["hi", "en"])
      .then(async (inv) => {
        // From the first screen: the names and date they typed go straight onto the card.
        const names = quickFill(pending);
        if (Object.keys(names).length) await api.update(inv.id, names).catch(() => {});
        if (pending.date) await api.addEvent(inv.id, { type: "WEDDING", title: "Wedding", startsAt: startsAtOf(pending.date) }).catch(() => {});
        sharedBy.clear(); refreshList(); setView({ name: "edit", id: inv.id, fresh: true });
      })
      .catch(() => {});
  }, [account, refreshList]);

  if (checking) return <div className="inv-message"><div className="inv-spinner" /></div>;
  if (!account) return <div className={inSite ? "st-in-site" : ""}><PublicStudio templates={templates} inSite={inSite} onGuest={setAccount} /></div>;

  return (
    <div className={`st-app${inSite ? " st-in-site" : ""}`}>
      <header className="st-header">
        <a href="/invite-studio" className="st-brand">Dalaillama <span>Invitations</span></a>
        <div className="st-actions">
          {/* A guest's cards live only in this browser until they sign in: no Sign out to lose them. */}
          {account.guest
            ? <button className="st-link" onClick={() => setKeepOpen(true)}>Sign in</button>
            : <button className="st-link" onClick={() => { api.logout().catch(() => {}); session.clear(); setAccount(null); }}>Sign out</button>}
        </div>
      </header>
      <main className="st-main">
        {/* Asked on the home screen only: in the editor it would push the form down on phones. */}
        {view.name === "home" && !account.phone && !account.guest && <PhoneAsk account={account} onSaved={setAccount} />}
        {view.name === "home" && account.creatorUserId && <CreatorRequests onTaken={(id) => { refreshList(); setView({ name: "edit", id }); }} />}
        {view.name === "home" && (
          <div>
            <div className="st-toolbar"><h2>{account.guest ? "Your invitations" : `Namaste ${account.name?.split(" ")[0] || ""} 🙏`}</h2><button className="st-primary" onClick={() => setView({ name: "new" })}>+ New invitation</button></div>
            {!list.length && <p className="st-muted">No invitations yet. Start with a design. It's free to build, preview and publish.</p>}
            {account.creatorUserId && <ShareDesigns accountId={account.id} />}
            <ul className="st-inv-list">
              {list.map((i) => {
                const t = templates.find((x) => x.code === i.templateCode);
                const c = paletteOf(t?.spec);
                return (
                  <li key={i.id} onClick={() => setView({ name: "edit", id: i.id })} style={{ background: c.deep, color: c.paper }}>
                    <Ornament motif={t?.spec?.motif} colour={c.accent} size={48} />
                    <div><b>{cardName(i)}</b><br /><small>{[t?.name, i.status.toLowerCase(), i.status === "DRAFT" && i.updatedAt && `edited ${new Date(i.updatedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`, i.handle && `/w/${i.handle}`, i.ownerAccountId !== account.id && "you're their creator"].filter(Boolean).join(" · ")}</small></div>
                    {i.status === "DRAFT" && i.ownerAccountId === account.id && <DeleteDraft id={i.id} onDeleted={refreshList} />}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        {view.name === "new" && <NewInvitation templates={templates} cancel={() => setView({ name: "home" })} onCreated={(id) => { refreshList(); setView({ name: "edit", id, fresh: true }); }} />}
        {view.name === "edit" && <Editor key={view.id} id={view.id} fresh={view.fresh} account={account} templates={templates} pricing={pricing} back={() => { refreshList(); setView({ name: "home" }); }} onSignedIn={setAccount} />}
      </main>
      {!account.creatorUserId && <HelpAsk design={templates.find((t) => t.code === list.find((i) => i.id === view.id)?.templateCode)?.name || ""}
        quiet={view.name === "edit" && list.find((i) => i.id === view.id)?.status === "PUBLISHED"} />}
      <Flash />
      {keepOpen && account.guest && (
        <div className="st-modal" role="dialog" aria-label="Sign in" onClick={(e) => { if (e.target === e.currentTarget) setKeepOpen(false); }}>
          <KeepCard account={account} onSignedIn={(a) => { setAccount(a); setKeepOpen(false); }} title="Save your invitations"
            intro="Choose an email and password, so you can open the cards you made here from any phone." />
        </div>
      )}
    </div>
  );
}

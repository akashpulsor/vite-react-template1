import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import InviteView, { SECTIONS, lookOf, mapsFor } from "./InviteView.jsx";
import { Ornament, fontsHref, paletteOf } from "./themes.jsx";
import { demoInvite } from "./demo.js";
import { api, designLinkFor, newKey, rupees, session, sharedBy } from "./inviteApi.js";
import { RISE_LABEL, priceNow, WANT_VIDEO_KEY } from "./price.js";
import { payWith } from "./razorpay.js";
import { studioStep, watchLeaving } from "./funnel.js";
import { missingParts, tabsToFill, withSamples } from "./sampleFill.js";
import HelpAsk from "./HelpAsk.jsx";
import CardVideoTab from "./CardVideoTab.jsx";
import { inviteSignInUrl } from "./links.js";
import "./invites.css";

// dalaillama.in/invite-studio: the couple builds, shares and tracks their invitation themselves.

const LANGUAGES = [["en", "English"], ["hi", "हिन्दी"], ["gu", "ગુજરાતી"], ["mr", "मराठी"], ["pa", "ਪੰਜਾਬੀ"], ["bn", "বাংলা"], ["ta", "தமிழ்"], ["te", "తెలుగు"], ["ml", "മലയാളം"], ["kn", "ಕನ್ನಡ"], ["ur", "اردو"]];
const EVENT_TYPES = [["HALDI", "Haldi"], ["MEHNDI", "Mehndi"], ["SANGEET", "Sangeet"], ["WEDDING", "Wedding"], ["RECEPTION", "Reception"], ["OTHER", "Other"]];
// In the order of the job: make it, publish it, invite, follow up; then the optional extras.
const TABS = [["design", "Design"], ["couple", "Couple & family"], ["events", "Events"], ["photos", "Photos"], ["publish", "Publish"], ["cardvideo", "Card as video"], ["guests", "Guests"], ["rsvps", "RSVPs"], ["compose", "Compose look"], ["music", "Music"], ["portraits", "AI portraits"], ["video", "Video"], ["team", "Need help?"]];
/** The steps that lead on to the next one with a "Next" button (the extras don't). */
const MAIN_STEPS = ["design", "couple", "events", "photos", "publish", "guests", "rsvps"];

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
function KeepCard({ account, onSignedIn, title, intro, start = "register" }) {
  const [mode, setMode] = useState(start);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState(account?.phone || "");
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
      try { done(await api.register(email.trim(), password, phone, account?.name || undefined)); } catch (err) {
        if (err.code !== "EMAIL_IN_USE") throw err;
        go("login", "This email already has an account. Sign in to add this card to it.");
      }
    });
  };
  const login = (e) => { e.preventDefault(); run(async () => done(await api.login(email.trim(), password))); };
  const send = () => run(async () => { await api.requestCode(email.trim(), phone, account?.name || undefined); setSent(true); setWait(30); });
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
  const phoneField = <label>WhatsApp number<input inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)} required maxLength={16} /></label>;
  return (
    <div className="st-card st-keep">
      <h3>{mode === "register" ? title : mode === "login" ? "Sign in" : "Sign in with a mailed code"}</h3>
      {mode === "register" && <p className="st-muted">{intro}</p>}
      {note && <p className="st-ok">{note}</p>}
      {mode === "register" && (
        <form onSubmit={register} data-clarity-mask="true">
          {emailField}{phoneField}{passwordField("new-password")}
          <small className="st-muted">At least 8 characters.</small>
          <button className="st-primary" disabled={busy}>Save my invitation</button>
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
function PhoneAsk({ account, onSaved }) {
  const [phone, setPhone] = useState("");
  const [skipped, setSkipped] = useState(() => !!localStorage.getItem("inv_phone_skip"));
  const { busy, error, run } = useAsync();
  if (skipped) return null;
  const save = (e) => { e.preventDefault(); run(async () => onSaved(await api.updateMe(account.name, phone))); };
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
          <li>Your photos, plus AI portraits in 20 styles</li>
          <li>Personal links: each guest sees only their functions and RSVPs</li>
        </ul>
        <p className="st-muted">{t.pricePaise ? `No sign-up to start: make it and preview it free. This design is ${rupees(priceNow("LINK") * 100 + t.pricePaise)} to publish.` : `No sign-up to start. Make it, preview it and publish it at your own link free; sign up with your email and WhatsApp number when you publish. Without our mark it's ${rupees(priceNow("LINK") * 100)}, or ${rupees(priceNow("GUESTS") * 100)} with a personal card for every guest.`} AI portraits and your card as a video are optional extras.</p>
        <button className="st-primary st-demo-use" disabled={busy} onClick={() => onUse(t, palette)}>Create my invitation</button>
        <p className="st-muted st-small st-demo-price">{t.pricePaise ? `Free to make · ${rupees(priceNow("LINK") * 100 + t.pricePaise)} to publish` : "Free to make and publish"}</p>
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
        <button className="st-primary" disabled={busy} onClick={() => onUse(t, palette)}>Create with {t.name} · free to make</button>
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
  return (
    <div className="st-app">
      {/* Inside the site, its header carries Sign in; a second bar would only repeat it. */}
      {!inSite && <header className="st-header">
        <a href="/invite-studio" className="st-brand">Dalaillama <span>Invitations</span></a>
        <button className="st-wallet" onClick={() => setChosen({ name: "", spec: {} })}>Sign in</button>
      </header>}
      <main className="st-main">
        <DesignGallery templates={templates} onPick={setDemo}
          title="Wedding invitations at your own link"
          intro="Tap any design to see it working with a sample couple. Pick one and make it yours: no sign-up to start, and free to make, preview and publish at dalaillama.in/w/your-names."
          extra={<><p className="st-muted st-small st-returning">Made your invitation here before? <button type="button" className="st-link" onClick={() => setChosen({ name: "", spec: {} })}>Sign in</button></p></>} />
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

// ---- wallet -----------------------------------------------------------------------------------

function WalletPanel({ wallet, onClose, onChanged }) {
  const [amount, setAmount] = useState(599);
  const [done, setDone] = useState("");
  const { busy, error, run } = useAsync();
  const pay = () => run(async () => {
    const result = await payWith(await api.walletCheckout(Math.round(amount * 100)));
    if (result) { setDone(`${rupees(result.payment.amountPaise)} added to your wallet.`); onChanged(); }
  });
  return (
    <div className="st-modal" role="dialog" aria-label="Wallet" onClick={onClose}>
      <div className="st-modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="st-close" onClick={onClose} aria-label="Close">×</button>
        <h2>Wallet: {rupees(wallet.balancePaise)}</h2>
        <p className="st-muted">The wallet is only for AI: stylised portraits of the two of you from your own photos, and AI videos. Your card is paid separately when you publish.</p>
        <div className="st-prices">
          {wallet.pricesPaise?.PORTRAIT_PACK != null && <span>4 AI portraits <b>{rupees(wallet.pricesPaise.PORTRAIT_PACK)}</b></span>}
          {wallet.pricesPaise?.VIDEO != null && <span>AI video <b>{rupees(wallet.pricesPaise.VIDEO)}</b></span>}
        </div>
        <div className="st-chips">{[149, 299, 599, 999].map((v) => <button key={v} type="button" className={amount === v ? "on" : ""} onClick={() => setAmount(v)}>₹{v}</button>)}</div>
        <label>Or any amount (₹)<input type="number" min="149" max="10000" value={amount} onChange={(e) => setAmount(Number(e.target.value))} /></label>
        <button className="st-primary" disabled={busy || amount < 149} onClick={pay}>Add ₹{amount} · UPI, card or netbanking</button>
        {done && <p className="st-ok">{done}</p>}
        <Err text={error} />
        <h3>History</h3>
        <ul className="st-history">
          {wallet.entries.map((e) => (
            <li key={e.id}><span>{e.type.toLowerCase()} {e.action ? `· ${e.action.replace(/_/g, " ").toLowerCase()}` : ""} {e.status !== "POSTED" ? `(${e.status.toLowerCase()})` : ""}</span><b className={e.amountPaise < 0 ? "neg" : ""}>{rupees(e.amountPaise)}</b></li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ---- editor tabs ------------------------------------------------------------------------------

function DesignTab({ inv, templates, save, onPicked }) {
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
      {!owner && <p className="st-muted">You're helping {ownerOf?.name || ownerOf?.email || "the couple"}. They publish and pay; AI portraits and videos you order come from their wallet.</p>}
    </div>
  );
}

function FamilyRows({ label, rows, onChange }) {
  const set = (i, key, value) => onChange(rows.map((r, j) => (j === i ? { ...r, [key]: value } : r)));
  return (
    <fieldset className="st-family">
      <legend>{label}</legend>
      {rows.map((r, i) => (
        <div key={i} className="st-row">
          <input placeholder="Daughter of / Grandson of" value={r.relation} onChange={(e) => set(i, "relation", e.target.value)} />
          <input placeholder="Smt. Anita & Shri Rajesh Sharma" value={r.name} onChange={(e) => set(i, "name", e.target.value)} />
          <button type="button" className="st-icon" onClick={() => onChange(rows.filter((_, j) => j !== i))} aria-label="Remove">×</button>
        </div>
      ))}
      <button type="button" className="st-link" onClick={() => onChange([...rows, { relation: "", name: "" }])}>+ Add a family line</button>
    </fieldset>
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
        <label>Bride's name<input value={f.brideName} onChange={set("brideName")} maxLength={80} /></label>
        <label>Groom's name<input value={f.groomName} onChange={set("groomName")} maxLength={80} /></label>
      </div>
      <FamilyRows label="Bride's family" rows={f.brideFamily} onChange={(v) => setF({ ...f, brideFamily: v })} />
      <FamilyRows label="Groom's family" rows={f.groomFamily} onChange={(v) => setF({ ...f, groomFamily: v })} />
      <label>Your story <small className="st-muted">(optional)</small><textarea rows={4} value={f.story} onChange={set("story")} maxLength={2000} /></label>
      <div className="st-row">
        <label>Hashtag<input value={f.hashtag} onChange={set("hashtag")} maxLength={60} placeholder="#PriyaKiRahul" /></label>
        <label>City<input value={f.weddingCity} onChange={set("weddingCity")} maxLength={60} /></label>
      </div>
      <button className="st-primary" disabled={busy}>Save</button>
    </form>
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
      <form onSubmit={add} className="st-card">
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
  const [consent, setConsent] = useState(false);
  const photos = inv.media.filter((m) => m.kind !== "VIDEO" && m.kind !== "MUSIC");
  const uploaded = inv.media.filter((m) => m.kind === "COUPLE" || m.kind === "MEMORY").length;
  const room = Math.max(0, MAX_PHOTOS - uploaded);
  const upload = (files) => run(async () => {
    for (const file of files.slice(0, room)) await api.upload(inv.id, kind, file, null, consent);
    reload();
  });
  return (
    <div>
      <div className="st-card">
        <div className="st-chips">
          {[["COUPLE", "Couple photos"], ["MEMORY", "Memories"]].map(([v, l]) => <button key={v} type="button" className={kind === v ? "on" : ""} onClick={() => setKind(v)}>{l}</button>)}
        </div>
        {kind === "COUPLE" && (
          <label className="st-check"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> These are our faces, and we agree to use them for AI portraits.</label>
        )}
        <p className="st-muted st-small">Your journey together: up to {MAX_PHOTOS} of your own photos. {uploaded} of {MAX_PHOTOS} added.</p>
        <p className="st-muted st-small">Tap "Make hero picture" on the photo that should sit at the centre of your card (otherwise the first photo is used).</p>
        <label className="st-drop">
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

function GuestsTab({ inv, reload, run, busy, seeAs }) {
  const [guests, setGuests] = useState([]);
  const [group, setGroup] = useState({ name: "", eventIds: [] });
  const [g, setG] = useState({ name: "", phone: "", groupId: "", partySize: 1 });
  const [csv, setCsv] = useState("");
  const load = useCallback(() => api.guests(inv.id).then(setGuests).catch(() => {}), [inv.id]);
  useEffect(() => { load(); }, [load]);
  const groupName = (id) => inv.groups.find((x) => x.id === id)?.name || "—";
  const toggle = (id) => setGroup({ ...group, eventIds: group.eventIds.includes(id) ? group.eventIds.filter((x) => x !== id) : [...group.eventIds, id] });
  const shareText = (guest) => encodeURIComponent(`Namaste ${guest.name}! ${inv.brideName?.split(" ")[0]} & ${inv.groomName?.split(" ")[0]} invite you to their wedding: ${guest.personalUrl}`);
  const waLink = (guest) => {
    const digits = (guest.phone || "").replace(/\D/g, "");
    const to = digits.length === 10 ? "91" + digits : digits; // Indian numbers saved without the country code
    return `https://wa.me/${to}?text=${shareText(guest)}`;
  };
  // Opens their own mail app with the guest's personal link written in (nothing is sent from our servers).
  const mailLink = (guest) => `mailto:${encodeURIComponent(guest.email)}?subject=${encodeURIComponent(`Invitation: ${inv.brideName || ""} & ${inv.groomName || ""}`)}&body=${shareText(guest)}`;
  const sent = (guest) => { if (!guest.sentAt) api.markSent(inv.id, guest.id).then(load).catch(() => {}); };
  const next = guests.find((x) => x.personalUrl && !x.sentAt);
  const download = () => run(async () => {
    const text = await api.exportCsv(inv.id);
    const url = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: "guests.csv" }).click();
    URL.revokeObjectURL(url);
  });
  return (
    <div>
      <div className="st-card">
        <h3>Groups <small className="st-muted">(tag the functions each group is invited to; no tags = all)</small></h3>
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
      </div>
      <div className="st-card">
        <h3>Add a guest</h3>
        <form className="st-row" onSubmit={(e) => { e.preventDefault(); run(async () => { await api.addGuests(inv.id, [{ ...g, groupId: g.groupId || null, partySize: Number(g.partySize) || 1 }]); setG({ ...g, name: "", phone: "" }); load(); reload(); }); }}>
          <input placeholder="Name" value={g.name} onChange={(e) => setG({ ...g, name: e.target.value })} required maxLength={120} />
          <input placeholder="Phone" value={g.phone} onChange={(e) => setG({ ...g, phone: e.target.value })} maxLength={20} />
          <select value={g.groupId} onChange={(e) => setG({ ...g, groupId: e.target.value })}><option value="">No group</option>{inv.groups.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
          <input type="number" min="1" max="20" value={g.partySize} onChange={(e) => setG({ ...g, partySize: e.target.value })} title="People in the party" />
          <button className="st-secondary" disabled={busy}>Add</button>
        </form>
        <details>
          <summary>Paste many from a spreadsheet</summary>
          <textarea rows={5} placeholder={"name,phone,group,party size\nNeha,9833333333,College friends,1"} value={csv} onChange={(e) => setCsv(e.target.value)} />
          <button className="st-secondary" disabled={busy || !csv.trim()} onClick={() => run(async () => { await api.importCsv(inv.id, csv); setCsv(""); load(); reload(); })}>Import</button>
        </details>
      </div>
      <div className="st-toolbar"><b>{guests.length} guests</b><button className="st-link" onClick={download}>Download CSV</button></div>
      {inv.status !== "PUBLISHED" && guests.length > 0 && <p className="st-muted">Each guest gets a personal link once you publish.</p>}
      {inv.plan !== "GUESTS" && (
        <div className="st-card st-upsell"><b>Personal cards come with the guest tool ({rupees(priceNow("GUESTS") * 100)} plan)</b>
          <p className="st-muted">Each guest gets their own card with their name and only their functions, sent from here on WhatsApp, and you see who opened and replied. {inv.plan === "LINK" || inv.plan === "FREE" ? "Add it from the Publish tab." : "Choose it when you publish."} You can build the list now, and tap "See their card" to see what each guest will get.</p></div>
      )}
      {inv.status === "PUBLISHED" && inv.plan === "GUESTS" && guests.length > 0 && (
        <div className="st-card st-send">
          <div className="st-stats">
            <span><b>{guests.filter((x) => x.sentAt).length}</b> sent</span>
            <span><b>{guests.filter((x) => x.openedAt).length}</b> opened</span>
            <span><b>{guests.filter((x) => x.rsvps.length).length}</b> replied</span>
          </div>
          {next ? (
            <>
              <p>Next: <b>{next.name}</b>{next.phone ? ` · ${next.phone}` : " (no phone: you'll pick the chat in WhatsApp)"}</p>
              <a className="st-wa" href={waLink(next)} target="_blank" rel="noopener noreferrer" onClick={() => sent(next)}>Send on WhatsApp</a>
              <p className="st-muted">Each guest gets their own card with their name and only the functions they're invited to. Tap, send in WhatsApp, come back and tap again for the next one.</p>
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
              {x.personalUrl && <small className="st-muted">{x.openedAt ? "opened" : x.sentAt ? "sent" : ""}</small>}
              {x.personalUrl && <a className="st-wa" href={waLink(x)} target="_blank" rel="noopener noreferrer" onClick={() => sent(x)}>WhatsApp</a>}
              {x.personalUrl && x.email && <a className="st-link" href={mailLink(x)} onClick={() => sent(x)}>Email</a>}
              {x.personalUrl && <button className="st-link" onClick={() => navigator.clipboard?.writeText(x.personalUrl)}>Copy link</button>}
              <button className="st-link" onClick={() => seeAs({ name: x.name, partySize: x.partySize, eventIds: inv.groups.find((g) => g.id === x.groupId)?.eventIds || [] })}>See their card</button>
              <button className="st-icon" onClick={() => run(async () => { await api.deleteGuest(inv.id, x.id); load(); reload(); })} aria-label="Delete">×</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PortraitsTab({ inv, wallet, run, busy, reload, openWallet }) {
  const [styles, setStyles] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [style, setStyle] = useState("");
  const [picked, setPicked] = useState([]);
  const [consent, setConsent] = useState(false);
  const load = useCallback(() => api.portraits(inv.id).then(setJobs).catch(() => {}), [inv.id]);
  useEffect(() => { api.templates("PORTRAIT").then(setStyles); load(); }, [load]);
  useEffect(() => {
    if (!jobs.some((j) => j.status === "QUEUED" || j.status === "RUNNING")) return undefined;
    const t = setTimeout(() => { load(); reload(); }, 5000);
    return () => clearTimeout(t);
  }, [jobs, load, reload]);
  const faces = inv.media.filter((m) => m.kind === "COUPLE");
  const price = (wallet?.pricesPaise?.PORTRAIT_PACK || 0) + (styles.find((s) => s.code === style)?.pricePaise || 0);
  const pick = (id) => setPicked(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id].slice(-2));
  return (
    <div>
      <p className="st-muted">Pick a style and one or two clear photos of your faces. You get 4 portraits in that style, made from your own features, ready to add to the invitation.</p>
      <div className="st-tpl-grid st-tpl-small">
        {styles.map((s) => (
          <button key={s.code} type="button" className={`st-style${style === s.code ? " on" : ""}`} onClick={() => setStyle(s.code)}>
            <strong>{s.name}</strong><small>{s.mood}</small>
          </button>
        ))}
      </div>
      <h3>Your photos</h3>
      {!faces.length && <p className="st-muted">Upload a couple photo in the Photos tab first.</p>}
      <div className="st-photos st-photos-pick">
        {faces.map((m) => <figure key={m.id} className={picked.includes(m.id) ? "cover" : ""} onClick={() => pick(m.id)}><img src={m.url} alt="" /></figure>)}
      </div>
      <label className="st-check"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> These faces are ours, or we have the consent of everyone in them.</label>
      <button className="st-primary" disabled={busy || !style || !picked.length || !consent} onClick={() => run(async () => { await api.orderPortraits(inv.id, style, picked, newKey()); load(); })}>
        Make 4 portraits · {rupees(price)} from wallet
      </button>
      {wallet && wallet.balancePaise < price && <p className="st-muted">Your wallet has {rupees(wallet.balancePaise)}. <button className="st-link" onClick={openWallet}>Add money</button> (UPI, card or netbanking), then make your portraits.</p>}
      <ul className="st-jobs">
        {jobs.map((j) => (
          <li key={j.id}>
            <div><b>{styles.find((s) => s.code === j.styleCode)?.name || j.styleCode}</b> <span className={`st-tag st-${j.status.toLowerCase()}`}>{j.status.toLowerCase()}</span>{j.error && <small className="st-muted"> {j.error} (refunded)</small>}</div>
            <div className="st-photos">{j.outputs.map((o) => <figure key={o.id}><img src={o.url} alt="" /></figure>)}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The card's song: plays while guests open the card and move through it. Couples upload their
 * own here; in the creator app a creator can also have one made with AI. */
function MusicTab({ inv, run, busy, reload }) {
  const music = inv.media.find((m) => m.kind === "MUSIC");
  const fileRef = useRef(null);

  const upload = (file) => file && run(async () => { await api.uploadMusic(inv.id, file); await reload(); });

  return (
    <div>
      <p className="st-muted">A song that starts when guests open the card and keeps playing as they move through it. They can mute it any time.</p>
      {music ? (
        <div className="st-card">
          <h3>Your card's song</h3>
          <audio controls src={music.url} style={{ width: "100%" }} />
          <button type="button" className="st-link" disabled={busy} onClick={() => run(async () => { await api.removeMusic(inv.id); await reload(); })}>Remove song</button>
        </div>
      ) : <p className="st-muted st-small">No song yet.</p>}
      <div className="st-card">
        <h3>Use your own song</h3>
        <input ref={fileRef} type="file" accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/wav,audio/aac,audio/ogg,.mp3,.m4a,.wav,.aac,.ogg" hidden onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
        <button type="button" disabled={busy} onClick={() => fileRef.current?.click()}>Upload MP3 / M4A (up to 15 MB)</button>
        <p className="st-muted st-small">Use music you have the right to share.</p>
      </div>
    </div>
  );
}

function VideoTab({ inv, wallet, run, busy }) {
  const [templates, setTemplates] = useState([]);
  const [jobs, setJobs] = useState([]);
  const load = useCallback(() => api.videos(inv.id).then(setJobs).catch(() => {}), [inv.id]);
  useEffect(() => { api.templates("VIDEO").then(setTemplates); load(); }, [load]);
  const base = wallet?.pricesPaise?.VIDEO || 0;
  return (
    <div>
      <p className="st-muted">A short video invitation made from your photos and details, to send on WhatsApp and post as a Reel. Ready within 24 hours.</p>
      <div className="st-tpl-grid st-tpl-small">
        {templates.map((t) => (
          <div key={t.code} className="st-style">
            <strong>{t.name}</strong><small>{t.description}</small>
            <button className="st-secondary" disabled={busy} onClick={() => run(async () => { await api.orderVideo(inv.id, t.code, newKey()); load(); })}>Order · {rupees(base + t.pricePaise)} from wallet</button>
          </div>
        ))}
      </div>
      <ul className="st-jobs">
        {jobs.map((j) => (
          <li key={j.id}>
            <b>{templates.find((t) => t.code === j.templateCode)?.name || j.templateCode}</b> <span className={`st-tag st-${j.status.toLowerCase()}`}>{j.status.toLowerCase()}</span>
            {(j.status === "QUEUED" || j.status === "RUNNING") && <small className="st-muted"> Our team is making it · ready by {new Date(new Date(j.createdAt).getTime() + 24 * 3600 * 1000).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</small>}
            {j.error && <small className="st-muted"> {j.error} (refunded)</small>}
            {j.output && <>
              <video src={j.output.url} controls playsInline className="st-video" />
              <a className="st-secondary" href={j.output.url} download>Download for WhatsApp</a>
            </>}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** At the publish step: the same card, as a video to send on WhatsApp. */
function GetVideo({ pricing, goTo }) {
  return (
    <div className="st-card st-getvideo">
      <h3>Get your card as a video</h3>
      <p className="st-muted">Your card opening from its envelope and moving through your photos, functions and RSVP, with your words and your song. Edit it free; {rupees(pricing?.cardVideoPaise || 199900)} to make and download it.</p>
      <button type="button" className="st-secondary" onClick={() => { studioStep("card_video_cta"); goTo("cardvideo"); }}>Get video</button>
    </div>
  );
}

/** While the launch price runs (the server says when it rises), what the plan costs from then. */
function RiseNote({ pricing, plan, extra = 0 }) {
  const later = pricing?.regularPlansPaise?.[plan];
  if (!pricing?.priceRisesAt || !later) return null;
  return <small className="st-rise">{rupees(later + extra)} from {RISE_LABEL}</small>;
}

function PublishTab({ inv, account, template, run, busy, reload, pricing, onSignedIn, goTo }) {
  const owner = inv.ownerAccountId === account.id;
  const suggestion = `${(inv.brideName || "").split(" ")[0]}-weds-${(inv.groomName || "").split(" ")[0]}`.toLowerCase();
  const [handle, setHandle] = useState(inv.handle || suggestion);
  const extra = template?.pricePaise || 0;
  const [plan, setPlan] = useState(extra > 0 ? "LINK" : "FREE");
  // The invitation video, made by our team within 24 hours, bought with the card (ads for video land here wanting it).
  const [videos, setVideos] = useState([]);
  const [videoCode, setVideoCode] = useState(null);
  useEffect(() => {
    if (inv.plan || inv.status === "PUBLISHED") return;
    api.templates("VIDEO").then((list) => {
      setVideos(list);
      if (sessionStorage.getItem(WANT_VIDEO_KEY) && list[0]) setVideoCode(list[0].code);
    }).catch(() => {});
  }, [inv.plan, inv.status]);
  const [check, setCheck] = useState(null);
  const [note, setNote] = useState("");
  useEffect(() => {
    if (inv.status === "PUBLISHED" || !handle) return undefined;
    const t = setTimeout(() => api.checkHandle(inv.id, handle).then(setCheck).catch(() => {}), 400);
    return () => clearTimeout(t);
  }, [handle, inv.id, inv.status]);
  const chosenVideo = videos.find((v) => v.code === videoCode);
  const videoPrice = chosenVideo ? (pricing?.videoWithCardPaise || 0) + (chosenVideo.pricePaise || 0) : 0;
  const planPrice = (p) => (pricing?.plansPaise?.[p] || 0) + extra;
  const share = encodeURIComponent(`${(inv.brideName || "").split(" ")[0]} & ${(inv.groomName || "").split(" ")[0]} are getting married! Our invitation: ${inv.url}`);
  const pay = (purpose, chosenPlan, chosenHandle) => run(async () => {
    const result = await payWith(await api.checkout(inv.id, purpose, chosenPlan, chosenHandle, purpose === "CARD" ? videoCode : null));
    if (result?.publishProblem) setNote(`Paid ✓. ${result.publishProblem}`);
    reload();
  });

  if (!owner) {
    const o = inv.members.find((m) => m.role === "OWNER");
    return <div className="st-card"><h3>Ready for the couple</h3><p>Only {o?.name || o?.email || "the couple"} can publish. Tell them the card is ready; they sign in at dalaillama.in/invite-studio with {o?.email || "their email"}.</p></div>;
  }
  if (inv.status === "PUBLISHED") {
    return (
      <div className="st-card st-live">
        {account.guest && <KeepCard account={account} onSignedIn={onSignedIn} title="Last step: save your invitation"
          intro="Choose an email and password, so you can open your card from any phone, change it, send it to guests and see who's coming. Until you do, it lives only in this browser." />}
        <h3>Your invitation is live 🎉</h3>
        <a className="st-url" href={inv.url} target="_blank" rel="noopener noreferrer">{inv.url}</a>
        <div className="st-actions">
          <button className="st-secondary" onClick={() => navigator.clipboard?.writeText(inv.url)}>Copy link</button>
          <a className="st-wa" href={`https://wa.me/?text=${share}`} target="_blank" rel="noopener noreferrer">Share on WhatsApp</a>
        </div>
        {inv.plan === "FREE" && (
          <div className="st-card st-upsell"><b>Remove our mark and note from your card</b>
            <p className="st-muted">Your card is live on the free plan, with a small "Free card by Dalaillama" mark and one note from us after your card. A paid plan takes both off, on the same link.</p>
            <div className="st-actions">
              <button className="st-primary" disabled={busy} onClick={() => pay("CARD", "LINK", inv.handle)}>Card only · {rupees(planPrice("LINK"))}</button>
              <button className="st-secondary" disabled={busy} onClick={() => pay("CARD", "GUESTS", inv.handle)}>With the guest tool · {rupees(planPrice("GUESTS"))}</button>
            </div></div>
        )}
        {inv.plan === "GUESTS"
          ? <p className="st-muted">Send each guest their own card (their name, only their functions) from the Guests tab.</p>
          : inv.plan === "LINK" && <div className="st-card st-upsell"><b>Send a personal card to every guest</b><p className="st-muted">Guest list, each guest's name on their card, only the functions they're invited to, WhatsApp sending and who opened / replied.</p>
              <button className="st-primary" disabled={busy} onClick={() => pay("UPGRADE")}>Add the guest tool · {rupees((pricing?.plansPaise?.GUESTS || 0) - (pricing?.plansPaise?.LINK || 0))}</button></div>}
        <p className="st-muted">Live until {new Date(inv.expiresAt).toLocaleDateString("en-IN", { dateStyle: "long" })}.</p>
        <button className="st-link" disabled={busy} onClick={() => pay("EXTEND")}>Keep it live 6 more months · {rupees(pricing?.pricesPaise?.EXTEND)}</button>
      </div>
    );
  }
  const handleOk = !check || check.available;
  // What publishing needs, said here beside the Pay button rather than after a refused payment.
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
          <div className="st-chips">{check.suggestions.map((x) => <button key={x} type="button" onClick={() => setHandle(x)}>{x}</button>)}</div></div>
      ))}
      {note && <p className="st-ok">{note}</p>}
      {inv.plan ? (
        <>
          <p className="st-ok">Paid ✓ Pick a free link and publish.</p>
          <button className="st-primary" disabled={busy || !handleOk} onClick={() => run(async () => { await api.publish(inv.id, check?.handle || handle, newKey()); studioStep("published"); reload(); })}>Publish</button>
        </>
      ) : (
        <>
          <h3>Choose your plan</h3>
          <div className="st-plans">
            {extra === 0 && (
              <button type="button" className={plan === "FREE" ? "on" : ""} onClick={() => setPlan("FREE")}>
                <b>Free card + link</b><span className="st-price">₹0</span>
                <small>Your card goes live at your own link, free. It carries a small "Free card by Dalaillama" mark and one note from us after your card. Sign up with your email and WhatsApp number to publish.</small>
              </button>
            )}
            <button type="button" className={plan === "LINK" ? "on" : ""} onClick={() => setPlan("LINK")}>
              <b>Your card + link, no marks</b><span className="st-price">{rupees(planPrice("LINK"))}<RiseNote pricing={pricing} plan="LINK" extra={extra} /></span>
              <small>Your card goes live at your own link. You share it on WhatsApp yourself. Guests RSVP and open maps.</small>
            </button>
            <button type="button" className={plan === "GUESTS" ? "on" : ""} onClick={() => setPlan("GUESTS")}>
              <b>Card + guest tool</b><span className="st-price">{rupees(planPrice("GUESTS"))}<RiseNote pricing={pricing} plan="GUESTS" extra={extra} /></span>
              <small>Everything above, plus your guest list: each guest gets their own card with their name and only their functions, sent from here on WhatsApp, and you see who opened and replied.</small>
            </button>
          </div>
          {videos.length > 0 && plan !== "FREE" && (
            <>
              <h3>Add an invitation video?</h3>
              <div className="st-plans">
                <button type="button" className={!videoCode ? "on" : ""} onClick={() => setVideoCode(null)}>
                  <b>Card only</b><span className="st-price">+₹0</span>
                  <small>Your card at your link, as you see it in the preview.</small>
                </button>
                <button type="button" className={videoCode ? "on" : ""} onClick={() => setVideoCode(videoCode || videos[0].code)}>
                  <b>Card with video</b><span className="st-price">+{rupees(pricing?.videoWithCardPaise || 0)}</span>
                  <small>Our team makes a short invitation video from your photos, names and dates within 24 hours. It plays at the top of your card, and you can send it on WhatsApp on its own.</small>
                </button>
              </div>
              {videoCode && (
                <div className="st-chips st-video-designs">
                  {videos.map((v) => <button key={v.code} type="button" className={v.code === videoCode ? "on" : ""} onClick={() => setVideoCode(v.code)}>{v.name}</button>)}
                </div>
              )}
              {videoCode && !inv.media?.some?.((m) => m.kind === "COUPLE" || m.kind === "MEMORY") && <p className="st-muted">Add a few photos of the two of you in the Photos tab, so we can make your video.</p>}
            </>
          )}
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
              : <>
                  <button className="st-primary" disabled={busy || !handleOk || missing.length > 0}
                          onClick={() => run(async () => { await api.publish(inv.id, check?.handle || handle, newKey()); studioStep("published", { plan: "FREE" }); reload(); })}>Publish free & get my link</button>
                  <p className="st-muted">The link stays live until 60 days after your last function. You can remove our mark later with a paid plan, on the same link.</p>
                </>
          ) : (
            <>
              <button className="st-primary" disabled={busy || !handleOk || missing.length > 0} onClick={() => pay("CARD", plan, check?.handle || handle)}>Pay {rupees(planPrice(plan) + videoPrice)} & get my link</button>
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
  return (
    <table className="st-table">
      <thead><tr><th>Function</th><th>Yes</th><th>Maybe</th><th>No</th><th>Waiting</th><th>Heads</th></tr></thead>
      <tbody>{rows.map((r) => <tr key={r.eventId}><td>{r.title}</td><td>{r.yes}</td><td>{r.maybe}</td><td>{r.no}</td><td>{r.pending}</td><td><b>{r.headcountYes}</b></td></tr>)}</tbody>
    </table>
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

function Editor({ id, fresh = false, account, templates, pricing, wallet, refreshWallet, openWallet, back, onSignedIn }) {
  const [inv, setInv] = useState(null);
  const [tab, setTab] = useState(fresh ? "couple" : "design");
  // A card just started opens on the finished-looking card (their design, the sample's details),
  // so the result is in view after one tap; the red "Sample" marks show what to replace.
  const [showPreview, setShowPreview] = useState(fresh);
  const [asGuest, setAsGuest] = useState(null);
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
  const { busy, error, run } = useAsync();
  const reload = useCallback(() => api.get(id).then(setInv), [id]);
  // account.id too: a guest who signs in now owns the card under their own account.
  useEffect(() => {
    api.get(id).then(setInv);
  }, [id, account.id]);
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

  if (!inv) return <div className="inv-spinner" aria-label="Loading" />;
  const seeAs = (guest) => { setAsGuest(guest); setShowPreview(true); };
  const props = { inv, account, run, busy, reload, save, wallet, pricing, openWallet, seeAs, onSignedIn };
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
          {tab === "compose" && <ComposeTab {...props} templates={templates} />}
          {tab === "couple" && <CoupleTab key={inv.id} {...props} />}
          {tab === "events" && <EventsTab {...props} />}
          {tab === "photos" && <PhotosTab {...props} />}
          {tab === "guests" && <GuestsTab {...props} />}
          {tab === "portraits" && <PortraitsTab {...props} reload={() => { reload(); refreshWallet(); }} />}
          {tab === "video" && <VideoTab {...props} />}
          {tab === "music" && <MusicTab {...props} />}
          {tab === "publish" && <PublishTab {...props} template={template} goTo={goTo} />}
          {tab === "publish" && inv.ownerAccountId === account.id && <GetVideo pricing={pricing} goTo={goTo} />}
          {tab === "cardvideo" && <CardVideoTab {...props} goTo={goTo} />}
          {tab === "rsvps" && <RsvpTab inv={inv} />}
          {tab === "team" && <TeamTab {...props} />}
        </div>
        {next && <button className="st-secondary st-next" onClick={() => goTo(next[0])}>Next: {next[1]} →</button>}
      </div>
      <div className={`st-preview${showPreview ? " show" : ""}`}>
        <MissingList missing={missing} goTo={goTo} />
        {asGuest && <p className="st-as-guest">Seeing {asGuest.name}'s card <button className="st-link" onClick={() => setAsGuest(null)}>Back to everyone</button></p>}
        <div className="st-phone-wrap">
          <div className="st-phone"><InviteView key={asGuest?.name || ""} invite={shown} preview /></div>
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
  const [wallet, setWallet] = useState(null);
  const [walletOpen, setWalletOpen] = useState(false);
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
  const refreshWallet = useCallback(() => api.wallet().then(setWallet).catch(() => {}), []);
  const refreshList = useCallback(() => api.list().then(setList).catch(() => {}), []);
  useEffect(() => { if (account) { refreshWallet(); refreshList(); } }, [account, refreshWallet, refreshList]);

  // A design picked before signing in becomes their first invitation straight after.
  useEffect(() => {
    const pending = account && JSON.parse(localStorage.getItem(PENDING_KEY) || "null");
    if (!pending) return;
    localStorage.removeItem(PENDING_KEY);
    api.create(pending.code, pending.palette, ["hi", "en"])
      .then((inv) => { sharedBy.clear(); refreshList(); setView({ name: "edit", id: inv.id, fresh: true }); })
      .catch(() => {});
  }, [account, refreshList]);

  if (checking) return <div className="inv-message"><div className="inv-spinner" /></div>;
  if (!account) return <div className={inSite ? "st-in-site" : ""}><PublicStudio templates={templates} inSite={inSite} onGuest={setAccount} /></div>;

  // The card needs no wallet: it shows once there is money in it (AI portraits top up from their tab).
  // A creator never pays: the couple's card and AI are charged to the couple.
  const showWallet = wallet && !account.creatorUserId && wallet.balancePaise > 0;
  return (
    <div className={`st-app${inSite ? " st-in-site" : ""}`}>
      <header className="st-header">
        <a href="/invite-studio" className="st-brand">Dalaillama <span>Invitations</span></a>
        <div className="st-actions">
          {showWallet && <button className="st-wallet" onClick={() => setWalletOpen(true)}>Wallet {rupees(wallet.balancePaise)} · Add money</button>}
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
                    <div><b>{i.brideName || "Bride"} & {i.groomName || "Groom"}</b><br /><small>{[t?.name, i.status.toLowerCase(), i.handle && `/w/${i.handle}`, i.ownerAccountId !== account.id && "you're their creator"].filter(Boolean).join(" · ")}</small></div>
                    {i.status === "DRAFT" && i.ownerAccountId === account.id && <DeleteDraft id={i.id} onDeleted={refreshList} />}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        {view.name === "new" && <NewInvitation templates={templates} cancel={() => setView({ name: "home" })} onCreated={(id) => { refreshList(); setView({ name: "edit", id, fresh: true }); }} />}
        {view.name === "edit" && <Editor key={view.id} id={view.id} fresh={view.fresh} account={account} templates={templates} pricing={pricing} wallet={wallet} refreshWallet={refreshWallet} openWallet={() => setWalletOpen(true)} back={() => { refreshList(); setView({ name: "home" }); }} onSignedIn={setAccount} />}
      </main>
      {!account.creatorUserId && <HelpAsk design={templates.find((t) => t.code === list.find((i) => i.id === view.id)?.templateCode)?.name || ""} />}
      {walletOpen && wallet && <WalletPanel wallet={wallet} onClose={() => setWalletOpen(false)} onChanged={refreshWallet} />}
      {keepOpen && account.guest && (
        <div className="st-modal" role="dialog" aria-label="Sign in" onClick={(e) => { if (e.target === e.currentTarget) setKeepOpen(false); }}>
          <KeepCard account={account} onSignedIn={(a) => { setAccount(a); setKeepOpen(false); }} title="Save your invitations"
            intro="Choose an email and password, so you can open the cards you made here from any phone." />
        </div>
      )}
    </div>
  );
}

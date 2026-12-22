// The card playing itself, for its video: the envelope opens, then the page scrolls slowly from the
// top to the RSVP and holds. The studio's video editor plays this in a phone for its preview, and
// post-production records the very same page (dalaillama.in/w/_render?t=<token>), so the captions
// timed in the editor land on the same moments in the MP4.

export const OPEN_AT_MS = 1200;        // the seal is tapped
export const OPENING_MS = 2300;        // the envelope's own animation (InviteView's Envelope)
export const SCROLL_FROM_MS = OPEN_AT_MS + OPENING_MS + 1200;
export const END_HOLD_MS = 1500;
const PX_PER_MS = 0.17;                // about a phone screen every 5 seconds
const MIN_SCROLL_MS = 14000;
const MAX_SCROLL_MS = 40000;

/** How long the scroll takes for a card this tall in a window this tall. */
export function scrollMs(pageHeight, viewHeight) {
  const distance = Math.max(0, pageHeight - viewHeight);
  return Math.round(Math.min(MAX_SCROLL_MS, Math.max(MIN_SCROLL_MS, distance / PX_PER_MS)));
}

/** The whole video's length, in ms. */
export function totalMs(pageHeight, viewHeight) {
  return SCROLL_FROM_MS + scrollMs(pageHeight, viewHeight) + END_HOLD_MS;
}

/** Where the page is scrolled at time t (ms since the start): still, then eased all the way down. */
export function scrollAt(t, pageHeight, viewHeight) {
  const distance = Math.max(0, pageHeight - viewHeight);
  const p = Math.min(1, Math.max(0, (t - SCROLL_FROM_MS) / scrollMs(pageHeight, viewHeight)));
  const eased = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
  return Math.round(distance * eased);
}

/** Plays the card in this window. Tells the recorder (window.__cardVideo) and a parent page
 * (postMessage) when it starts and when it is done. Returns a stop function. */
export function runAutoplay(win = window) {
  const doc = win.document;
  const state = { startEpochMs: Date.now(), totalMs: 0, done: false };
  win.__cardVideo = state;
  const timers = [];
  let raf = 0;
  const tell = (type) => { try { win.parent?.postMessage({ type, totalMs: state.totalMs }, "*"); } catch { /* no parent */ } };
  const height = () => doc.documentElement.scrollHeight;
  state.totalMs = totalMs(height(), win.innerHeight);
  tell("card-video-start");
  timers.push(setTimeout(() => doc.querySelector(".inv-envelope")?.click(), OPEN_AT_MS));
  timers.push(setTimeout(() => {
    // Measured again once the card is out of its envelope: that is the page we scroll through.
    const pageHeight = height();
    const view = win.innerHeight;
    state.totalMs = totalMs(pageHeight, view);
    const t0 = performance.now() - SCROLL_FROM_MS;
    const step = () => {
      const t = performance.now() - t0;
      // "instant": the site scrolls smoothly by default, which would restart an animation every frame.
      win.scrollTo({ top: scrollAt(t, pageHeight, view), behavior: "instant" });
      if (t < SCROLL_FROM_MS + scrollMs(pageHeight, view)) raf = win.requestAnimationFrame(step);
      else timers.push(setTimeout(() => { state.done = true; tell("card-video-done"); }, END_HOLD_MS));
    };
    raf = win.requestAnimationFrame(step);
  }, SCROLL_FROM_MS));
  return () => { timers.forEach(clearTimeout); win.cancelAnimationFrame(raf); };
}

/** A caption as the editor and the server both hold it: shown from `at` for `for` seconds. */
export const MAX_CAPTIONS = 6;
export const MAX_CAPTION_CHARS = 70;

export function cleanCaptions(list) {
  return (list || [])
    .map((c) => ({ text: String(c.text || "").trim().slice(0, MAX_CAPTION_CHARS), at: Math.max(0, Math.min(60, Number(c.at) || 0)), for: Math.max(1, Math.min(10, Number(c.for) || 3)) }))
    .filter((c) => c.text)
    .slice(0, MAX_CAPTIONS);
}

/** The captions on screen at second s. */
export function captionsAt(captions, s) {
  return (captions || []).filter((c) => s >= c.at && s < c.at + c.for);
}

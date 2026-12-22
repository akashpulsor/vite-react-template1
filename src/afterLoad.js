// Heavy extras (the sample card's frame, an autoplaying film) wait until the page itself has
// loaded and shown, so on a phone they never compete with the first screen for the network.
import { useEffect, useState } from "react";

/** Calls `done` once the page has loaded, `delayMs` later (straight after, if it loaded already). */
export function afterPageLoad(win, done, delayMs = 1200) {
  if (!win) return () => {};
  let timer;
  const start = () => { timer = win.setTimeout(done, delayMs); };
  if (win.document.readyState === "complete") start();
  else win.addEventListener("load", start, { once: true });
  return () => { win.clearTimeout(timer); win.removeEventListener("load", start); };
}

/** True once the page has loaded and settled. */
export function useAfterLoad(delayMs = 1200) {
  const [ready, setReady] = useState(false);
  useEffect(() => afterPageLoad(typeof window === "undefined" ? null : window, () => setReady(true), delayMs), [delayMs]);
  return ready;
}

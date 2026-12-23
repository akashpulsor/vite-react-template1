import { useEffect, useState } from "react";

// A short "Saved ✓" pop-up at the bottom of the studio after anything is saved. One <Flash /> is
// mounted by the studio; flash(text) from anywhere shows it for a couple of seconds.

let show = null;
export const FLASH_MS = 2200;

/** Show a short message; a newer one replaces the one on screen. */
export const flash = (text) => show?.(text);

export function Flash() {
  const [message, setMessage] = useState(null);
  useEffect(() => {
    let timer = 0;
    show = (text) => {
      setMessage({ text, key: Date.now() });
      clearTimeout(timer);
      timer = setTimeout(() => setMessage(null), FLASH_MS);
    };
    return () => { show = null; clearTimeout(timer); };
  }, []);
  return message ? <div key={message.key} className="st-flash" role="status" aria-live="polite">{message.text}</div> : null;
}

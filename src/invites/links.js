// Couples sign in through the creator app's wedding door (one Keycloak login); used by the site
// header and the studio's sign-in card.
export const INVITE_SIGN_IN_URL = "https://creator.dalaillama.in/wedding-cards?from=wedding";

/** Sign-in that carries the design they picked (and the creator whose link they came from), so the
 * creator app opens it as their first card. The creator app is another site: it can't read ours. */
export function inviteSignInUrl({ code, palette, via } = {}) {
  const url = new URL(INVITE_SIGN_IN_URL);
  if (code) url.searchParams.set("design", code);
  if (code && palette) url.searchParams.set("palette", palette);
  if (via) url.searchParams.set("via", via);
  return url.toString();
}

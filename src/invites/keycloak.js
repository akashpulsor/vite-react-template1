// Couples sign in and sign up with Keycloak, in the creators' realm (dalai-llama) through the
// public client "invites-ui": authorization code + PKCE, no secret. The access token is used once,
// to open a studio session (X-Invite-Session); only the id token is kept, to end the Keycloak
// session again on sign out.
const KEYCLOAK = (import.meta.env?.VITE_KEYCLOAK_URL || "https://auth.dalaillama.in").replace(/\/$/, "");
const REALM = "dalai-llama";
const CLIENT = "invites-ui";
const PENDING_KEY = "inv_kc_login";
const ID_TOKEN_KEY = "inv_kc_id";
const oidc = (path) => `${KEYCLOAK}/realms/${REALM}/protocol/openid-connect/${path}`;
const redirectUri = () => `${window.location.origin}/invite-studio`;

const base64Url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const randomString = () => base64Url(crypto.getRandomValues(new Uint8Array(32)));

/** Off to Keycloak's sign-in page (or its sign-up page); it comes back to /invite-studio. */
export async function startLogin({ register = false } = {}) {
  const verifier = randomString();
  const state = randomString();
  const challenge = base64Url(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
  sessionStorage.setItem(PENDING_KEY, JSON.stringify({ verifier, state }));
  const params = new URLSearchParams({
    client_id: CLIENT, response_type: "code", scope: "openid email profile", redirect_uri: redirectUri(),
    state, code_challenge: challenge, code_challenge_method: "S256",
  });
  window.location.assign(`${oidc(register ? "registrations" : "auth")}?${params}`);
}

/** True when this page load is Keycloak coming back with a code (or an error). */
export function isReturning() {
  const p = new URLSearchParams(window.location.search);
  return (p.has("code") || p.has("error")) && p.has("state");
}

/** Trades the code for tokens and cleans the URL. Returns the access token. */
export async function finishLogin() {
  const p = new URLSearchParams(window.location.search);
  const pending = JSON.parse(sessionStorage.getItem(PENDING_KEY) || "null");
  sessionStorage.removeItem(PENDING_KEY);
  history.replaceState(null, "", window.location.pathname);
  if (p.get("error")) throw new Error(p.get("error_description") || "Sign-in was cancelled.");
  if (!pending || p.get("state") !== pending.state) throw new Error("This sign-in expired. Please try again.");
  const res = await fetch(oidc("token"), {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: CLIENT, grant_type: "authorization_code", code: p.get("code"), redirect_uri: redirectUri(), code_verifier: pending.verifier,
    }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error_description || "Sign-in failed. Please try again.");
  if (body.id_token) localStorage.setItem(ID_TOKEN_KEY, body.id_token);
  return body.access_token;
}

/** Ends the Keycloak session too (when they signed in with it), then back to the studio. */
export function endKeycloakSession() {
  const idToken = localStorage.getItem(ID_TOKEN_KEY);
  if (!idToken) return false;
  localStorage.removeItem(ID_TOKEN_KEY);
  const params = new URLSearchParams({ client_id: CLIENT, post_logout_redirect_uri: redirectUri(), id_token_hint: idToken });
  window.location.assign(`${oidc("logout")}?${params}`);
  return true;
}

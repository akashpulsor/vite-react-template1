// Client for the invitation studio API (pre-production-service, /v1/public/invites/**).
// A couple's studio session (from an earlier sign-in here) is the credential. Creators and couples
// signed in to the creator app use the studio there, natively, with their own sign-in.
export const API_BASE = (import.meta.env?.VITE_INVITES_API || "https://api.dalaillama.in") + "/v1/public/invites";
const SESSION_KEY = "inv_session";

export const session = {
  get: () => localStorage.getItem(SESSION_KEY) || "",
  set: (t) => localStorage.setItem(SESSION_KEY, t),
  clear: () => localStorage.removeItem(SESSION_KEY),
};

export class ApiError extends Error {
  constructor(status, code, message) { super(message); this.status = status; this.code = code; }
}

async function call(path, { method = "GET", body, form, auth = true, carrySession = false } = {}) {
  const headers = {};
  // carrySession: send the session without letting a 401 (a wrong code) sign the guest out.
  if ((auth || carrySession) && session.get()) headers["X-Invite-Session"] = session.get();
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const res = await fetch(API_BASE + path, { method, headers, body: form || (body !== undefined ? JSON.stringify(body) : undefined) });
  if (res.status === 204) return null;
  const type = res.headers.get("content-type") || "";
  const data = type.includes("json") ? await res.json() : await res.text();
  if (!res.ok) {
    if (res.status === 401 && auth) session.clear();
    throw new ApiError(res.status, data?.code || "ERROR", data?.message || "Something went wrong. Please try again.");
  }
  return data;
}

const inv = (id, rest = "") => `/studio/invitations/${id}${rest}`;
export const newKey = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random());

/** The creator whose shared design link this couple opened (?via=<their account>): kept on this
 * device until the couple's first card is made, so that creator becomes its helper. */
const VIA_KEY = "inv_via";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const sharedBy = {
  get: () => localStorage.getItem(VIA_KEY) || undefined,
  remember: (search = window.location.search) => {
    const via = new URLSearchParams(search).get("via");
    if (via && UUID_RE.test(via)) localStorage.setItem(VIA_KEY, via);
  },
  clear: () => localStorage.removeItem(VIA_KEY),
};
export const designLinkFor = (accountId) => `https://dalaillama.in/invite-studio?via=${accountId}`;

export const api = {
  requestCode: (email, phone, name, relation) => call("/auth/code", { method: "POST", body: { email, phone, name, relation }, auth: false }),
  // A guest's session rides along, so the cards they made (and paid for) move to this account.
  verify: (email, code) => call("/auth/verify", { method: "POST", body: { email, code }, auth: false, carrySession: true }),
  /** Try the studio before signing in: a guest session; sign in after paying to keep the cards. */
  guest: () => call("/auth/guest", { method: "POST", auth: false }),
  /** After paying: save the guest's cards to a new account, no mailed code to wait for. */
  register: (email, password, phone, name, relation) => call("/auth/register", { method: "POST", body: { email, password, phone, name, relation }, auth: false, carrySession: true }),
  login: (email, password) => call("/auth/login", { method: "POST", body: { email, password }, auth: false, carrySession: true }),
  me: () => call("/auth/me"),
  updateMe: (name, phone, relation) => call("/auth/me", { method: "PUT", body: { name, phone, relation: relation || null } }),
  logout: () => call("/auth/logout", { method: "POST" }),

  templates: (kind = "INVITATION") => call(`/templates?kind=${kind}`, { auth: false }),
  /** A card for its video recording, by the editor's short-lived token (drafts too). */
  renderInvite: (token) => call(`/render/${encodeURIComponent(token)}`, { auth: false }),
  publicInvite: (handle, g) => call(`/w/${encodeURIComponent(handle)}${g ? `?g=${encodeURIComponent(g)}` : ""}`, { auth: false }),
  rsvp: (handle, body) => call(`/w/${encodeURIComponent(handle)}/rsvp`, { method: "POST", body, auth: false }),

  list: () => call("/studio/invitations"),
  create: (templateCode, palette, languages) => call("/studio/invitations", { method: "POST", body: { templateCode, palette, languages, via: sharedBy.get() } }),
  get: (id) => call(inv(id)),
  update: (id, body) => call(inv(id), { method: "PUT", body }),
  remove: (id) => call(inv(id), { method: "DELETE" }),

  addEvent: (id, body) => call(inv(id, "/events"), { method: "POST", body }),
  updateEvent: (id, eventId, body) => call(inv(id, `/events/${eventId}`), { method: "PUT", body }),
  reorderEvents: (id, eventIds) => call(inv(id, "/events/order"), { method: "PUT", body: { eventIds } }),
  deleteEvent: (id, eventId) => call(inv(id, `/events/${eventId}`), { method: "DELETE" }),

  createGroup: (id, body) => call(inv(id, "/groups"), { method: "POST", body }),
  updateGroup: (id, groupId, body) => call(inv(id, `/groups/${groupId}`), { method: "PUT", body }),
  deleteGroup: (id, groupId) => call(inv(id, `/groups/${groupId}`), { method: "DELETE" }),
  guests: (id) => call(inv(id, "/guests")),
  addGuests: (id, guests) => call(inv(id, "/guests"), { method: "POST", body: { guests } }),
  importCsv: (id, csv) => call(inv(id, "/guests/csv"), { method: "POST", body: { csv } }),
  deleteGuest: (id, guestId) => call(inv(id, `/guests/${guestId}`), { method: "DELETE" }),
  markSent: (id, guestId) => call(inv(id, `/guests/${guestId}/sent`), { method: "POST" }),
  rsvps: (id) => call(inv(id, "/rsvps")),

  addMember: (id, email, name) => call(inv(id, "/members"), { method: "POST", body: { email, name } }),
  removeMember: (id, accountId) => call(inv(id, `/members/${accountId}`), { method: "DELETE" }),
  handover: (id, email, name, phone) => call(inv(id, "/handover"), { method: "POST", body: { email, name, phone } }),
  exportCsv: (id) => call(inv(id, "/guests/export")),

  upload: (id, kind, file, caption, faceConsent) => {
    const form = new FormData();
    form.append("kind", kind);
    form.append("file", file);
    if (caption) form.append("caption", caption);
    form.append("faceConsent", String(!!faceConsent));
    return call(inv(id, "/media"), { method: "POST", form });
  },
  uploadMusic: (id, file) => {
    const form = new FormData();
    form.append("file", file);
    return call(inv(id, "/music"), { method: "POST", form });
  },
  removeMusic: (id) => call(inv(id, "/music"), { method: "DELETE" }),
  /** An AI song (card video + AI song plan): made in the background, then it is the card's song. */
  song: (id) => call(inv(id, "/music/ai")),
  makeSong: (id, prompt) => call(inv(id, "/music/ai"), { method: "POST", body: { prompt } }),
  /** The card as a video: captions, whether it is paid, the latest render and a preview link. */
  cardVideo: (id) => call(inv(id, "/card-video")),
  saveCardVideo: (id, captions) => call(inv(id, "/card-video"), { method: "PUT", body: { captions } }),
  makeCardVideo: (id, notifyEmail) => call(inv(id, "/card-video/render"), { method: "POST", body: { notifyEmail: notifyEmail || null } }),
  deleteMedia: (id, mediaId) => call(inv(id, `/media/${mediaId}`), { method: "DELETE" }),

  checkHandle: (id, handle) => call(inv(id, `/handle-check?handle=${encodeURIComponent(handle)}`)),
  publish: (id, handle, idempotencyKey) => call(inv(id, "/publish"), { method: "POST", body: { handle, idempotencyKey } }),
  pricing: () => call("/pricing", { auth: false }),
  /** CARD: a paid plan and a link, for a card on no plan yet. UPGRADE: a free or paid card up to {@code plan}. */
  checkout: (id, purpose, plan, handle) => call(inv(id, "/checkout"), { method: "POST", body: { purpose, plan, handle } }),
  confirmPayment: (paymentId, gatewayPaymentId, signature) => call(`/studio/payments/${paymentId}/confirm`, { method: "POST", body: { gatewayPaymentId, signature } }),
  payment: (paymentId) => call(`/studio/payments/${paymentId}`),
  openRequests: () => call("/studio/creator/requests"),
  takeRequest: (requestId) => call(`/studio/creator/requests/${requestId}/take`, { method: "POST" }),
  askCreator: (id, note) => call(inv(id, "/creator-request"), { method: "POST", body: { note } }),
  creatorRequest: (id) => call(inv(id, "/creator-request")),
  cancelCreatorRequest: (id) => call(inv(id, "/creator-request"), { method: "DELETE" }),
};

export const rupees = (paise) => "₹" + Math.round((paise || 0) / 100).toLocaleString("en-IN");

// Client for the invitation studio API (pre-production-service, /v1/public/invites/**).
// Couples are not platform users: the session token from the mailed code is their only credential.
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

async function call(path, { method = "GET", body, form, auth = true } = {}) {
  const headers = {};
  if (auth && session.get()) headers["X-Invite-Session"] = session.get();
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

export const api = {
  requestCode: (email, phone, name) => call("/auth/code", { method: "POST", body: { email, phone, name }, auth: false }),
  verify: (email, code) => call("/auth/verify", { method: "POST", body: { email, code }, auth: false }),
  me: () => call("/auth/me"),
  logout: () => call("/auth/logout", { method: "POST" }),

  templates: (kind = "INVITATION") => call(`/templates?kind=${kind}`, { auth: false }),
  publicInvite: (handle, g) => call(`/w/${encodeURIComponent(handle)}${g ? `?g=${encodeURIComponent(g)}` : ""}`, { auth: false }),
  rsvp: (handle, body) => call(`/w/${encodeURIComponent(handle)}/rsvp`, { method: "POST", body, auth: false }),

  list: () => call("/studio/invitations"),
  create: (templateCode, palette, languages) => call("/studio/invitations", { method: "POST", body: { templateCode, palette, languages } }),
  get: (id) => call(inv(id)),
  update: (id, body) => call(inv(id), { method: "PUT", body }),
  remove: (id) => call(inv(id), { method: "DELETE" }),

  addEvent: (id, body) => call(inv(id, "/events"), { method: "POST", body }),
  updateEvent: (id, eventId, body) => call(inv(id, `/events/${eventId}`), { method: "PUT", body }),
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
  deleteMedia: (id, mediaId) => call(inv(id, `/media/${mediaId}`), { method: "DELETE" }),

  checkHandle: (id, handle) => call(inv(id, `/handle-check?handle=${encodeURIComponent(handle)}`)),
  publish: (id, handle, idempotencyKey) => call(inv(id, "/publish"), { method: "POST", body: { handle, idempotencyKey } }),
  extend: (id, idempotencyKey) => call(inv(id, "/extend"), { method: "POST", body: { idempotencyKey } }),

  orderPortraits: (id, styleCode, mediaIds, idempotencyKey) =>
    call(inv(id, "/portraits"), { method: "POST", body: { styleCode, mediaIds, consent: true, idempotencyKey } }),
  portraits: (id) => call(inv(id, "/portraits")),
  orderVideo: (id, templateCode, idempotencyKey) => call(inv(id, "/videos"), { method: "POST", body: { templateCode, idempotencyKey } }),
  videos: (id) => call(inv(id, "/videos")),

  wallet: () => call("/studio/wallet"),
  recharge: (amountPaise, upiReference) => call("/studio/wallet/recharges", { method: "POST", body: { amountPaise, upiReference } }),
};

export const rupees = (paise) => "₹" + Math.round((paise || 0) / 100).toLocaleString("en-IN");

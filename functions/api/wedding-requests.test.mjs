import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeWeddingRequest, validateWeddingRequest, onWeddingRequestPost, toLeadRecord } from "./wedding-requests.js";

const ready = { name: "Asha", phone: "+91 98765 43210", coupleNames: "Asha & Ravi", weddingDate: "24 January", city: "Buxar", plan: "CARD" };

const kv = () => { const puts = []; return { puts, put: async (k, v, o) => puts.push({ k, v: JSON.parse(v), o }) }; };
const post = (body) => new Request("https://dalaillama.in/api/wedding-requests", {
  method: "POST", headers: { "content-type": "application/json", referer: "https://dalaillama.in/wedding-invitation-video" },
  body: JSON.stringify(body),
});

test("a couple ready to pay: names, date, city, a paid card and a WhatsApp number; email stays optional", () => {
  assert.deepEqual(validateWeddingRequest(normalizeWeddingRequest(ready)), []);
});

test("there is no free card: a request without a paid plan is refused", () => {
  for (const plan of ["", "FREE", "card"]) {
    assert.match(validateWeddingRequest(normalizeWeddingRequest({ ...ready, plan })).join(" "), /pick the invitation/);
  }
});

test("names, date and city are needed to make a card", () => {
  const errors = validateWeddingRequest(normalizeWeddingRequest({ name: "Asha", phone: "9876543210", plan: "GUESTS" })).join(" ");
  assert.match(errors, /couple's names/);
  assert.match(errors, /wedding date/);
  assert.match(errors, /wedding city/);
});

test("the owner mail says which paid card they want", () => {
  assert.match(toLeadRecord("1", "t", normalizeWeddingRequest({ ...ready, plan: "GUESTS" }), "").message, /Card \+ guest management, Rs 1,499/);
});

test("no reachable phone is refused with a message the visitor can act on", () => {
  assert.match(validateWeddingRequest(normalizeWeddingRequest({ name: "Asha", phone: "123" }))[0], /WhatsApp number/);
});

test("a phone-only request is saved under wedding-request:* and still mailed", async () => {
  const LEADS_KV = kv();
  const mails = [];
  const response = await onWeddingRequestPost({
    request: post({ ...ready, phone: "9876543210" }),
    env: { LEADS_KV, LANDING_LEAD_WEBHOOK_SECRET: "s" },
    waitUntil: (p) => { mails.push(p); },
  });
  assert.equal(response.status, 201);
  assert.match(LEADS_KV.puts[0].k, /^wedding-request:/);
  assert.equal(LEADS_KV.puts[0].v.coupleNames, "Asha & Ravi");
  assert.equal(LEADS_KV.puts[0].o.metadata.plan, "CARD");
  assert.equal(mails.length, 1);
});

test("a studio visitor asking for help needs only a WhatsApp number", () => {
  assert.deepEqual(validateWeddingRequest(normalizeWeddingRequest({ plan: "CALLBACK", phone: "98765 43210" })), []);
  assert.match(validateWeddingRequest(normalizeWeddingRequest({ plan: "CALLBACK", phone: "123" }))[0], /WhatsApp number/);
});

test("the help request mail says to call them and what they were looking at", () => {
  const lead = toLeadRecord("1", "t", normalizeWeddingRequest({ plan: "CALLBACK", phone: "9876543210", message: "viewing design Shubh Aarambh" }), "");
  assert.match(lead.name, /^STUDIO HELP - no name given/);
  assert.match(lead.message, /Call or WhatsApp them now/);
  assert.match(lead.message, /viewing design Shubh Aarambh/);
  assert.equal(lead.phoneNumber, "9876543210");
});

test("bots that fill the hidden field are accepted quietly and not stored", async () => {
  const LEADS_KV = kv();
  const response = await onWeddingRequestPost({ request: post({ name: "x", phone: "9876543210", website: "spam" }), env: { LEADS_KV } });
  assert.equal(response.status, 202);
  assert.equal(LEADS_KV.puts.length, 0);
});

test("a bridal film request from the couple's own card needs only a WhatsApp number", () => {
  assert.deepEqual(validateWeddingRequest(normalizeWeddingRequest({ plan: "FILM", phone: "98765 43210" })), []);
  assert.match(validateWeddingRequest(normalizeWeddingRequest({ plan: "FILM", phone: "123" })).join(" "), /WhatsApp number/);
});

test("the owner mail marks a bridal film request and carries the couple and the card", () => {
  const rec = toLeadRecord("id1", "2027-01-01T10:00:00Z", normalizeWeddingRequest({
    plan: "FILM", phone: "9876543210", name: "Asha", coupleNames: "Asha & Ravi", weddingDate: "8 Feb 2027", message: "dalaillama.in/w/asha-weds-ravi",
  }), "https://dalaillama.in/w/asha-weds-ravi");
  assert.match(rec.name, /^BRIDAL FILM - Asha/);
  assert.match(rec.message, /BRIDAL \/ COUPLE FILM/);
  assert.match(rec.message, /Asha & Ravi/);
  assert.match(rec.message, /w\/asha-weds-ravi/);
});

const filmPage = { plan: "FILM", source: "film_page", role: "Bride", name: "Asha", phone: "98765 43210", email: "asha@example.com", weddingDate: "2027-02-08" };

test("a film request from the /bridal-film page must say who they are, with name, WhatsApp, email and date", () => {
  assert.deepEqual(validateWeddingRequest(normalizeWeddingRequest(filmPage)), []);
  const without = (key, value = "") => validateWeddingRequest(normalizeWeddingRequest({ ...filmPage, [key]: value })).join(" ");
  assert.match(without("role"), /bride, the groom or family/);
  assert.match(without("role", "Photographer"), /bride, the groom or family/);
  assert.match(without("name"), /your name/);
  assert.match(without("phone", "123"), /WhatsApp number/);
  assert.match(without("email"), /email/);
  assert.match(without("email", "not-an-email"), /email/);
  assert.match(without("weddingDate"), /wedding date/);
});

test("the owner mail says the film request came from the page, who is asking and which ad sent them", () => {
  const rec = toLeadRecord("id2", "2027-01-01T10:00:00Z", normalizeWeddingRequest({ ...filmPage, message: "meta · bridal_film" }), "https://dalaillama.in/bridal-film");
  assert.match(rec.name, /^BRIDAL FILM - Asha/);
  assert.match(rec.message, /asked on the bridal film page/);
  assert.match(rec.message, /They are: Bride/);
  assert.match(rec.message, /From: meta · bridal_film/);
  assert.equal(rec.email, "asha@example.com");
});

test("a film page request is saved and mailed like every other request", async () => {
  const LEADS_KV = kv();
  const res = await onWeddingRequestPost({ request: post(filmPage), env: { LEADS_KV } });
  assert.equal(res.status, 201);
  assert.equal(LEADS_KV.puts[0].v.role, "Bride");
});

test("a request says where the visitor came from, read from our own cookie and never from the form", async () => {
  const LEADS_KV = kv();
  const request = new Request("https://dalaillama.in/api/wedding-requests", {
    method: "POST",
    headers: { "content-type": "application/json", cookie: "other=1; dl_came_from=Meta%20ad%20%C2%B7%20free_card" },
    body: JSON.stringify({ plan: "CALLBACK", phone: "9876543210", cameFrom: "forged" }),
  });
  assert.equal((await onWeddingRequestPost({ request, env: { LEADS_KV } })).status, 201);
  assert.equal(LEADS_KV.puts[0].v.cameFrom, "Meta ad · free_card");
  assert.match(toLeadRecord("x", "t", LEADS_KV.puts[0].v, "").message, /Came from: Meta ad · free_card/);
});

test("with no cookie the request is still saved, with no source", async () => {
  const LEADS_KV = kv();
  assert.equal((await onWeddingRequestPost({ request: post({ plan: "CALLBACK", phone: "9876543210" }), env: { LEADS_KV } })).status, 201);
  assert.equal(LEADS_KV.puts[0].v.cameFrom, "");
});

test("a guest's film request is saved with only a number, and the mail says it is a guest", async () => {
  const LEADS_KV = kv();
  const body = { plan: "FILM", phone: "9876543210", weddingDate: "14 Feb 2027", message: "Guest on dalaillama.in/w/asha-weds-ravi", source: "live_card_guest", website: "" };
  assert.equal((await onWeddingRequestPost({ request: post(body), env: { LEADS_KV } })).status, 201);
  const rec = toLeadRecord("x", "t", LEADS_KV.puts[0].v, "");
  assert.match(rec.message, /a GUEST asked for their own wedding/);
  assert.match(rec.message, /Card: Guest on dalaillama.in\/w\/asha-weds-ravi/);
});

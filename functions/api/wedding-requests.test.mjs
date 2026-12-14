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
  assert.match(toLeadRecord("1", "t", normalizeWeddingRequest({ ...ready, plan: "GUESTS" }), "").message, /personal link for every guest, Rs 2,999/);
});

test("no reachable phone is refused with a message the visitor can act on", () => {
  assert.match(validateWeddingRequest(normalizeWeddingRequest({ name: "Asha", phone: "123" }))[0], /WhatsApp number/);
});

test("a phone-only request is saved under wedding-request:* and not mailed (the webhook needs an email)", async () => {
  const LEADS_KV = kv();
  let mailed = false;
  const response = await onWeddingRequestPost({
    request: post({ ...ready, phone: "9876543210" }),
    env: { LEADS_KV, LANDING_LEAD_WEBHOOK_SECRET: "s" },
    waitUntil: () => { mailed = true; },
  });
  assert.equal(response.status, 201);
  assert.match(LEADS_KV.puts[0].k, /^wedding-request:/);
  assert.equal(LEADS_KV.puts[0].v.coupleNames, "Asha & Ravi");
  assert.equal(LEADS_KV.puts[0].o.metadata.plan, "CARD");
  assert.equal(mailed, false);
});

test("bots that fill the hidden field are accepted quietly and not stored", async () => {
  const LEADS_KV = kv();
  const response = await onWeddingRequestPost({ request: post({ name: "x", phone: "9876543210", website: "spam" }), env: { LEADS_KV } });
  assert.equal(response.status, 202);
  assert.equal(LEADS_KV.puts.length, 0);
});

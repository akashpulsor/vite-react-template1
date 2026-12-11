import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeWeddingRequest, validateWeddingRequest, onWeddingRequestPost } from "./wedding-requests.js";

const kv = () => { const puts = []; return { puts, put: async (k, v, o) => puts.push({ k, v: JSON.parse(v), o }) }; };
const post = (body) => new Request("https://dalaillama.in/api/wedding-requests", {
  method: "POST", headers: { "content-type": "application/json", referer: "https://dalaillama.in/wedding-invitation-video" },
  body: JSON.stringify(body),
});

test("a WhatsApp number is enough: email is optional for wedding requests", () => {
  const request = normalizeWeddingRequest({ name: "Asha", phone: "+91 98765 43210" });
  assert.deepEqual(validateWeddingRequest(request), []);
});

test("no reachable phone is refused with a message the visitor can act on", () => {
  assert.match(validateWeddingRequest(normalizeWeddingRequest({ name: "Asha", phone: "123" }))[0], /WhatsApp number/);
});

test("a phone-only request is saved under wedding-request:* and not mailed (the webhook needs an email)", async () => {
  const LEADS_KV = kv();
  let mailed = false;
  const response = await onWeddingRequestPost({
    request: post({ name: "Asha", phone: "9876543210", coupleNames: "Asha & Ravi" }),
    env: { LEADS_KV, LANDING_LEAD_WEBHOOK_SECRET: "s" },
    waitUntil: () => { mailed = true; },
  });
  assert.equal(response.status, 201);
  assert.match(LEADS_KV.puts[0].k, /^wedding-request:/);
  assert.equal(LEADS_KV.puts[0].v.coupleNames, "Asha & Ravi");
  assert.equal(mailed, false);
});

test("bots that fill the hidden field are accepted quietly and not stored", async () => {
  const LEADS_KV = kv();
  const response = await onWeddingRequestPost({ request: post({ name: "x", phone: "9876543210", website: "spam" }), env: { LEADS_KV } });
  assert.equal(response.status, 202);
  assert.equal(LEADS_KV.puts.length, 0);
});

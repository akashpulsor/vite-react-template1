import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeFailedRequest, onFailedRequestPost, reachable, toLeadRecord } from "./failed-requests.js";

const typed = {
  contactName: "Riya Shah", email: "riya@brand.in", phone: "", companyName: "Glow Co",
  websiteUrl: "@glowco on insta", industry: "BEAUTY", message: "30-second Reels ad for our serum.",
  durationSeconds: "30", budgetBand: "NOT_SURE", timeline: "THIS_MONTH", source: "hire",
  errorStatus: "400", errorMessage: "websiteUrl: must be an http(s) link",
};

function fakeKv() {
  const puts = [];
  return { puts, put: async (key, value, options) => puts.push({ key, value: JSON.parse(value), options }) };
}

function post(body) {
  return new Request("https://dalaillama.in/api/failed-requests", {
    method: "POST", headers: { "content-type": "application/json", referer: "https://dalaillama.in/hire-ai-video-creator?gclid=x" },
    body: JSON.stringify(body),
  });
}

test("a refused request is kept in KV with everything needed to reach the brand", async () => {
  const kv = fakeKv();
  const response = await onFailedRequestPost({ request: post(typed), env: { LEADS_KV: kv } });
  assert.equal(response.status, 201);
  assert.equal(kv.puts.length, 1);
  assert.match(kv.puts[0].key, /^failed-request:\d{4}-\d\d-\d\dT.*:[0-9a-f-]{36}$/);
  assert.equal(kv.puts[0].value.email, "riya@brand.in");
  assert.equal(kv.puts[0].value.errorStatus, "400");
  assert.match(kv.puts[0].value.referer, /gclid=x/);
});

test("nothing is kept when there is no email and no phone to reach them by", async () => {
  const kv = fakeKv();
  const response = await onFailedRequestPost({ request: post({ ...typed, email: "", phone: "" }), env: { LEADS_KV: kv } });
  assert.equal(response.status, 400);
  assert.equal(kv.puts.length, 0);
  assert.equal(reachable({ email: "", phone: "+91 98765 43210" }), true);
});

test("fields are trimmed and cut, so a bad payload can't bloat KV", () => {
  const out = normalizeFailedRequest({ message: "x".repeat(5000), email: "  a@b.in  ", unknown: "dropped" });
  assert.equal(out.message.length, 1200);
  assert.equal(out.email, "a@b.in");
  assert.equal("unknown" in out, false);
});

test("the owner mail says FAILED and carries the server's reason and what they wanted", () => {
  const record = toLeadRecord("id-1", "2026-12-10T10:00:00.000Z", normalizeFailedRequest(typed), "ref");
  assert.equal(record.name, "FAILED REQUEST - Riya Shah");
  assert.match(record.message, /server said 400: websiteUrl: must be an http\(s\) link/);
  assert.match(record.message, /Glow Co/);
  assert.match(record.message, /Reels ad for our serum/);
  assert.ok(record.message.length <= 1400);
});

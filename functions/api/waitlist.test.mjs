import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeWaitlist, onWaitlistPost, toLeadRecord, validateWaitlist } from "./waitlist.js";

const kv = () => { const puts = []; return { puts, put: async (k, v, o) => puts.push({ k, v: JSON.parse(v), o }) }; };
const post = (body) => new Request("https://dalaillama.in/api/waitlist", {
  method: "POST", headers: { "content-type": "application/json", referer: "https://dalaillama.in/ai-shorts-clipper" },
  body: JSON.stringify(body),
});

test("one tap on what they'd clip and an email is enough to join; WhatsApp is optional", () => {
  assert.deepEqual(validateWaitlist(normalizeWaitlist({ content: ["NEWS"], email: "a@b.in" })), []);
  assert.deepEqual(validateWaitlist(normalizeWaitlist({ content: ["PODCAST"], email: "a@b.in", phone: "+91 98765 43210" })), []);
});

test("nothing picked, no email, or a short WhatsApp number is refused with a message they can act on", () => {
  assert.match(validateWaitlist(normalizeWaitlist({ email: "a@b.in" }))[0], /what you would clip/);
  for (const email of ["", "a@b", "9876543210"]) {
    assert.match(validateWaitlist(normalizeWaitlist({ content: ["NEWS"], email })).join(" "), /email we can reach/);
  }
  assert.match(validateWaitlist(normalizeWaitlist({ content: ["NEWS"], email: "a@b.in", phone: "12345" })).join(" "), /too short/);
});

test("the network poll needs an answer to 'network before Clipper?', not what they'd clip", () => {
  assert.match(validateWaitlist(normalizeWaitlist({ kind: "NETWORK", email: "a@b.in" }))[0], /which you want first/);
  assert.deepEqual(validateWaitlist(normalizeWaitlist({ kind: "NETWORK", priority: "NETWORK_FIRST", email: "a@b.in" })), []);
});

test("only known codes are kept, so a bad payload can't put anything else in KV", () => {
  const entry = normalizeWaitlist({ kind: "X", excited: "NETWORK", priority: "x", side: "y", audience: "z", content: ["NEWS", "NEWS", "x", 4, "STREAM"], reason: "r".repeat(2000) });
  assert.equal("excited" in entry, false);
  assert.equal(entry.kind, "CLIPPER");
  assert.deepEqual([entry.priority, entry.side, entry.audience], ["", "", ""]);
  assert.deepEqual(entry.content, ["NEWS", "STREAM"]);
  assert.equal(entry.reason.length, 600);
});

test("the owner mail says what they'd clip, why and where they came from, with email and WhatsApp in their fields", () => {
  const entry = normalizeWaitlist({ content: ["NEWS"], email: "A@Co.in", phone: "9876543210", reason: "20 clips a day", page: "/blog/turn-live-stream-into-shorts" });
  const record = toLeadRecord("1", "t", entry, "");
  assert.match(record.name, /CLIPPER WAITLIST - would clip News/);
  assert.match(record.message, /Why: 20 clips a day/);
  assert.match(record.message, /Came from: \/blog\/turn-live-stream-into-shorts/);
  assert.equal(record.email, "a@co.in");
  assert.equal(record.phoneNumber, "9876543210");
});

test("a network poll answer mails which first, their side and audience", () => {
  const entry = normalizeWaitlist({ kind: "NETWORK", priority: "NETWORK_FIRST", side: "CREATOR", audience: "100K_1M", email: "a@b.in" });
  const record = toLeadRecord("1", "t", entry, "");
  assert.match(record.name, /NETWORK WAITLIST - Yes, the network first/);
  assert.match(record.message, /Side: I make the long videos/);
  assert.match(record.message, /Audience: 100K–1M/);
});

test("a sign-up is saved under waitlist:* and mailed; the honeypot is never stored", async () => {
  const LEADS_KV = kv();
  const response = await onWaitlistPost({ request: post({ content: ["NEWS"], email: "a@b.in" }), env: { LEADS_KV } });
  assert.equal(response.status, 201);
  assert.equal(LEADS_KV.puts.length, 1);
  assert.match(LEADS_KV.puts[0].k, /^waitlist:/);
  assert.equal("website" in LEADS_KV.puts[0].v, false);
});

test("a bot that fills the hidden field is thanked and not saved", async () => {
  const LEADS_KV = kv();
  const response = await onWaitlistPost({ request: post({ content: ["NEWS"], email: "a@b.in", website: "x" }), env: { LEADS_KV } });
  assert.equal(response.status, 202);
  assert.equal(LEADS_KV.puts.length, 0);
});

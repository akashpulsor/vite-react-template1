import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// VideoModals.jsx is JSX, so the helper is pulled out of the source and evaluated on its own.
const source = readFileSync(new URL("./VideoModals.jsx", import.meta.url), "utf8");
const body = source.slice(source.indexOf("export function friendlyError"), source.indexOf("/** What the brand typed"));
const friendlyError = new Function(`${body.replace("export ", "")}; return friendlyError;`)();

test("server field errors become plain instructions", () => {
  assert.equal(friendlyError("websiteUrl: must be an http(s) link"), "Please check the website, or leave it empty.");
  assert.equal(friendlyError("phone: must be a phone number"), "Please check the WhatsApp number (digits, spaces and + only).");
});

test("a plain sentence from the server is shown as is; anything else falls back with the phone number", () => {
  assert.equal(friendlyError("You've sent a lot of requests today; please try again tomorrow"),
    "You've sent a lot of requests today; please try again tomorrow");
  assert.match(friendlyError(""), /87799 16646/);
  assert.match(friendlyError("unknownField: bad"), /87799 16646/);
});

test("a refused request sends what the brand typed to /api/failed-requests, with the reason and gclid", () => {
  const start = source.indexOf("export function failedRequestPayload");
  const fn = source.slice(start, source.indexOf("/** Fire and forget"));
  const failedRequestPayload = new Function(`${fn.replace("export ", "")}; return failedRequestPayload;`)();
  const form = { contactName: "Riya", email: "riya@brand.in", phone: "", companyName: "Glow", websiteUrl: "@glow",
    industry: "BEAUTY", message: "Reels ad", durationSeconds: 30, budgetBand: "NOT_SURE", timeline: "THIS_MONTH" };
  const payload = failedRequestPayload(form, "hire", 400, "websiteUrl: bad", "?gclid=abc");
  assert.equal(payload.email, "riya@brand.in");
  assert.equal(payload.errorStatus, "400");
  assert.equal(payload.gclid, "abc");
  assert.ok(source.includes('fetch("/api/failed-requests"'));
  // both the refused response and an unreachable server keep the lead
  assert.equal(source.match(/^\s+keepFailedRequest\(form, source, /gm).length, 2);
});

test("the submit no longer sends a non-link website: it goes into the message", () => {
  assert.ok(source.includes("Website / handle:"));
  assert.ok(source.includes("websiteUrl: siteIsLink ? siteUrl.slice(0, 255) : \"\""));
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// VideoModals.jsx is JSX, so the helper is pulled out of the source and evaluated on its own.
const source = readFileSync(new URL("./VideoModals.jsx", import.meta.url), "utf8");
const body = source.slice(source.indexOf("export function friendlyError"), source.indexOf("export function InquiryModal"));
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

test("the submit no longer sends a non-link website: it goes into the message", () => {
  assert.ok(source.includes("Website / handle:"));
  assert.ok(source.includes("websiteUrl: siteIsLink ? siteUrl.slice(0, 255) : \"\""));
});

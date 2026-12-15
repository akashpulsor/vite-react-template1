// Run with: node --test src/invites/links.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { INVITE_SIGN_IN_URL, inviteSignInUrl } from "./links.js";

test("sign-in carries the picked design, its colours and the creator's link to the creator app", () => {
  const url = new URL(inviteSignInUrl({ code: "royal-jharokha", palette: "ruby", via: "0c6f1b4e-2d7a-4f53-9a51-3c1d9a7e2b10" }));
  assert.equal(url.origin + url.pathname, "https://creator.dalaillama.in/wedding-cards");
  assert.equal(url.searchParams.get("from"), "wedding");
  assert.equal(url.searchParams.get("design"), "royal-jharokha");
  assert.equal(url.searchParams.get("palette"), "ruby");
  assert.equal(url.searchParams.get("via"), "0c6f1b4e-2d7a-4f53-9a51-3c1d9a7e2b10");
});

test("with nothing picked it is the plain wedding sign-in", () => {
  assert.equal(inviteSignInUrl(), INVITE_SIGN_IN_URL);
  assert.equal(inviteSignInUrl({ palette: "ruby" }), INVITE_SIGN_IN_URL);
});

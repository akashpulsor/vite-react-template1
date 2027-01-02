import { test } from "node:test";
import assert from "node:assert/strict";
import { cameFromLanding, cameFromCookie, rememberCameFrom } from "./cameFrom.js";

test("ads are named by their tags, whatever the referrer says", () => {
  assert.equal(cameFromLanding("?utm_source=meta&utm_campaign=wedding_test_jan27&utm_content=bridal_film&fbclid=x", "https://l.instagram.com/"), "Meta ad · bridal_film");
  assert.equal(cameFromLanding("?fbclid=abc", "https://m.facebook.com/"), "Meta ad");
  assert.equal(cameFromLanding("?gclid=abc", "https://www.google.com/"), "Google ad");
  assert.equal(cameFromLanding("?gad_source=1&utm_campaign=wedding", ""), "Google ad · wedding");
  assert.equal(cameFromLanding("?utm_source=newsletter", ""), "newsletter");
});

test("without ad tags the referrer says it: search, AI chat, social or another site", () => {
  assert.equal(cameFromLanding("", "https://www.google.co.in/"), "Google search");
  assert.equal(cameFromLanding("", "https://www.bing.com/"), "Bing search");
  assert.equal(cameFromLanding("", "https://chatgpt.com/"), "AI chat (chatgpt.com)");
  assert.equal(cameFromLanding("", "https://gemini.google.com/app"), "AI chat (gemini.google.com)");
  assert.equal(cameFromLanding("", "https://l.instagram.com/"), "Instagram");
  assert.equal(cameFromLanding("", "https://www.newsbytesapp.com/x"), "www.newsbytesapp.com");
});

test("our own pages and direct visits show nothing, so the last source is kept", () => {
  assert.equal(cameFromLanding("", ""), "");
  assert.equal(cameFromLanding("", "https://dalaillama.in/bridal-film"), "");
  assert.equal(cameFromLanding("", "https://www.dalaillama.in/"), "");
});

test("a tag cannot smuggle odd characters into the cookie", () => {
  assert.equal(cameFromLanding("?utm_source=meta&utm_content=<script>x", ""), "Meta ad · scriptx");
});

test("the cookie is written only when there is a source, and reads back", () => {
  const doc = { referrer: "", cookie: "" };
  rememberCameFrom(doc, { search: "", hostname: "dalaillama.in" });
  assert.equal(doc.cookie, "");
  rememberCameFrom(doc, { search: "?utm_source=meta&utm_content=free_card", hostname: "dalaillama.in" });
  assert.match(doc.cookie, /^dl_came_from=Meta%20ad%20%C2%B7%20free_card; Max-Age=2592000; Path=\/; SameSite=Lax; Secure$/);
  assert.equal(cameFromCookie("a=1; " + doc.cookie.split(";")[0]), "Meta ad · free_card");
  assert.equal(cameFromCookie(""), "");
  assert.equal(cameFromCookie("dl_came_from=%E0%A4"), "");
});

test("it never throws, even with no document", () => {
  assert.doesNotThrow(() => rememberCameFrom(undefined, undefined));
});

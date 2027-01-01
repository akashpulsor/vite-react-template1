import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isOwnCard, filmRequestBody, weddingDateOf } from "./filmUpsell.js";

const invite = {
  brideName: "Asha", groomName: "Ravi",
  events: [{ startsAt: "2027-02-10T18:00:00+05:30" }, { startsAt: "2027-02-08T10:00:00+05:30" }],
};

test("the offer is for the couple only: their session must list a card with this link", () => {
  assert.equal(isOwnCard([{ handle: "asha-weds-ravi" }], "asha-weds-ravi"), true);
  assert.equal(isOwnCard([{ handle: "Asha-Weds-Ravi" }], "asha-weds-ravi"), true);
  assert.equal(isOwnCard([{ handle: "someone-else" }], "asha-weds-ravi"), false);
  assert.equal(isOwnCard([{ handle: null }], ""), false);
  assert.equal(isOwnCard(undefined, "asha-weds-ravi"), false);
});

test("the request carries the FILM plan, their number and the card's names and first date", () => {
  const body = filmRequestBody({ invite, handle: "asha-weds-ravi", phone: " 98765 43210 ", name: "Asha" });
  assert.equal(body.plan, "FILM");
  assert.equal(body.phone, "98765 43210");
  assert.equal(body.coupleNames, "Asha & Ravi");
  assert.match(body.weddingDate, /8 Feb 2027/);
  assert.equal(body.message, "dalaillama.in/w/asha-weds-ravi");
  assert.equal(body.website, "");
});

test("a card with no functions yet sends no date", () => {
  assert.equal(weddingDateOf({ events: [] }), "");
});

test("only the live card shows the offer: not the sample card or the video recording", () => {
  const page = readFileSync(new URL("./InvitePage.jsx", import.meta.url), "utf8");
  const live = page.slice(page.indexOf("function LiveCard"));
  assert.match(live, /<FilmUpsell invite=\{invite\} handle=\{handle\} \/>/);
  assert.equal(page.slice(0, page.indexOf("function LiveCard")).includes("<FilmUpsell"), false);
  const upsell = readFileSync(new URL("./FilmUpsell.jsx", import.meta.url), "utf8");
  assert.match(upsell, /if \(!session\.get\(\)\) return;/);
  assert.match(upsell, /isOwnCard\(cards, handle\)/);
  assert.match(upsell, /Only you see this/);
});

test("the offer plays our sample film only when tapped, says the people are AI, and promises no views", () => {
  const upsell = readFileSync(new URL("./FilmUpsell.jsx", import.meta.url), "utf8");
  assert.match(upsell, /<video src=\{HERO_VIDEO\.src\}[^>]*preload="none"/);
  assert.match(upsell, /AI-generated/);
  assert.match(upsell, /No one can promise a reel goes viral/);
  assert.equal(/will go viral|guaranteed|lakh views/i.test(upsell), false);
});

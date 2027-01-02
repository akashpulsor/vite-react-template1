import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isOwnCard, filmRequestBody, weddingDateOf, filmViewer, guestFilmRequestBody } from "./filmUpsell.js";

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
  assert.match(upsell, /if \(!session\.get\(\)\) \{ asGuest\(\); return; \}/);
  assert.match(upsell, /isOwnCard\(cards, handle\)/);
  assert.match(upsell, /Only you see this/);
});

test("the offer plays our sample film only when tapped, says the people are AI, and promises no views", () => {
  const upsell = readFileSync(new URL("./FilmUpsell.jsx", import.meta.url), "utf8");
  assert.match(upsell, /<video src=\{HERO_VIDEO\.src\}[^>]*preload="none"/);
  assert.match(upsell, /AI-generated/);
  assert.match(upsell, /views and earnings are never guaranteed/);
  assert.equal(/will go viral|guaranteed (views|followers|earnings)|lakh views/i.test(upsell), false);
});

test("sample film watching is counted in Analytics and Clarity: play, half and end, once each", () => {
  const upsell = readFileSync(new URL("./FilmUpsell.jsx", import.meta.url), "utf8");
  for (const step of ["film_sample_play", "film_sample_half", "film_sample_end"]) assert.match(upsell, new RegExp(`watched\\("${step}"\\)`));
  assert.match(upsell, /seen\.current\.has\(step\)/);
  const css = readFileSync(new URL("./invites.css", import.meta.url), "utf8");
  assert.match(css, /\.inv-film-sample video \{[^}]*aspect-ratio: 9 \/ 16;[^}]*object-fit: contain;/);
});

test("the film panel scrolls with no visible scrollbar and does not scroll the card behind it", () => {
  const css = readFileSync(new URL("./invites.css", import.meta.url), "utf8");
  assert.match(css, /\.inv-film-card \{[^}]*scrollbar-width: none;[^}]*overscroll-behavior: contain;/);
  assert.match(css, /\.inv-film-card::-webkit-scrollbar \{ display: none; \}/);
});

test("the /bridal-film form sends everything it asks, marked as the film page, with the ad that sent them", async () => {
  const { filmPageRequestBody, filmSourceOf } = await import("./filmUpsell.js");
  const body = filmPageRequestBody({ role: "Groom", name: " Ravi ", phone: "98765 43210", email: "r@example.com", weddingDate: "2027-02-08", website: "" },
    "?utm_source=meta&utm_campaign=wedding_test_jan27&utm_content=bridal_film");
  assert.deepEqual(body, {
    plan: "FILM", source: "film_page", role: "Groom", name: "Ravi", phone: "98765 43210", email: "r@example.com",
    weddingDate: "2027-02-08", message: "meta · bridal_film", website: "",
  });
  assert.equal(filmSourceOf(""), "");
});

test("the film page tells Meta about a Lead only after the request is saved, and says the same points as the card", () => {
  const page = readFileSync(new URL("../pages/BridalFilm.jsx", import.meta.url), "utf8");
  const saved = page.indexOf('throw new Error(result.message');
  const lead = page.indexOf('trackMetaEvent("Lead"');
  assert.ok(saved > 0 && lead > saved, "Lead fires after the save check");
  for (const field of ['name="role"', 'type="email"', 'type="date"', 'type="tel"']) assert.ok(page.includes(field), field);
  assert.match(page, /views and earnings are never guaranteed/);
  assert.match(page, /AI-generated/);
  assert.match(page, /FILM_POINTS\.map/);
  assert.match(readFileSync(new URL("./FilmUpsell.jsx", import.meta.url), "utf8"), /FILM_POINTS\.map/);
  const app = readFileSync(new URL("../App.jsx", import.meta.url), "utf8");
  assert.match(app, /pathname === BRIDAL_FILM_PATH/);
  assert.match(app, /route\.page === "bridalFilm" && <BridalFilm \/>/);
});

test("the couple see the offer on any card; guests only on a FREE card, never on a paid one", () => {
  const cards = [{ handle: "asha-weds-ravi" }];
  for (const plan of ["FREE", "GUESTS", "VIDEO", "VIDEO_MUSIC", undefined]) assert.equal(filmViewer({ cards, handle: "asha-weds-ravi", plan }), "owner");
  assert.equal(filmViewer({ cards: [], handle: "asha-weds-ravi", plan: "FREE" }), "guest");
  assert.equal(filmViewer({ cards: [{ handle: "other" }], handle: "asha-weds-ravi", plan: "FREE" }), "guest");
  for (const plan of ["LINK", "GUESTS", "VIDEO", "VIDEO_MUSIC", undefined, null]) assert.equal(filmViewer({ cards: [], handle: "asha-weds-ravi", plan }), null);
});

test("a guest's request is for their own wedding: their number and date, not the card couple's names", () => {
  const body = guestFilmRequestBody({ handle: "asha-weds-ravi", phone: " 98765 43210 ", weddingDate: " 14 Feb 2027 " });
  assert.deepEqual(body, { plan: "FILM", phone: "98765 43210", weddingDate: "14 Feb 2027", message: "Guest on dalaillama.in/w/asha-weds-ravi", source: "live_card_guest", website: "" });
  assert.equal("coupleNames" in body, false);
});

test("guests get their own words and no 'only you see this'", () => {
  const upsell = readFileSync(new URL("./FilmUpsell.jsx", import.meta.url), "utf8");
  assert.match(upsell, /guest \? "Make your wedding film" : "Make our bridal \/ couple film"/);
  assert.match(upsell, /guest\s*\? <h2>Getting married\? Get your film/);
  assert.match(upsell, /film_guest_offer_seen/);
});

test("on a free card the film button sits above the free-card stamp, so the stamp never covers it", () => {
  const upsell = readFileSync(new URL("./FilmUpsell.jsx", import.meta.url), "utf8");
  assert.match(upsell, /invite\?\.plan === "FREE" \? " inv-film-fab--above-stamp" : ""/);
  const css = readFileSync(new URL("./invites.css", import.meta.url), "utf8");
  assert.match(css, /\.inv-film-fab\.inv-film-fab--above-stamp \{ bottom: calc\(62px \+ env\(safe-area-inset-bottom\)\); \}/);
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { featured, quickCard, quickFill, quickLeadBody, startsAtOf } from "./quickStart.js";

const tpl = (code, pricePaise = 0) => ({ code, name: code, pricePaise, spec: { palettes: { a: ["#000", "#fff", "#f00"] } } });

test("the first screen offers six designs, free ones first", () => {
  const list = [tpl("p1", 50000), ...Array.from({ length: 8 }, (_, i) => tpl(`f${i}`))];
  assert.deepEqual(featured(list).map((t) => t.code), ["f0", "f1", "f2", "f3", "f4", "f5"]);
  assert.equal(featured([tpl("a"), tpl("b", 100)]).length, 2);
});

test("the preview shows their names and date, none of the sample couple's", () => {
  const card = quickCard(tpl("x"), "a", { bride: " Priya ", groom: "Rahul", date: "2027-02-14" });
  assert.equal(card.brideName, "Priya");
  assert.equal(card.groomName, "Rahul");
  assert.deepEqual(card.brideFamily, []);
  assert.equal(card.story, "");
  assert.equal(card.cover, null);
  assert.deepEqual(card.photos, []);
  assert.equal(card.events.length, 1);
  assert.equal(card.events[0].startsAt, "2027-02-14T19:00:00+05:30");
  const blank = quickCard(tpl("x"), "a", {});
  assert.equal(blank.brideName, "Bride's name");
  assert.ok(blank.events[0].startsAt);
});

test("what they typed fills the new card; blanks are left out", () => {
  assert.deepEqual(quickFill({ bride: " Priya ", groom: "" }), { brideName: "Priya" });
  assert.equal(startsAtOf(""), null);
});

test("a WhatsApp number on the first screen becomes a lead with the couple and date", () => {
  const body = quickLeadBody({ phone: " 98189 ", bride: "Priya", groom: "Rahul", date: "2027-02-14", design: "Shubh Aarambh" });
  assert.equal(body.plan, "CALLBACK");
  assert.equal(body.phone, "98189");
  assert.equal(body.name, "Priya & Rahul");
  assert.match(body.message, /Couple: Priya & Rahul · Wedding: 2027-02-14 · Design: Shubh Aarambh/);
  assert.equal(body.website, "");
});

test("the studio opens on the names-first screen; a ?design= link still opens the gallery", () => {
  const studio = readFileSync(new URL("./InviteStudio.jsx", import.meta.url), "utf8");
  assert.match(studio, /const \[browse, setBrowse\] = useState\(!!initial\);/);
  assert.match(studio, /\{!browse \? <QuickStart /);
  assert.match(studio, /await api\.update\(inv\.id, names\)/);
  const qs = readFileSync(new URL("./QuickStart.jsx", import.meta.url), "utf8");
  assert.match(qs, /<form className="st-quick-start" onSubmit=\{submit\} data-clarity-mask="true">/);
});

test("the start button never sits greyed out: a missing name sends them to the empty field", () => {
  const qs = readFileSync(new URL("./QuickStart.jsx", import.meta.url), "utf8");
  assert.match(qs, /disabled=\{busy\}/);
  assert.doesNotMatch(qs, /Type both names to start/);
  assert.match(qs, /studioStep\("quick_go_empty"\)/);
  assert.match(qs, /empty\.focus\(/);
  const css = readFileSync(new URL("./invites.css", import.meta.url), "utf8");
  assert.match(css, /\.st-qs-form h1 \{ font-size: 1\.55rem; \}/);
});

test("once both names are typed, the hint points to Make my card and a tap on the card starts it", async () => {
  const { quickCardTap, quickHint, namesDone } = await import("./quickStart.js");
  assert.equal(namesDone({ bride: "Priya", groom: " " }), false);
  assert.equal(quickHint({ bride: "Priya", groom: "" }), "✏️ Tap the card to write your names");
  assert.match(quickHint({ bride: "Priya", groom: "Rahul" }), /^Looks good! Tap Make my card to continue/);
  // Names done: any tap on the card goes on, even outside an editable part.
  assert.equal(quickCardTap({ bride: "Priya", groom: "Rahul", part: null }), "start");
  assert.equal(quickCardTap({ bride: "Priya", groom: "Rahul", part: "events" }), "start");
  // Before that a tap fills the next field; taps outside a part do nothing.
  assert.equal(quickCardTap({ bride: "", groom: "", part: "names" }), "bride");
  assert.equal(quickCardTap({ bride: "Priya", groom: "", part: "names" }), "groom");
  assert.equal(quickCardTap({ bride: "", groom: "", part: "events" }), "date");
  assert.equal(quickCardTap({ bride: "", groom: "", part: null }), null);
  const qs = readFileSync(new URL("./QuickStart.jsx", import.meta.url), "utf8");
  assert.match(qs, /\{quickHint\(\{ bride, groom \}\)\}/);
  assert.match(qs, /if \(action === "start"\) \{\s*if \(!busy\) onStart\(t, palette, \{ bride, groom, date, phone \}\);/);
});

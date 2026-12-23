// Phone-width guards found by a 320-1440px sweep (23 Dec 2026): each rule below stops something
// spilling past a phone screen. Layout itself is checked in a browser; these keep the fixes from
// being undone by accident.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("./invites.css", import.meta.url), "utf8");
const site = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
const studio = readFileSync(new URL("./InviteStudio.jsx", import.meta.url), "utf8");

test("the design preview cannot grow wider than the phone (a wide card pushed it to 411px on 360)", () => {
  assert.match(css, /\.st-demo \{ grid-template-columns: minmax\(0, 1fr\)/);
});

test("the RSVP table scrolls inside its box instead of widening the page", () => {
  assert.match(studio, /<div className="st-table-scroll">\s*<table className="st-table st-rsvp-table">/);
  assert.match(css, /\.st-table-scroll \{[^}]*overflow-x: auto/);
});

test("the Create button keeps to two lines so the help pill sits above it", () => {
  assert.match(studio, /className="st-primary st-demo-create".*?><span>Create my invitation<\/span><small>\{t\.name\} · free to make<\/small>/);
  assert.match(css, /\.st-help-fab \{ bottom: calc\(80px/);
});

test("the help pill and Preview button step aside while someone types", () => {
  assert.match(css, /body:has\([^)]*input:focus[^)]*\) \.st-help-fab/);
  assert.match(css, /body:has\([^)]*input:focus[^)]*\) \.st-preview-toggle \{ display: none; \}/);
});

test("long emails wrap, and the studio header shows only the logo on small phones", () => {
  assert.match(css, /overflow-wrap: anywhere/);
  assert.match(site, /@media \(max-width: 380px\) \{\s*\.topbar-compact \.wordmark strong, \.topbar-compact \.wordmark small \{ display: none; \}/);
});

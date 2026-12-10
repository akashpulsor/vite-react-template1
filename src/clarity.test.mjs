import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("Clarity loads with a real project id, and ad visits are tagged", () => {
  const id = html.match(/"clarity", "script", "([^"]+)"/)?.[1];
  assert.ok(id && /^[a-z0-9]{6,}$/i.test(id), `Clarity project id missing or placeholder: ${id}`);
  assert.match(html, /clarity\("set", "traffic", "google_ads"\)/);
});

test("both lead forms are masked, so names, emails and phones are never recorded", () => {
  assert.match(read("./components/VideoModals.jsx"), /<form className="lead-form"[^>]*data-clarity-mask="true"/);
  assert.match(read("./components/LeadForm.jsx"), /<form id="hero_lead_form"[^>]*data-clarity-mask="true"/);
});

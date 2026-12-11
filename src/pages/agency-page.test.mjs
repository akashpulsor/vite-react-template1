import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const app = read("../App.jsx");
const page = read("./AiVideoAgency.jsx");

test("/ai-video-ad-agency routes to the agency page, with its own title", () => {
  assert.match(app, /pathname === "\/ai-video-ad-agency"[^\n]*page: "agency"/);
  assert.match(app, /route\.page === "agency" && <AiVideoAgency \/>/);
  assert.match(app, /path: "\/ai-video-ad-agency"/);
});

test("agency page requests use the shared form, so the Google Ads conversion still fires", () => {
  assert.match(page, /requestVideo\(\{ source: "agency_page" \}\)/);
  assert.match(page, /data-ga-event="whatsapp_click"/);
  assert.match(page, /data-ga-event="call_click"/);
});

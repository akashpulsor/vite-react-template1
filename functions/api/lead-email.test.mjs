import { test } from "node:test";
import assert from "node:assert/strict";
import { buildLeadEmail } from "./lead-email.js";

const record = {
  id: "abc-123",
  name: "Riya Shah",
  email: "riya@brand.in",
  phoneNumber: "+91 98765 43210",
  country: "India",
  youtubeHandle: "https://brand.in/serum",
  message: "30-second Reels ad for our new serum, Hindi + English.",
  createdAt: "2026-12-08T10:00:00.000Z",
  request: { referer: "https://dalaillama.in/?gclid=x" },
};

test("subject names the brand and phone so the inbox shows who to call", () => {
  assert.equal(buildLeadEmail(record).subject, "New video request: Riya Shah (+91 98765 43210)");
});

test("body carries every field the brand filled in", () => {
  const { text } = buildLeadEmail(record);
  for (const value of [record.email, record.phoneNumber, record.country, record.youtubeHandle, record.message, record.id]) {
    assert.ok(text.includes(value), `missing ${value}`);
  }
});

test("empty optional fields are left out instead of printed blank", () => {
  const { text } = buildLeadEmail({ ...record, message: "", selectedPackageTitle: "", request: {} });
  assert.ok(!text.includes("Details:"));
  assert.ok(!text.includes("Package:"));
  assert.ok(!text.includes("Came from:"));
});

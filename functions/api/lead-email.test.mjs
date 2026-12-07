import { test } from "node:test";
import assert from "node:assert/strict";
import { toWebhookLead } from "./lead-email.js";
import { notifyLead } from "./lead-notify.js";

const record = {
  id: "abc-123",
  name: "Riya Shah",
  email: "riya@brand.in",
  phoneNumber: "+91 98765 43210",
  country: "India",
  youtubeHandle: "https://brand.in/serum",
  message: "30-second Reels ad for our new serum.",
  createdAt: "2026-12-08T10:00:00.000Z",
  request: { referer: "https://dalaillama.in/?gclid=x" },
};

test("the form's link field reaches the backend as link", () => {
  const body = toWebhookLead(record);
  assert.equal(body.link, "https://brand.in/serum");
  assert.equal(body.referer, "https://dalaillama.in/?gclid=x");
  assert.equal(body.selectedPackage, "");
});

test("posts the lead with the shared secret and a current timestamp", async () => {
  let call;
  const ok = await notifyLead({ LANDING_LEAD_WEBHOOK_SECRET: "s3cret" }, record, async (url, init) => {
    call = { url, init };
    return { ok: true, status: 202 };
  });
  assert.equal(ok, true);
  assert.equal(call.url, "https://api.dalaillama.in/api/v1/webhooks/landing-leads");
  assert.equal(call.init.headers["x-webhook-secret"], "s3cret");
  assert.ok(Math.abs(Number(call.init.headers["x-webhook-timestamp"]) - Date.now() / 1000) < 5);
  assert.equal(JSON.parse(call.init.body).email, "riya@brand.in");
});

test("without the secret nothing is sent, and a refusal is reported, not thrown", async () => {
  assert.equal(await notifyLead({}, record, async () => assert.fail("must not call")), false);
  assert.equal(await notifyLead({ LANDING_LEAD_WEBHOOK_SECRET: "s" }, record, async () => ({ ok: false, status: 401 })), false);
});

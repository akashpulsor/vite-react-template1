// Hands a saved landing-page lead to tenant-service, which mails it to the owner over the
// outreach@dalaillama.in Hostinger mailbox. The Worker can't send that mail itself: Hostinger's
// SMTP sits behind Cloudflare, and Workers can't open sockets to Cloudflare addresses. Runs after
// the lead is already in KV, so a failure here never loses a lead; it is only logged.
import { toWebhookLead } from "./lead-email.js";

const DEFAULT_WEBHOOK_URL = "https://api.dalaillama.in/api/v1/webhooks/landing-leads";

export async function notifyLead(env, record, fetchImpl = fetch) {
  if (!env.LANDING_LEAD_WEBHOOK_SECRET) {
    console.warn("lead-notify: LANDING_LEAD_WEBHOOK_SECRET not set; lead not mailed", record.id);
    return false;
  }
  try {
    const response = await fetchImpl(env.LANDING_LEAD_WEBHOOK_URL || DEFAULT_WEBHOOK_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-webhook-secret": env.LANDING_LEAD_WEBHOOK_SECRET,
        "x-webhook-timestamp": String(Math.floor(Date.now() / 1000)),
      },
      body: JSON.stringify(toWebhookLead(record)),
    });
    if (!response.ok) {
      console.error("lead-notify: backend refused lead", record.id, response.status);
      return false;
    }
    return true;
  } catch (error) {
    console.error("lead-notify: backend unreachable", record.id, error instanceof Error ? error.message : String(error));
    return false;
  }
}

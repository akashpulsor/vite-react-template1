// Mails a new landing-page lead to the person who answers it, over the same Hostinger
// mailbox the backend sends outreach from. Runs after the lead is already in KV, so a
// mail failure never loses a lead; it is only logged.
import { WorkerMailer } from "worker-mailer";
import { buildLeadEmail } from "./lead-email.js";

export async function notifyLead(env, record) {
  if (!env.LEAD_NOTIFY_TO || !env.SMTP_USERNAME || !env.SMTP_PASSWORD) {
    console.warn("lead-notify: LEAD_NOTIFY_TO / SMTP_USERNAME / SMTP_PASSWORD not set; lead not mailed", record.id);
    return;
  }
  try {
    await WorkerMailer.send(
      {
        host: env.SMTP_HOST || "smtp.hostinger.com",
        port: Number(env.SMTP_PORT || 587),
        secure: false,
        startTls: true,
        credentials: { username: env.SMTP_USERNAME, password: env.SMTP_PASSWORD },
        authType: "plain",
      },
      {
        from: { name: "Dalai Llama leads", email: env.SMTP_USERNAME },
        to: env.LEAD_NOTIFY_TO,
        reply: { name: record.name, email: record.email },
        ...buildLeadEmail(record),
      }
    );
  } catch (error) {
    console.error("lead-notify: mail failed", record.id, error instanceof Error ? error.message : String(error));
  }
}

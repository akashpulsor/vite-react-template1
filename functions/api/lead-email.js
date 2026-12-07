// Plain-text mail for a new landing-page lead. Kept apart from lead-notify.js so it
// loads outside the Workers runtime (worker-mailer needs cloudflare:sockets).
export function buildLeadEmail(record) {
  const lines = [
    ["Name", record.name],
    ["Email", record.email],
    ["Phone", record.phoneNumber],
    ["Country", record.country],
    ["Product / link", record.youtubeHandle],
    ["Package", record.selectedPackageTitle && `${record.selectedPackageTitle} (${record.selectedPackagePrice} ${record.selectedPackageCurrency})`],
    ["Details", record.message],
    ["Received", record.createdAt],
    ["Came from", record.request?.referer],
  ].filter(([, value]) => value);

  return {
    subject: `New video request: ${record.name}${record.phoneNumber ? ` (${record.phoneNumber})` : ""}`,
    text: `${lines.map(([label, value]) => `${label}: ${value}`).join("\n")}\n\nReply to this mail to answer ${record.name} directly.\nLead id: ${record.id}`,
  };
}

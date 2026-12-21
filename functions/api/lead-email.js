// Shapes a stored KV lead into the body tenant-service's /api/v1/webhooks/landing-leads expects.
// The form's "Product idea or reference link" is stored as youtubeHandle; the backend calls it link.
export function toWebhookLead(record) {
  const pack = record.selectedPackageTitle
    ? `${record.selectedPackageTitle} (${record.selectedPackagePrice} ${record.selectedPackageCurrency})`.trim()
    : "";
  return {
    id: record.id,
    name: record.name,
    email: record.email || null, // phone-only leads carry no email; the backend accepts null
    phoneNumber: record.phoneNumber,
    country: record.country,
    link: record.youtubeHandle,
    message: record.message,
    selectedPackage: pack,
    referer: record.request?.referer || "",
    createdAt: record.createdAt,
  };
}

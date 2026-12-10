import { useState } from "react";
import { trackEvent, trackMetaEvent } from "../analytics.js";

const countries = [
  "India",
  "United States",
  "United Kingdom",
  "United Arab Emirates",
  "Canada",
  "Australia",
  "Other",
];

export default function LeadForm({ selectedPackage = null, requirePackage = false }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    country: "India",
    youtubeHandle: "",
    message: "",
    website: "",
  });
  const [state, setState] = useState({ status: "idle", message: "" });

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    if (requirePackage && !selectedPackage) {
      setState({ status: "error", message: "Choose a pack from the rate card before submitting details." });
      trackEvent("lead_submit_error", { event_category: "lead_form", error_type: "missing_package" });
      return;
    }
    setState({ status: "saving", message: "" });
    trackEvent("lead_submit_attempt", { event_category: "lead_form" });
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...form,
          selectedPackage,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.ok === false) {
        throw new Error(result.message || "Could not save interest.");
      }
      trackEvent("lead_form_submission", {
        form_id: "hero_lead_form",
        selected_package: selectedPackage?.code || "not_selected",
      });
      trackEvent("lead_submit_success", { event_category: "lead_form" });
      trackMetaEvent("Lead", { content_name: "Campaign interest form", selected_package: selectedPackage?.code || "not_selected" });
      setState({ status: "sent", message: "Thanks. We saved your campaign request." });
      setForm({ name: "", email: "", phoneNumber: "", country: "India", youtubeHandle: "", message: "", website: "" });
    } catch (error) {
      trackEvent("lead_submit_error", { event_category: "lead_form" });
      setState({
        status: "error",
        message: error instanceof Error ? error.message : "Could not save interest.",
      });
    }
  };

  const packageLines = selectedPackage
    ? `Selected pack: ${selectedPackage.title}\nQuoted wallet deduction: ${selectedPackage.price} / ${selectedPackage.unit}\n\n`
    : "Selected pack: Not selected yet\n\n";
  const mailto = `mailto:outreach@dalaillama.in?subject=${encodeURIComponent("Dalaillama campaign request")}&body=${encodeURIComponent(
    `${packageLines}Name: ${form.name}\nEmail: ${form.email}\nPhone: ${form.phoneNumber}\nCountry: ${form.country}\nLink: ${form.youtubeHandle}\n\n${form.message}`
  )}`;

  return (
    <form id="hero_lead_form" className="lead-form" onSubmit={submit} data-clarity-mask="true">
      <label className="hp-field" aria-hidden="true">
        <span>Website</span>
        <input value={form.website} onChange={(event) => update("website", event.target.value)} tabIndex={-1} autoComplete="off" />
      </label>
      {(requirePackage || selectedPackage) && (
        <div className="selected-pack-panel">
          <span>Selected pack</span>
          {selectedPackage ? (
            <>
              <strong>{selectedPackage.title}</strong>
              <small>{selectedPackage.price} / {selectedPackage.unit}</small>
              <p>{selectedPackage.summary}</p>
            </>
          ) : (
            <>
              <strong>Choose a pack above</strong>
              <small>Wallet-based production request</small>
              <p>Select Complete AI, Hybrid UGC Creator, or Managed Launch so the request reaches us with the right production path.</p>
            </>
          )}
        </div>
      )}
      <label>
        <span>Name</span>
        <input value={form.name} onChange={(event) => update("name", event.target.value)} type="text" autoComplete="name" required disabled={state.status === "saving"} />
      </label>
      <label>
        <span>Email</span>
        <input value={form.email} onChange={(event) => update("email", event.target.value)} type="email" autoComplete="email" required disabled={state.status === "saving"} />
      </label>
      <div className="form-grid">
        <label>
          <span>Phone number</span>
          <input value={form.phoneNumber} onChange={(event) => update("phoneNumber", event.target.value)} type="tel" autoComplete="tel" required disabled={state.status === "saving"} />
        </label>
        <label>
          <span>Country</span>
          <select value={form.country} onChange={(event) => update("country", event.target.value)} required disabled={state.status === "saving"}>
            {countries.map((country) => (
              <option key={country} value={country}>{country}</option>
            ))}
          </select>
        </label>
      </div>
      <label>
        <span>Product idea or reference link</span>
        <input value={form.youtubeHandle} onChange={(event) => update("youtubeHandle", event.target.value)} type="text" placeholder="Product page, landing page, competitor ad, Drive, or source URL" autoComplete="off" required disabled={state.status === "saving"} />
      </label>
      <label>
        <span>Campaign details</span>
        <textarea value={form.message} onChange={(event) => update("message", event.target.value)} rows={4} placeholder="Tell us the product, audience, offer, campaign goal, and any reference style. Example: 60-second ad for a skincare product targeting busy founders." disabled={state.status === "saving"} />
      </label>
      <div className="form-actions">
        <button
          type="submit"
          disabled={state.status === "saving"}
          data-ga-event="cta_click"
          data-ga-cta-location="access_section"
          data-ga-cta-text="Send campaign details"
        >
          {state.status === "saving" ? "Saving..." : "Send campaign details"}
        </button>
        <a href={mailto} data-ga-event="email_instead_click" data-ga-label="Lead form email instead">Email instead</a>
      </div>
      {state.message && <p className={`form-note ${state.status === "error" ? "form-error" : ""}`}>{state.message}</p>}
    </form>
  );
}

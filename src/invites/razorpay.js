// Razorpay checkout in the browser. The amount and order come from our server; this only opens
// the payment sheet and hands back Razorpay's proof, which the server verifies.
import { api } from "./inviteApi.js";
import { studioPaid, studioStep } from "./funnel.js";

const SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

function loadScript() {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = Object.assign(document.createElement("script"), { src: SCRIPT, async: true });
    s.onload = resolve;
    s.onerror = () => reject(new Error("Couldn't open the payment page. Check your internet and try again."));
    document.body.appendChild(s);
  });
}

/** Opens checkout for a server-made order. Resolves with our server's result once paid; resolves
 * null if the couple closed the sheet (we still ask the server, in case the money went through). */
export async function payWith(checkout) {
  studioStep("checkout_open", { value: Math.round(checkout.amountPaise || 0) / 100, currency: "INR" });
  await loadScript();
  const paid = (result) => {
    if (result) studioPaid({ paymentId: checkout.paymentId, amountPaise: checkout.amountPaise, description: checkout.description });
    else studioStep("checkout_closed");
    return result;
  };
  return new Promise((resolve, reject) => {
    const rzp = new window.Razorpay({
      key: checkout.keyId,
      order_id: checkout.orderId,
      amount: checkout.amountPaise,
      currency: "INR",
      name: "Dalaillama Invitations",
      description: checkout.description,
      prefill: { name: checkout.name || "", email: checkout.email || "", contact: checkout.phone || "" },
      theme: { color: "#7a1f4a" },
      handler: (r) => api.confirmPayment(checkout.paymentId, r.razorpay_payment_id, r.razorpay_signature).then(paid).then(resolve, reject),
      modal: {
        ondismiss: () => api.payment(checkout.paymentId).then((res) => resolve(paid(res.payment.status === "PAID" ? res : null)), () => resolve(paid(null))),
      },
    });
    // Razorpay shows the reason and lets them retry in the same sheet; we only count the failure.
    rzp.on("payment.failed", (r) => studioStep("payment_failed", { reason: r?.error?.reason || "unknown" }));
    rzp.open();
  });
}

import { useEffect, useState } from "react";
import InviteView from "./InviteView.jsx";
import { api } from "./inviteApi.js";
import "./invites.css";

// dalaillama.in/w/<link>[?g=<guest>]. The Worker sends links that makers published by hand
// straight on; every other /w/ link lands here and is read from the invitation studio.
const guestKey = (handle) => `inv_guest_${handle}`;

export default function InvitePage({ handle }) {
  const [invite, setInvite] = useState(null);
  const [error, setError] = useState(null);
  const params = new URLSearchParams(window.location.search);
  const [guestToken, setGuestToken] = useState(params.get("g") || localStorage.getItem(guestKey(handle)) || "");

  useEffect(() => {
    api.publicInvite(handle, guestToken)
      .then((data) => { setInvite(data); document.title = `${data.brideName} & ${data.groomName} | Wedding invitation`; })
      .catch((err) => setError(err));
  }, [handle]);

  async function onRsvp({ eventId, answer, headcount, name, phone }) {
    const result = await api.rsvp(handle, { guestToken: guestToken || null, name, phone, eventId, answer, headcount });
    if (result.guestToken && result.guestToken !== guestToken) {
      localStorage.setItem(guestKey(handle), result.guestToken);
      setGuestToken(result.guestToken);
    }
    return result;
  }

  if (error) {
    const ended = error.status === 410;
    return (
      <div className="inv-message">
        <h1>{ended ? "This invitation has ended" : "Invitation not found"}</h1>
        <p>{ended ? "Thank you for being part of the celebration." : "Please check the link you were sent."}</p>
        <a href="/invite-studio">Make your own invitation →</a>
      </div>
    );
  }
  if (!invite) return <div className="inv-message"><div className="inv-spinner" aria-label="Loading" /></div>;
  return <InviteView invite={invite} onRsvp={onRsvp} />;
}

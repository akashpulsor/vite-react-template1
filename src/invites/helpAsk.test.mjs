import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { normalizeWeddingRequest, validateWeddingRequest } from "../../functions/api/wedding-requests.js";

// HelpAsk.jsx is JSX; its two pure helpers are checked through the source and the server's own rules.
const source = readFileSync(new URL("./HelpAsk.jsx", import.meta.url), "utf8");
const bodySource = readFileSync(new URL("./HelpAskBody.js", import.meta.url), "utf8");

test("the help form asks for a WhatsApp number and posts a CALLBACK the server accepts", () => {
  assert.match(bodySource, /plan: "CALLBACK"/);
  assert.match(source, /fetch\("\/api\/wedding-requests"/);
  assert.match(source, /<input inputMode="tel".*setPhone.* required/);
  const body = { plan: "CALLBACK", phone: "98765 43210", name: "", message: "Left at: tab couple · Design: Shubh Aarambh", source: "invite_studio", website: "" };
  assert.deepEqual(validateWeddingRequest(normalizeWeddingRequest(body)), []);
});

test("help is offered once a session, when they look like leaving, and is always one tap away", () => {
  assert.match(source, /offer\("idle"\)/);
  assert.match(source, /offer\("exit"\)/);
  assert.match(source, /offer\("came_back"\)/);
  assert.match(source, /if \(flag\.get\(OFFERED_KEY\) \|\| flag\.get\(SENT_KEY\)\) return;/);
  assert.match(source, /className="st-help-fab"/);
  assert.match(source, /Talk to a professional/);
});

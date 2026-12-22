import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { REASONS, reasonLine, reasonOf } from "./exitReasons.js";
import { normalizeWeddingRequest, validateWeddingRequest } from "../../functions/api/wedding-requests.js";
import { callbackBody } from "./HelpAskBody.js";

test("Kharmas is one of the reasons, and every reason has a reply", () => {
  assert.ok(reasonOf("kharmas").label.includes("Kharmas"));
  for (const r of REASONS) {
    assert.match(r.key, /^[a-z_]+$/, "a GA event name part");
    assert.ok(r.reply.length > 20);
  }
  assert.equal(new Set(REASONS.map((r) => r.key)).size, REASONS.length);
});

test("an unknown reason adds nothing", () => {
  assert.equal(reasonLine("nope"), "");
  assert.equal(reasonLine(undefined), "");
});

test("the reason rides on the call-back request, which the server still accepts", () => {
  const body = callbackBody({ phone: "98765 43210", name: "", step: "tab_couple", design: "Shubh Aarambh", reason: "kharmas" });
  assert.match(body.message, /Holding back: Waiting for Kharmas/);
  assert.match(body.message, /Left at: tab couple/);
  assert.deepEqual(validateWeddingRequest(normalizeWeddingRequest(body)), []);
});

test("the pop-up asks the question and sends each answer as its own event", () => {
  const source = readFileSync(new URL("./HelpAsk.jsx", import.meta.url), "utf8");
  assert.match(source, /What's holding you back\?/);
  assert.match(source, /studioStep\(`exit_\$\{key\}`\)/);
});

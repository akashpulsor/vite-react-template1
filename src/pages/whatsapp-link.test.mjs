import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("./HireCreator.jsx", import.meta.url), "utf8");
const app = readFileSync(new URL("../App.jsx", import.meta.url), "utf8");

test("WhatsApp opens a chat with the business number and a ready opening line", () => {
  const line = page.match(/export const WHATSAPP_LINK = `(.+)`;/)[1];
  const url = new Function("return `" + line + "`;")();
  assert.equal(new URL(url).origin + new URL(url).pathname, "https://wa.me/919818972040");
  assert.match(new URL(url).searchParams.get("text"), /AI video ad/);
});

test("every WhatsApp button is tracked, so ad leads that start a chat are counted", () => {
  const buttons = (page + app).match(/href=\{WHATSAPP_LINK\}[^>]*/g);
  assert.ok(buttons.length >= 2);
  for (const button of buttons) assert.match(button, /data-ga-event="whatsapp_click"/);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("the prerender reads CRLF posts like the app does, so a Windows checkout keeps each post at its own slug", () => {
  const source = readFileSync(new URL("./prerender-blog.mjs", import.meta.url), "utf8");
  assert.match(source, /function parsePost\(source\) \{[^}]*source\.replace\(\/\\r\\n\/g, "\\n"\)/);
});

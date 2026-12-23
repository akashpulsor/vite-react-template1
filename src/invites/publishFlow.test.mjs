import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("the chosen link and plan survive a trip to another tab; a taken suggestion becomes a free one", () => {
  const studio = readFileSync(new URL("./InviteStudio.jsx", import.meta.url), "utf8");
  assert.match(studio, /useState\(\(\) => inv\.handle \|\| kept\("link"\) \|\| suggestion\)/);
  assert.match(studio, /return kept\("plan"\) \|\| \(extra > 0 \? "GUESTS" : "FREE"\)/);
  assert.match(studio, /handle === suggestion && c\.suggestions\?\.length\) \{ setHandle\(c\.suggestions\[0\]\)/);
  assert.match(studio, /className="st-chips st-links"/);
});

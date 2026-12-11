import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readdirSync, existsSync, utimesSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { keepOldAssets } from "./keep-old-assets.mjs";

const setup = () => {
  const root = mkdtempSync(join(tmpdir(), "assets-"));
  const distAssets = join(root, "dist");
  const archive = join(root, "archive");
  mkdirSync(distAssets);
  mkdirSync(archive);
  return { distAssets, archive };
};

test("a deploy still ships the previous build's CSS, so older Clarity recordings replay styled", () => {
  const { distAssets, archive } = setup();
  writeFileSync(join(archive, "index-OLD.css"), "old");
  writeFileSync(join(distAssets, "index-NEW.css"), "new");
  const result = keepOldAssets({ distAssets, archive });
  assert.deepEqual(readdirSync(distAssets).sort(), ["index-NEW.css", "index-OLD.css"]);
  assert.ok(existsSync(join(archive, "index-NEW.css")));
  assert.equal(result.restored, 1);
});

test("assets not shipped for longer than the retention window are dropped", () => {
  const { distAssets, archive } = setup();
  const now = Date.now();
  writeFileSync(join(archive, "index-ANCIENT.css"), "x");
  const fortyDaysAgo = (now - 40 * 86400000) / 1000;
  utimesSync(join(archive, "index-ANCIENT.css"), fortyDaysAgo, fortyDaysAgo);
  writeFileSync(join(distAssets, "index-NEW.css"), "new");
  const result = keepOldAssets({ distAssets, archive, now });
  assert.deepEqual(readdirSync(distAssets), ["index-NEW.css"]);
  assert.equal(result.pruned, 1);
});

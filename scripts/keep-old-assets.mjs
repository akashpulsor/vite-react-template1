// Keeps hashed files from earlier builds deployable, so Clarity recordings of sessions from before a
// deploy still replay with their CSS, JS and images. Clarity replays fetch assets from the live site at
// playback time; without this, every deploy deletes the old hashed files and the SPA fallback answers
// with index.html, so older recordings play back as unstyled text.
//
// After `vite build`: copy archived assets that the new build lacks into dist/assets, then archive the
// new build's assets. Archive entries older than RETENTION_DAYS (Clarity keeps recordings 30 days) are pruned.
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, utimesSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const RETENTION_DAYS = 35;

export function keepOldAssets({ distAssets, archive, now = Date.now(), retentionDays = RETENTION_DAYS }) {
  mkdirSync(archive, { recursive: true });
  const cutoff = now - retentionDays * 24 * 60 * 60 * 1000;
  const current = new Set(readdirSync(distAssets));
  let restored = 0;
  let pruned = 0;

  for (const name of readdirSync(archive)) {
    const archived = join(archive, name);
    if (statSync(archived).mtimeMs < cutoff) {
      rmSync(archived);
      pruned++;
    } else if (!current.has(name)) {
      copyFileSync(archived, join(distAssets, name));
      restored++;
    }
  }

  for (const name of current) {
    const target = join(archive, name);
    const seconds = now / 1000;
    if (!existsSync(target)) copyFileSync(join(distAssets, name), target);
    // Stamp with the time it was last shipped, so files still in use are never pruned.
    utimesSync(target, seconds, seconds);
  }

  return { restored, archived: current.size, pruned };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const result = keepOldAssets({ distAssets: join(root, "dist", "assets"), archive: join(root, ".asset-archive") });
  console.log(`Kept old assets: ${result.restored} restored from earlier builds, ${result.archived} archived, ${result.pruned} pruned.`);
}

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { HERO_VIDEO, SAMPLE_VIDEOS } from "./weddingVideos.js";

const file = (url) => new URL(`../../public${url.split("?")[0]}`, import.meta.url);

test("the samples row never repeats the hero film", () => {
  const path = (v) => v.src.split("?")[0];
  assert.ok(!SAMPLE_VIDEOS.some((v) => path(v) === path(HERO_VIDEO)));
  assert.equal(new Set(SAMPLE_VIDEOS.map(path)).size, SAMPLE_VIDEOS.length);
});

test("every video and poster exists and stays light enough for phones", () => {
  for (const v of [HERO_VIDEO, ...SAMPLE_VIDEOS]) {
    assert.ok(existsSync(file(v.src)), v.src);
    assert.ok(existsSync(file(v.poster)), v.poster);
    assert.ok(statSync(file(v.src)).size < 2.5 * 1024 * 1024, `${v.src} is over 2.5 MB`);
    assert.ok(statSync(file(v.poster)).size < 120 * 1024, `${v.poster} is over 120 KB`);
  }
});

test("sample videos keep their 9:16 shape, so the card's text is never cropped at the sides", async () => {
  const { readFileSync } = await import("node:fs");
  const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
  assert.match(css, /\.wedding-video \.wedding-phone video \{ height: auto; aspect-ratio: 9 \/ 16; object-fit: contain; \}/);
});

test("every sample video on the wedding page has music, not a silent or missing track", async () => {
  const { spawnSync } = await import("node:child_process");
  for (const video of [HERO_VIDEO, ...SAMPLE_VIDEOS]) {
    const file = new URL(`../../public${video.src.split("?")[0]}`, import.meta.url);
    // ffmpeg reports the loudness on stderr.
    const out = spawnSync("ffmpeg", ["-i", file.pathname.replace(/^\/([A-Z]:)/, "$1"), "-af", "volumedetect", "-f", "null", "-"], { encoding: "utf8" }).stderr;
    const mean = Number((/mean_volume: (-?[\d.]+) dB/.exec(out) || [])[1]);
    assert.ok(mean > -40, `${video.src} sounds silent (${mean} dB)`);
  }
});

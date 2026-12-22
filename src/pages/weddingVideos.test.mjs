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

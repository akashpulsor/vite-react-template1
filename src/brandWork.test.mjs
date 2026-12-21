import { test } from "node:test";
import assert from "node:assert/strict";
import { brandWork, isBrandWork } from "./brandWork.js";

const film = (title, industry = "BEAUTY", tag = "Creator film") => ({ title, industry, tag });

test("brand pages show finished brand ads only", () => {
  assert.equal(isBrandWork(film("Earbuds product visuals", "TECH")), true);
  assert.equal(isBrandWork(film("Beverage visuals", "FOOD_AND_BEVERAGE")), true);
});

test("weddings, file-named films, maker-named films and other companies' ads are left out", () => {
  assert.equal(isBrandWork(film("Wedding digital invite", "OTHER")), false);
  assert.equal(isBrandWork(film("1000114067", "TECH")), false);
  assert.equal(isBrandWork(film("IMG_2041.mp4", "TECH")), false);
  assert.equal(isBrandWork(film("A film by Akash", "TECH")), false);
  assert.equal(isBrandWork(film("Electric SUV ad, sustainable luxury", "AUTOMOTIVE", "Inspiration")), false);
  assert.deepEqual(brandWork([film("Lipgloss product ad"), film("1000114067")]).map((f) => f.title), ["Lipgloss product ad"]);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  slugFromNames, slugProblem, candidateSlugs, targetProblem, makerForKey,
  onInviteCheck, onInvitePublish, onInviteVisit, onPublishPage,
} from "./invite-links.js";

const fakeKv = () => {
  const store = new Map();
  return { store, get: async (k) => store.get(k) ?? null, put: async (k, v) => { store.set(k, v); } };
};
const env = (kv = fakeKv()) => ({ LEADS_KV: kv, INVITE_MAKER_KEYS: "rohilla:rk-123,other:ok-456" });
const post = (body, makerKey = "rk-123") => new Request("https://dalaillama.in/api/invite-links", {
  method: "POST", headers: { "content-type": "application/json", "x-maker-key": makerKey }, body: JSON.stringify(body),
});

test("couple names become a weds slug", () => {
  assert.equal(slugFromNames("Priya & Rahul"), "priya-weds-rahul");
  assert.equal(slugFromNames("Anjali and Vikram Singh"), "anjali-weds-vikram-singh");
  assert.equal(slugFromNames("  Zoë   weds  José "), "zoe-weds-jose");
});

test("slug rules: length, characters, reserved words", () => {
  assert.equal(slugProblem("priya-weds-rahul"), "");
  assert.match(slugProblem("ab"), /at least 3/);
  assert.match(slugProblem("priya--rahul"), /single hyphens/);
  assert.match(slugProblem("publish"), /reserved/);
});

test("clash alternatives follow the agreed order: year, city, swapped, random", () => {
  const list = candidateSlugs("priya-weds-rahul", { year: "2027", city: "Jaipur", random: () => "k7m" });
  assert.deepEqual(list, ["priya-weds-rahul", "priya-weds-rahul-2027", "priya-weds-rahul-jaipur", "rahul-weds-priya", "priya-weds-rahul-k7m"]);
});

test("only https targets outside /w/ are accepted", () => {
  assert.equal(targetProblem("https://example.com/invite"), "");
  assert.match(targetProblem("http://example.com"), /https/);
  assert.match(targetProblem("javascript:alert(1)"), /https/);
  assert.match(targetProblem("https://dalaillama.in/w/other"), /already/);
});

test("maker keys map to names; a wrong or empty key maps to nobody", () => {
  assert.equal(makerForKey("rohilla:rk-123,other:ok-456", "rk-123"), "rohilla");
  assert.equal(makerForKey("rohilla:rk-123", "nope"), "");
  assert.equal(makerForKey("rohilla:rk-123", ""), "");
  assert.equal(makerForKey("", "rk-123"), "");
});

test("publishing needs a valid maker key", async () => {
  const res = await onInvitePublish({ request: post({ slug: "priya-weds-rahul", target: "https://x.com/i" }, "bad"), env: env() });
  assert.equal(res.status, 401);
});

test("publish creates the link, and a guest visit redirects to the invitation", async () => {
  const e = env();
  const res = await onInvitePublish({ request: post({ slug: "priya-weds-rahul", target: "https://x.com/i", coupleNames: "Priya & Rahul" }), env: e });
  assert.equal(res.status, 201);
  assert.equal((await res.json()).url, "https://dalaillama.in/w/priya-weds-rahul");
  const visit = await onInviteVisit({ env: e, slug: "priya-weds-rahul" });
  assert.equal(visit.status, 302);
  assert.equal(visit.headers.get("location"), "https://x.com/i");
  assert.equal(visit.headers.get("x-robots-tag"), "noindex");
});

test("another maker can't take a used name and gets free alternatives", async () => {
  const e = env();
  await onInvitePublish({ request: post({ slug: "priya-weds-rahul", target: "https://x.com/i" }), env: e });
  const res = await onInvitePublish({ request: post({ slug: "priya-weds-rahul", target: "https://y.com/j", year: "2027" }, "ok-456"), env: e });
  assert.equal(res.status, 409);
  const body = await res.json();
  assert.equal(body.suggestions[0], "priya-weds-rahul-2027");
  assert.ok(!body.suggestions.includes("priya-weds-rahul"));
});

test("the same maker can fix the target of her own link", async () => {
  const e = env();
  await onInvitePublish({ request: post({ slug: "priya-weds-rahul", target: "https://x.com/i" }), env: e });
  const res = await onInvitePublish({ request: post({ slug: "priya-weds-rahul", target: "https://x.com/v2" }), env: e });
  assert.equal(res.status, 200);
  assert.equal((await res.json()).updated, true);
  const visit = await onInviteVisit({ env: e, slug: "priya-weds-rahul" });
  assert.equal(visit.headers.get("location"), "https://x.com/v2");
});

test("an ended invitation is never reused, and its link says it has ended", async () => {
  const e = env();
  e.LEADS_KV.store.set("invite:old-couple", JSON.stringify({ target: "https://x.com", maker: "rohilla", status: "ended" }));
  const res = await onInvitePublish({ request: post({ slug: "old-couple", target: "https://x.com/new" }), env: e });
  assert.equal(res.status, 409);
  const visit = await onInviteVisit({ env: e, slug: "old-couple" });
  assert.equal(visit.status, 410);
  assert.match(await visit.text(), /has ended/);
});

test("check reports availability with suggestions; unknown links are 404", async () => {
  const e = env();
  await onInvitePublish({ request: post({ slug: "priya-weds-rahul", target: "https://x.com/i" }), env: e });
  const check = await onInviteCheck({ request: post({ coupleNames: "Priya & Rahul", city: "Jaipur" }), env: e });
  const body = await check.json();
  assert.equal(body.available, false);
  assert.equal(body.suggestions[0], "priya-weds-rahul-jaipur");
  assert.equal((await onInviteVisit({ env: e, slug: "nobody-here" })).status, 404);
});

test("the publish page is noindex and never embeds a key", async () => {
  const res = onPublishPage();
  assert.equal(res.headers.get("x-robots-tag"), "noindex");
  const html = await res.text();
  assert.match(html, /x-maker-key/);
  assert.doesNotMatch(html, /rk-123/);
});

test("worker routes /w/* before the static site", async () => {
  const { readFileSync } = await import("node:fs");
  const toml = readFileSync(new URL("../../wrangler.toml", import.meta.url), "utf8");
  assert.match(toml, /run_worker_first = \["\/api\/\*", "\/w\/\*"[,\]]/);
  const worker = readFileSync(new URL("../../src/worker.js", import.meta.url), "utf8");
  assert.match(worker, /onInviteVisit/);
});

test("a link no maker published is handed to the studio's page; maker links still redirect", async () => {
  const e = env();
  await onInvitePublish({ request: post({ slug: "priya-weds-rahul", target: "https://x.com/i" }), env: e });
  const app = new Response("<html>app</html>", { status: 200 });
  const studio = await onInviteVisit({ env: e, slug: "neha-weds-arjun", fallback: () => app });
  assert.equal(studio, app);
  const maker = await onInviteVisit({ env: e, slug: "priya-weds-rahul", fallback: () => app });
  assert.equal(maker.status, 302);
  e.LEADS_KV.store.set("invite:old-couple", JSON.stringify({ target: "https://x.com", maker: "rohilla", status: "ended" }));
  assert.equal((await onInviteVisit({ env: e, slug: "old-couple", fallback: () => app })).status, 410);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (f) => readFileSync(new URL(f, import.meta.url), "utf8");

test("the card video comes with the video plans: a draft chooses one at Publish, a card on a plan steps up", () => {
  const studio = read("./InviteStudio.jsx");
  assert.match(studio, /\["cardvideo", "Card as video"\]/);
  const editor = read("./CardVideoTab.jsx");
  assert.match(editor, /api\.checkout\(inv\.id, "UPGRADE", "VIDEO"\)/);
  assert.match(editor, /sessionStorage\.setItem\(WANT_VIDEO_KEY, "1"\);\s*\} catch[^}]*\}\s*goTo\("publish"\)/);
  assert.doesNotMatch(editor, /"CARD_VIDEO"/);
  assert.match(editor, /mark=\{video\.paid \? null : "Preview"\}/); // previewed free, marked until it's on a video plan
});

test("the recording page is routed, and plays only by token", () => {
  assert.match(read("../App.jsx"), /\/\^\\\/w\\\/\(_render\|\[a-z0-9-\]\+\)/);
  const page = read("./InvitePage.jsx");
  assert.match(page, /if \(handle === "_render"\) return <RecordingCard \/>/);
  assert.match(page, /api\.renderInvite\(/);
  assert.match(read("./inviteApi.js"), /renderInvite: \(token\) => call\(`\/render\/\$\{encodeURIComponent\(token\)\}`, \{ auth: false \}\)/);
});

test("a recording hides the card's music button: the song is mixed in afterwards", () => {
  assert.match(read("./InviteView.jsx"), /invite\.music\?\.url && !recording && <CardMusic/);
});

test("the video tab only points to the Music tab for the song; it never asks for an upload", async () => {
  const { readFileSync } = await import("node:fs");
  const tab = readFileSync(new URL("./CardVideoTab.jsx", import.meta.url), "utf8");
  assert.match(tab, /Open the Music tab/);
  assert.doesNotMatch(tab, /Upload your own|Add a song/);
});

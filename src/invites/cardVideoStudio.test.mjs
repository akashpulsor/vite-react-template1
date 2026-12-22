import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (f) => readFileSync(new URL(f, import.meta.url), "utf8");

test("the publish step offers the card as a video, and the editor pays with its own purpose", () => {
  const studio = read("./InviteStudio.jsx");
  assert.match(studio, /\["cardvideo", "Card as video"\]/);
  assert.match(studio, /tab === "publish" && inv\.ownerAccountId === account\.id && <GetVideo/);
  const editor = read("./CardVideoTab.jsx");
  assert.match(editor, /api\.checkout\(inv\.id, "CARD_VIDEO"\)/);
  assert.match(editor, /mark=\{video\.paid \? null :/); // the preview is marked until paid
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

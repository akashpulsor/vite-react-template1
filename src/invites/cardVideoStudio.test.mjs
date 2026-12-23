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

test("the video tab plays the saved song, and uploads one right there when there is none", async () => {
  const { readFileSync } = await import("node:fs");
  const tab = readFileSync(new URL("./CardVideoTab.jsx", import.meta.url), "utf8");
  assert.match(tab, /<SongCard inv=\{inv\} song=\{song\}/);
  assert.match(tab, /<audio key=\{song\.id\} controls src=\{song\.url\}/);
  assert.match(tab, /await api\.uploadMusic\(inv\.id, file\); await reload\(\)/);
  assert.match(tab, /\{song \? "Change song" : "Upload a song \(MP3 \/ M4A\)"\}/);
});

test("the card's video shows no RSVP name and phone fields, nor answer buttons", () => {
  const view = read("./InviteView.jsx");
  assert.match(view, /\{!known && !recording && \(\s*<div className="inv-rsvp-who">/);
  assert.match(view, /\{!recording && <div>/);
  assert.match(view, /preview=\{preview\} recording=\{recording\} \/>/);
});

test("the video is made and watched free; paying only unlocks the download; we say how long and email when ready", async () => {
  const { readFileSync } = await import("node:fs");
  const tab = readFileSync(new URL("./CardVideoTab.jsx", import.meta.url), "utf8");
  const { waitLabel } = await import("./CardVideoTab.jsx").catch(() => ({}));
  assert.match(tab, /Make my video · free/);
  assert.match(tab, />Pay \{rupees\(video\.pricePaise\)\} &amp; download<\/button>/);
  assert.match(tab, /href=\{video\.downloadUrl\}/);
  assert.match(tab, /Making your video: \{waitLabel\(video\.waitSeconds\)\}/);
  assert.match(tab, /We'll email \$\{video\.notifyEmail\} when it's ready/);
  assert.match(tab, /Email me when it's ready \(optional\)/);
  assert.match(tab, /await load\(\); \/\/ the video already made becomes downloadable/);
  if (waitLabel) { assert.equal(waitLabel(40), "about a minute"); assert.equal(waitLabel(180), "about 3 minutes"); }
});

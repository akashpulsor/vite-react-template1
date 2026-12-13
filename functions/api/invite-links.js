// Wedding invitation links: dalaillama.in/w/<slug>. A maker (e.g. Rohilla) builds the invitation
// with her own tools, hosts it wherever she likes, and publishes it here under the couple's
// name. Guests only ever see our link, so the customer stays ours even if the maker or host
// changes. Links live in KV as invite:<slug>; a slug is never reused for another couple.
//
// Makers sign in with a personal key: the secret INVITE_MAKER_KEYS holds "name:key,name:key".

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MIN_SLUG = 3;
const MAX_SLUG = 48;
const RESERVED = new Set([
  "publish", "admin", "api", "p", "preview", "login", "edit", "new", "help", "test",
  "dalaillama", "dalai", "llama", "www", "assets", "static",
]);

const key = (slug) => `invite:${slug}`;
const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
});

/** "Priya & Rahul" -> "priya-weds-rahul"; anything outside a-z/0-9 becomes a hyphen. */
export function slugFromNames(names = "") {
  const parts = String(names)
    .toLowerCase()
    .split(/\s*(?:&|\+|\band\b|\bweds\b|\bwith\b|,)\s*/)
    .map(toSlug)
    .filter(Boolean);
  if (parts.length >= 2) return toSlug(`${parts[0]}-weds-${parts[1]}`);
  return toSlug(parts[0] || "");
}

export function toSlug(text = "") {
  return String(text)
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX_SLUG)
    .replace(/-+$/g, "");
}

/** Returns an error message, or "" when the slug may be used. */
export function slugProblem(slug) {
  if (!slug || slug.length < MIN_SLUG) return `The link name needs at least ${MIN_SLUG} letters.`;
  if (slug.length > MAX_SLUG) return `The link name can have at most ${MAX_SLUG} characters.`;
  if (!SLUG_PATTERN.test(slug)) return "Use only a-z, 0-9 and single hyphens.";
  if (RESERVED.has(slug)) return "That link name is reserved.";
  return "";
}

/** Alternatives in the agreed order: year, city, swapped names, then 3 random characters. */
export function candidateSlugs(base, { year = "", city = "", random = randomSuffix } = {}) {
  const swapped = base.includes("-weds-") ? base.split("-weds-").reverse().join("-weds-") : "";
  return [
    base,
    year && `${base}-${toSlug(year)}`,
    city && `${base}-${toSlug(city)}`,
    swapped,
    `${base}-${random()}`,
    `${base}-${random()}`,
  ].map((slug) => toSlug(slug || "")).filter((slug, index, all) => slug && !slugProblem(slug) && all.indexOf(slug) === index);
}

function randomSuffix() {
  const letters = "abcdefghjkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(3));
  return Array.from(bytes, (b) => letters[b % letters.length]).join("");
}

/** Only https pages may be linked, and never back into /w/ (no loops). */
export function targetProblem(target) {
  let url;
  try {
    url = new URL(String(target || "").trim());
  } catch {
    return "Paste the full link of the finished invitation (starting with https://).";
  }
  if (url.protocol !== "https:") return "The invitation link must start with https://.";
  if (url.hostname.endsWith("dalaillama.in") && url.pathname.startsWith("/w/")) return "That is already a Dalaillama invitation link.";
  return "";
}

/** "rohilla:abc,other:def" -> the maker's name for a given key, or "". */
export function makerForKey(makerKeys = "", given = "") {
  const offered = String(given || "").trim();
  if (!offered) return "";
  for (const pair of String(makerKeys).split(",")) {
    const at = pair.indexOf(":");
    if (at < 1) continue;
    const name = pair.slice(0, at).trim();
    const secret = pair.slice(at + 1).trim();
    if (secret && sameText(secret, offered)) return name;
  }
  return "";
}

function sameText(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function freeSuggestions(kv, base, hints) {
  const free = [];
  for (const slug of candidateSlugs(base, hints)) {
    if (!(await kv.get(key(slug)))) free.push(slug);
    if (free.length === 3) break;
  }
  return free;
}

/** POST /api/invite-links/check {slug?, coupleNames?, year?, city?} (maker key required). */
export async function onInviteCheck({ request, env }) {
  const maker = makerForKey(env.INVITE_MAKER_KEYS, request.headers.get("x-maker-key"));
  if (!maker) return json({ ok: false, message: "That maker key isn't right." }, 401);
  const body = await request.json().catch(() => ({}));
  const slug = toSlug(body.slug) || slugFromNames(body.coupleNames);
  const problem = slugProblem(slug);
  if (problem) return json({ ok: false, message: problem }, 400);
  const taken = Boolean(await env.LEADS_KV.get(key(slug)));
  const suggestions = taken ? await freeSuggestions(env.LEADS_KV, slug, body) : [];
  return json({ ok: true, slug, available: !taken, suggestions });
}

/** POST /api/invite-links {slug, target, coupleNames?} creates a link; 409 with suggestions if taken. */
export async function onInvitePublish({ request, env }) {
  const maker = makerForKey(env.INVITE_MAKER_KEYS, request.headers.get("x-maker-key"));
  if (!maker) return json({ ok: false, message: "That maker key isn't right." }, 401);
  const body = await request.json().catch(() => ({}));
  const slug = toSlug(body.slug);
  const problem = slugProblem(slug) || targetProblem(body.target);
  if (problem) return json({ ok: false, message: problem }, 400);

  const existing = JSON.parse((await env.LEADS_KV.get(key(slug))) || "null");
  if (existing && existing.maker !== maker) {
    return json({ ok: false, message: "That link name is taken.", suggestions: await freeSuggestions(env.LEADS_KV, slug, body) }, 409);
  }
  if (existing && existing.status === "ended") {
    return json({ ok: false, message: "That invitation has ended and its link can't be reused.", suggestions: await freeSuggestions(env.LEADS_KV, slug, body) }, 409);
  }

  const now = new Date().toISOString();
  const record = {
    target: new URL(String(body.target).trim()).toString(),
    maker,
    coupleNames: String(body.coupleNames || existing?.coupleNames || "").trim().slice(0, 160),
    status: "live",
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };
  await env.LEADS_KV.put(key(slug), JSON.stringify(record), { metadata: { maker, coupleNames: record.coupleNames, createdAt: record.createdAt } });
  return json({ ok: true, slug, url: `https://dalaillama.in/w/${slug}`, updated: Boolean(existing) }, existing ? 200 : 201);
}

/** GET /w/<slug>: send guests to the invitation, or say it has ended. */
export async function onInviteVisit({ env, slug, fallback }) {
  const record = JSON.parse((await env.LEADS_KV.get(key(toSlug(slug)))) || "null");
  // Not a maker-published link: the invitation studio's page renders it (or says not found).
  if (!record && fallback) return fallback();
  if (record?.status === "live" && !targetProblem(record.target)) {
    return new Response(null, {
      status: 302,
      headers: { location: record.target, "cache-control": "no-store", "x-robots-tag": "noindex" },
    });
  }
  const ended = record?.status === "ended";
  return new Response(messagePage(
    ended ? "This invitation has ended" : "Invitation not found",
    ended ? "Thank you for being part of the celebration." : "Please check the link you were sent.",
  ), { status: ended ? 410 : 404, headers: htmlHeaders() });
}

function htmlHeaders() {
  return { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" };
}

function messagePage(title, body) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0a12;color:#f4f1ff;font-family:system-ui,sans-serif;text-align:center;padding:24px}h1{font-size:1.6rem;margin:0 0 8px}p{color:#bdb6d6;margin:0}</style></head>
<body><main><h1>${title}</h1><p>${body}</p></main></body></html>`;
}

/** GET /w/publish: the maker's page. Plain HTML; the key stays in this browser only. */
export function onPublishPage() {
  return new Response(PUBLISH_PAGE, { status: 200, headers: htmlHeaders() });
}

const PUBLISH_PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Publish an invitation | Dalaillama</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#0b0a12;color:#f4f1ff;font-family:system-ui,sans-serif;padding:24px}
main{max-width:520px;margin:0 auto}h1{font-size:1.5rem}label{display:block;margin:14px 0 4px;font-weight:600}
input{width:100%;padding:12px;border-radius:10px;border:1px solid #3b3557;background:#15121f;color:#fff;font-size:1rem}
button{margin-top:16px;padding:12px 18px;border:0;border-radius:10px;background:#6d3df5;color:#fff;font-weight:700;font-size:1rem;cursor:pointer}
.small{color:#bdb6d6;font-size:.9rem}.msg{margin-top:16px;padding:12px;border-radius:10px;background:#1c1830}.ok{border:1px solid #2fbf71}.err{border:1px solid #e5484d}
.chip{display:inline-block;margin:6px 6px 0 0;padding:6px 10px;border-radius:999px;background:#2a2442;color:#fff;cursor:pointer;border:0;font-size:.9rem}
a{color:#a98bff}
</style></head><body><main>
<h1>Publish a wedding invitation</h1>
<p class="small">Paste the link of the finished invitation. Guests will open it from <b>dalaillama.in/w/&lt;name&gt;</b>.</p>
<label for="key">Your maker key</label><input id="key" type="password" autocomplete="off">
<label for="names">Couple's names</label><input id="names" placeholder="Priya & Rahul">
<label for="year">Wedding year and city (used only if the name is taken)</label>
<div style="display:flex;gap:8px"><input id="year" placeholder="2027"><input id="city" placeholder="Jaipur"></div>
<label for="slug">Link name</label><input id="slug" placeholder="priya-weds-rahul">
<p class="small" id="preview"></p>
<label for="target">Finished invitation link (https://...)</label><input id="target" placeholder="https://...">
<button id="check" type="button">Check name</button> <button id="publish" type="button">Publish</button>
<div id="out"></div>
</main><script>
const $=(id)=>document.getElementById(id);
$("key").value=localStorage.getItem("dl_maker_key")||"";
const slugify=(t)=>t.normalize("NFKD").replace(/[\\u0300-\\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,48);
const fromNames=(n)=>{const p=n.toLowerCase().split(/\\s*(?:&|\\+|\\band\\b|\\bweds\\b|\\bwith\\b|,)\\s*/).map(slugify).filter(Boolean);return p.length>=2?slugify(p[0]+"-weds-"+p[1]):slugify(p[0]||"")};
const show=()=>{$("preview").textContent=$("slug").value?"Link: dalaillama.in/w/"+slugify($("slug").value):""};
$("names").addEventListener("input",()=>{$("slug").value=fromNames($("names").value);show()});
$("slug").addEventListener("input",show);
const out=(html,cls)=>{$("out").innerHTML='<div class="msg '+cls+'">'+html+'</div>'};
const esc=(t)=>String(t).replace(/[&<>"]/g,(c)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const chips=(list)=>list&&list.length?'<br>Free names: '+list.map((s)=>'<button class="chip" data-slug="'+esc(s)+'">'+esc(s)+'</button>').join(""):"";
$("out").addEventListener("click",(e)=>{const s=e.target.dataset&&e.target.dataset.slug;if(s){$("slug").value=s;show()}});
async function call(path,body){localStorage.setItem("dl_maker_key",$("key").value.trim());
 const r=await fetch(path,{method:"POST",headers:{"content-type":"application/json","x-maker-key":$("key").value.trim()},body:JSON.stringify(body)});
 return [r.status,await r.json().catch(()=>({message:"Something went wrong."}))]}
$("check").onclick=async()=>{const [s,d]=await call("/api/invite-links/check",{slug:$("slug").value,coupleNames:$("names").value,year:$("year").value,city:$("city").value});
 if(s!==200)return out(esc(d.message),"err");$("slug").value=d.slug;show();
 d.available?out("<b>"+esc(d.slug)+"</b> is free.","ok"):out("<b>"+esc(d.slug)+"</b> is taken."+chips(d.suggestions),"err")};
$("publish").onclick=async()=>{const [s,d]=await call("/api/invite-links",{slug:$("slug").value,target:$("target").value,coupleNames:$("names").value,year:$("year").value,city:$("city").value});
 if(s===200||s===201)return out((d.updated?"Updated: ":"Published: ")+'<a href="'+esc(d.url)+'" target="_blank" rel="noopener">'+esc(d.url)+'</a><br>Send this link to the couple.',"ok");
 out(esc(d.message)+chips(d.suggestions),"err")};
show();
</script></body></html>`;

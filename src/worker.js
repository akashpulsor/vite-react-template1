import { onRequestGet, onRequestOptions, onRequestPost } from "../functions/api/leads.js";
import { onFailedRequestPost } from "../functions/api/failed-requests.js";
import { onWeddingRequestPost } from "../functions/api/wedding-requests.js";
import { onWaitlistPost } from "../functions/api/waitlist.js";
import { onInviteCheck, onInvitePublish, onInviteVisit, onPublishPage } from "../functions/api/invite-links.js";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // www.dalaillama.in has no site of its own; send it to the apex.
    if (url.hostname === "www.dalaillama.in") {
      url.hostname = "dalaillama.in";
      return Response.redirect(url.toString(), 301);
    }

    // A post renamed after it went live keeps its old address working.
    if (url.pathname === "/blog/ai-bridal-video") {
      url.pathname = "/blog/ai-wedding-video";
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname === "/api/leads") {
      const context = { request, env, params: {}, waitUntil: ctx.waitUntil.bind(ctx) };

      if (request.method === "OPTIONS") return onRequestOptions(context);
      if (request.method === "POST") return onRequestPost(context);
      if (request.method === "GET") return onRequestGet(context);

      return new Response(JSON.stringify({ ok: false, message: "Method not allowed." }), {
        status: 405,
        headers: { "content-type": "application/json; charset=utf-8" },
      });
    }

    if (url.pathname === "/api/failed-requests" && request.method === "POST") {
      return onFailedRequestPost({ request, env, waitUntil: ctx.waitUntil.bind(ctx) });
    }

    if (url.pathname === "/api/wedding-requests" && request.method === "POST") {
      return onWeddingRequestPost({ request, env, waitUntil: ctx.waitUntil.bind(ctx) });
    }

    if (url.pathname === "/api/waitlist" && request.method === "POST") {
      return onWaitlistPost({ request, env, waitUntil: ctx.waitUntil.bind(ctx) });
    }

    if (url.pathname === "/api/invite-links/check" && request.method === "POST") {
      return onInviteCheck({ request, env });
    }

    if (url.pathname === "/api/invite-links" && request.method === "POST") {
      return onInvitePublish({ request, env });
    }

    // Wedding invitation links: /w/publish is the maker's page, /w/<slug> sends guests on.
    const invite = url.pathname.match(/^\/w\/([^/]+)\/?$/);
    if (invite && request.method === "GET") {
      return invite[1] === "publish" ? onPublishPage() : onInviteVisit({ env, slug: invite[1], fallback: () => env.ASSETS.fetch(new Request(new URL("/invite-studio", request.url), request)) });
    }

    if (url.pathname === "/api/country") {
      if (request.method === "OPTIONS") {
        return new Response(null, { status: 204, headers: countryHeaders() });
      }
      if (request.method !== "GET") {
        return new Response(JSON.stringify({ ok: false, message: "Method not allowed." }), {
          status: 405,
          headers: countryHeaders(),
        });
      }

      const country = countryFromRequest(request);
      return new Response(JSON.stringify({
        ok: true,
        country,
        currency: country === "IN" ? "INR" : "USD",
      }), {
        status: 200,
        headers: countryHeaders(),
      });
    }

    return env.ASSETS.fetch(request);
  },
};

function countryFromRequest(request) {
  const candidates = [
    request.cf?.country,
    request.headers.get("cf-ipcountry"),
    request.headers.get("x-vercel-ip-country"),
    request.headers.get("x-country-code"),
  ];
  const country = candidates
    .map((value) => String(value || "").trim().toUpperCase())
    .find((value) => /^[A-Z]{2}$/.test(value));
  return country || "US";
}

function countryHeaders() {
  return {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "private, max-age=300",
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET, OPTIONS",
    "access-control-allow-headers": "content-type, accept",
  };
}

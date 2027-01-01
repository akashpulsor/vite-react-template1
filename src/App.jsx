import { Suspense, lazy, useEffect } from "react";
import { trackPageView } from "./analytics.js";
import Home from "./pages/Home.jsx";
import HireCreator, { WHATSAPP_LINK } from "./pages/HireCreator.jsx";
import AiVideoAgency, { AGENCY_WHATSAPP_LINK } from "./pages/AiVideoAgency.jsx";
import WeddingInvite, { WEDDING_PRICE, WEDDING_VIDEO_PRICE, WEDDING_WHATSAPP_LINK } from "./pages/WeddingInvite.jsx";
import { INVITE_SIGN_IN_URL } from "./invites/links.js";
import Blog from "./pages/Blog.jsx";
import BlogPost from "./pages/BlogPost.jsx";
import ShortVideoEditor from "./pages/ShortVideoEditor.jsx";
import { FREE_MAKER_SEO } from "./freeMaker.js";
import ShortsClipper from "./pages/ShortsClipper.jsx";
import { CLIPPER_PATH, CLIPPER_SEO } from "./clipper.js";
import VideoRepurposing from "./pages/VideoRepurposing.jsx";
import WeddingVideoGuide from "./pages/WeddingVideoGuide.jsx";
import BridalFilm from "./pages/BridalFilm.jsx";
import { HERO_VIDEO } from "./pages/weddingVideos.js";
import { BRIDAL_FILM_PATH, BRIDAL_FILM_SEO } from "./bridalFilm.js";
import { getWeddingVideoGuide, weddingVideoGuidePath, weddingVideoGuideStructuredData, SAMPLE_FILM } from "./weddingVideoGuides.js";
import BrandLogo from "./components/BrandLogo.jsx";
import { getPostBySlug } from "./posts/index.js";

// Invitation studio and guest pages: full-screen, loaded only on their own routes.
const InviteStudio = lazy(() => import("./invites/InviteStudio.jsx"));
const InvitePage = lazy(() => import("./invites/InvitePage.jsx"));
import { getVideoRepurposingPage, videoRepurposingHub } from "./videoRepurposingPages.js";

const SITE_URL = "https://dalaillama.in";
const HOME_TITLE = "Dalaillama | AI Video Ads Made by Creators Who Fit Your Brand";
const SHORT_VIDEO_EDITOR_TITLE = "Short Video Editor for Reels & YouTube Shorts | Dalaillama";
const VIDEO_REPURPOSING_TITLE = "Video Repurposing Service for Shorts | Dalaillama";
const BLOG_TITLE = "AI Video Ads Guides for Brands, Agencies and Creators | Dalaillama";
const DEFAULT_DESCRIPTION =
  "AI video ads for your brand, made by creators who make ads for your industry. Brands get a priced brief straight away; creators get an AI video studio that makes the ad and brings them brands. Both start free.";
const SHORT_VIDEO_EDITOR_DESCRIPTION =
  "A short video editor service for creators and teams. Send existing footage and get one ready-to-post vertical Short for Reels, Shorts, TikTok, or LinkedIn in 30 minutes.";
const VIDEO_REPURPOSING_DESCRIPTION = videoRepurposingHub.description;
const BLOG_DESCRIPTION =
  "Practical guides to AI video ads: what D2C brands should make every month, how agencies produce them, AI video for edtech and news explainers, plus video editing and repurposing guides.";
const DEFAULT_SOCIAL_IMAGE = "/social-card.svg";
const HIRE_TITLE = "Hire an AI Video Creator for Your Brand's Ads | Dalaillama";
const HIRE_DESCRIPTION =
  "Hire an AI video creator who makes ads for brands like yours: D2C product ads, edtech course promos and UGC-style Reels. A priced brief usually the same day, from ₹1,999 for a 60-second ad.";

const AGENCY_TITLE = "AI Video Ad Agency Alternative: Send a Brief, Get the Ad | Dalaillama";
const AGENCY_DESCRIPTION =
  "The AI-native alternative to an ad agency. Send a brief; a creator who knows your category writes the story and our standardised production makes the ad. A priced brief usually the same day, from ₹1,999.";

const WEDDING_TITLE = "Wedding Invitation Card and Video, Free at Your Own Link | Dalaillama";
const WEDDING_DESCRIPTION =
  `Your digital wedding invitation card with RSVP, free at your own link, and your card as a video for WhatsApp in minutes. Card + guest management ${WEDDING_PRICE}, card video ${WEDDING_VIDEO_PRICE}.`;


const WEDDING_RSVP_TITLE = "Wedding Invitation Website With RSVP, Made From Your Photos | Dalaillama";
const WEDDING_RSVP_DESCRIPTION =
  `A wedding invitation website with RSVP for every function: guests answer on the card, you see who is coming in one list, with a personal link for each guest. From ${WEDDING_PRICE}.`;

function routeFromPath(pathname) {
  if (pathname === "/invite-studio" || pathname === "/invite-studio/") return { page: "inviteStudio" };
  const invite = pathname.match(/^\/w\/(_render|[a-z0-9-]+)\/?$/i); // _render: a card playing itself, for its video
  if (invite) return { page: "invite", slug: invite[1].toLowerCase() };
  if (pathname === "/short-video-editor" || pathname === "/short-video-editor/") return { page: "shortVideoEditor" };
  if (pathname === "/video-repurposing" || pathname === "/video-repurposing/") return { page: "videoRepurposing" };
  if (pathname.startsWith("/video-repurposing/")) {
    return { page: "videoRepurposingChild", slug: pathname.replace("/video-repurposing/", "").replace(/\/$/, "") };
  }
  if (pathname === "/hire-ai-video-creator" || pathname === "/hire-ai-video-creator/") return { page: "hire" };
  if (pathname === "/ai-video-ad-agency" || pathname === "/ai-video-ad-agency/") return { page: "agency" };
  if (pathname === "/wedding-invitation-video" || pathname === "/wedding-invitation-video/") return { page: "wedding" };
  const weddingGuide = pathname.match(/^\/wedding-invitation-video\/([a-z0-9-]+)\/?$/);
  if (weddingGuide && getWeddingVideoGuide(weddingGuide[1])) return { page: "weddingGuide", slug: weddingGuide[1] };
  if (pathname === BRIDAL_FILM_PATH || pathname === `${BRIDAL_FILM_PATH}/`) return { page: "bridalFilm" };
  if (pathname === "/wedding-invitation-with-rsvp" || pathname === "/wedding-invitation-with-rsvp/") return { page: "wedding", focus: "rsvp" };
  if (pathname === "/free-wedding-invitation-maker" || pathname === "/free-wedding-invitation-maker/") return { page: "wedding", focus: "free" };
  if (pathname === CLIPPER_PATH || pathname === `${CLIPPER_PATH}/`) return { page: "clipper" };
  if (pathname === "/blog" || pathname === "/blog/") return { page: "blog" };
  if (pathname.startsWith("/blog/")) {
    return { page: "post", slug: pathname.replace("/blog/", "").replace(/\/$/, "") };
  }
  return { page: "home" };
}

export default function App() {
  const route = routeFromPath(window.location.pathname);
  // A guest's invitation page is the couple's own design, so it gets no site chrome. The studio
  // sits inside the normal site, except when the creator app embeds it (creator session).
  const creatorEmbed = /[#&](cs|ss)=/.test(window.location.hash) || !!window.sessionStorage?.getItem("inv_creator_session") || window.self !== window.top;
  if (route.page === "invite" || (route.page === "inviteStudio" && creatorEmbed)) return <FullScreen route={route} />;
  return <Site route={route} />;
}

function FullScreen({ route }) {
  useEffect(() => { trackPageView(route.page === "invite" ? "/w/:link" : window.location.pathname); }, [route.page]);
  return (
    <Suspense fallback={<div className="inv-message" style={{ minHeight: "100vh" }} />}>
      {route.page === "inviteStudio" ? <InviteStudio /> : <InvitePage handle={route.slug} />}
    </Suspense>
  );
}

function Site({ route }) {
  const post = route.page === "post" ? getPostBySlug(route.slug) : null;
  const videoRepurposingPage = route.page === "videoRepurposingChild" ? getVideoRepurposingPage(route.slug) : null;

  useEffect(() => {
    const seo = seoForRoute(route, post, videoRepurposingPage);
    applySeo(seo);
    applyStructuredData(seo.structuredData);
    trackPageView(window.location.pathname + window.location.search + window.location.hash);
  }, [route.page, route.slug, post, videoRepurposingPage]);

  return (
    <div className="creator-app">
      <div className="site-shell">
        <header className={`topbar creator-panel-muted${route.page === "inviteStudio" ? " topbar-compact" : ""}`}>
          <a className="wordmark" href="/" aria-label="Dalaillama home">
            <BrandLogo tagline={route.page === "inviteStudio" || route.page === "wedding" || route.page === "weddingGuide" ? "Wedding invitations" : undefined} />
          </a>
          {route.page === "inviteStudio" ? (
            // Couples making their card: one row, two actions. Nothing about brands or creators.
            <nav className="nav-links nav-compact" aria-label="Primary navigation">
              <a href={WEDDING_WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" data-ga-event="whatsapp_click" data-ga-cta-location="nav" data-ga-label="WhatsApp">WhatsApp us</a>
              {!window.localStorage?.getItem("inv_session") && (
                <a className="nav-cta" href={INVITE_SIGN_IN_URL} data-ga-event="nav_click" data-ga-label="Wedding sign in">Sign in</a>
              )}
            </nav>
          ) : route.page === "wedding" ? (
            <nav className="nav-links" aria-label="Primary navigation">
              <a href="#rsvp" data-ga-event="nav_click" data-ga-label="RSVP">RSVP</a>
              <a href="#included" data-ga-event="nav_click" data-ga-label="What's included">What's included</a>
              <a href="#how" data-ga-event="nav_click" data-ga-label="How it works">How it works</a>
              <a href="#faq" data-ga-event="nav_click" data-ga-label="FAQ">FAQ</a>
              <a className="nav-cta" href={WEDDING_WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" data-ga-event="whatsapp_click" data-ga-cta-location="nav" data-ga-label="WhatsApp">WhatsApp us</a>
            </nav>
          ) : route.page === "weddingGuide" ? (
            <nav className="nav-links" aria-label="Primary navigation">
              <a href="#how" data-ga-event="nav_click" data-ga-label="How it's made">How it's made</a>
              <a href="#result" data-ga-event="nav_click" data-ga-label="Sample">Sample</a>
              <a href="#faq" data-ga-event="nav_click" data-ga-label="FAQ">FAQ</a>
              <a className="nav-cta" href={WEDDING_WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" data-ga-event="whatsapp_click" data-ga-cta-location="nav" data-ga-label="WhatsApp">WhatsApp us</a>
            </nav>
          ) : route.page === "bridalFilm" ? (
            <nav className="nav-links" aria-label="Primary navigation">
              <a href="#hero" data-ga-event="nav_click" data-ga-label="Sample">Sample</a>
              <a href="#how" data-ga-event="nav_click" data-ga-label="How it works">How it works</a>
              <a className="nav-cta" href="#request" data-ga-event="nav_click" data-ga-label="Request our film">Request our film</a>
            </nav>
          ) : route.page === "clipper" ? (
            <nav className="nav-links" aria-label="Primary navigation">
              <a href="#how" data-ga-event="nav_click" data-ga-label="How it works">How it works</a>
              <a href="#uses" data-ga-event="nav_click" data-ga-label="Made for">Made for</a>
              <a href="#guides" data-ga-event="nav_click" data-ga-label="Guides">Guides</a>
              <a className="nav-cta" href="#waitlist" data-ga-event="nav_click" data-ga-label="Join the waitlist">Join the waitlist</a>
            </nav>
          ) : route.page === "hire" || route.page === "agency" ? (
            <nav className="nav-links" aria-label="Primary navigation">
              <a href="#films" data-ga-event="nav_click" data-ga-label="Films">Films</a>
              <a href="#how" data-ga-event="nav_click" data-ga-label="How it works">How it works</a>
              <a href="#faq" data-ga-event="nav_click" data-ga-label="FAQ">FAQ</a>
              <a href={route.page === "agency" ? AGENCY_WHATSAPP_LINK : WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" data-ga-event="whatsapp_click" data-ga-cta-location="nav" data-ga-label="WhatsApp">WhatsApp</a>
              <a className="nav-cta" href="tel:+918779916646" data-ga-event="call_click" data-ga-cta-location="nav" data-ga-label="Call">Call +91 87799 16646</a>
            </nav>
          ) : (
            <nav className="nav-links" aria-label="Primary navigation">
              <a href="/" data-ga-event="nav_click" data-ga-label="Home">Home</a>
              <a href="/#how" data-ga-event="nav_click" data-ga-label="For brands">For brands</a>
              <a href="/#creators" data-ga-event="nav_click" data-ga-label="For creators">For creators</a>
              <a href="/#films" data-ga-event="nav_click" data-ga-label="Films">Films</a>
              <a href="/#pricing" data-ga-event="nav_click" data-ga-label="Pricing">Pricing</a>
              <a href="/blog" data-ga-event="nav_click" data-ga-label="Guides">Guides</a>
              <a href="https://brands.dalaillama.in/brands/sign-in" data-ga-event="nav_click" data-ga-label="Brand sign in">Brand sign in</a>
              <a className="nav-cta" href="https://creator.dalaillama.in/?from=creator" data-ga-event="nav_click" data-ga-label="Creator sign in">Creator sign in</a>
            </nav>
          )}
        </header>
        <main>
          {route.page === "blog" && <Blog />}
          {route.page === "post" && <BlogPost slug={route.slug} />}
          {route.page === "shortVideoEditor" && <ShortVideoEditor />}
          {route.page === "clipper" && <ShortsClipper />}
          {route.page === "videoRepurposing" && <VideoRepurposing />}
          {route.page === "videoRepurposingChild" && <VideoRepurposing slug={route.slug} />}
          {route.page === "home" && <Home />}
          {route.page === "hire" && <HireCreator />}
          {route.page === "agency" && <AiVideoAgency />}
          {route.page === "wedding" && <WeddingInvite focus={route.focus} />}
          {route.page === "weddingGuide" && <WeddingVideoGuide slug={route.slug} />}
          {route.page === "bridalFilm" && <BridalFilm />}
          {route.page === "inviteStudio" && (
            <Suspense fallback={<div className="inv-spinner" aria-label="Loading" />}><InviteStudio inSite /></Suspense>
          )}
        </main>
        <footer className="site-footer" aria-label="Dalaillama footer">
          <span>Dalaillama</span>
          <a href="/#pricing" data-ga-event="footer_link_click" data-ga-label="Pricing">Pricing</a>
          <a href="https://brands.dalaillama.in/creators?then=request" data-ga-event="footer_link_click" data-ga-label="Request a video" data-meta-event="RequestVideoClick">Request a video</a>
          <a href="/blog" data-ga-event="footer_link_click" data-ga-label="Blog">Blog</a>
          <a href="https://brands.dalaillama.in/creators" data-ga-event="footer_link_click" data-ga-label="Creators">Creators</a>
          <a href="https://brands.dalaillama.in/privacy" data-ga-event="footer_link_click" data-ga-label="Privacy">Privacy</a>
          <a href="https://brands.dalaillama.in/terms" data-ga-event="footer_link_click" data-ga-label="Terms">Terms</a>
          <a href="https://brands.dalaillama.in/refunds" data-ga-event="footer_link_click" data-ga-label="Refunds">Refunds</a>
          <a href="mailto:outreach@dalaillama.in" data-ga-event="footer_link_click" data-ga-label="Contact">Contact</a>
          <p className="site-legal">© 2026 Dazaalai Technologies LLP (LLPIN ACP-0528) · 128/D 41 A Block, Yashoda Nagar, Kanpur Nagar 208011, Uttar Pradesh, India · outreach@dalaillama.in</p>
        </footer>
      </div>
    </div>
  );
}

function seoForRoute(route, post, videoRepurposingPage) {
  if (route.page === "inviteStudio") {
    return {
      title: "Make your wedding invitation online | Dalaillama Invitations",
      description: "Pick a design, add your names, functions, maps and photos, pay once and share your own wedding invitation link on WhatsApp.",
      path: "/invite-studio",
      image: DEFAULT_SOCIAL_IMAGE,
      imageAlt: "Wedding invitation designs on Dalaillama",
    };
  }

  if (route.page === "hire") {
    return {
      title: HIRE_TITLE,
      description: HIRE_DESCRIPTION,
      path: "/hire-ai-video-creator",
      image: DEFAULT_SOCIAL_IMAGE,
      imageAlt: "Hire an AI video creator on Dalaillama",
    };
  }

  if (route.page === "weddingGuide") {
    const guide = getWeddingVideoGuide(route.slug);
    return {
      title: guide.seoTitle,
      description: guide.description,
      path: weddingVideoGuidePath(guide),
      image: SAMPLE_FILM.poster,
      imageAlt: guide.title,
      structuredData: weddingVideoGuideStructuredData(guide, SITE_URL),
    };
  }

  if (route.page === "bridalFilm") {
    return { ...BRIDAL_FILM_SEO, path: BRIDAL_FILM_PATH, image: HERO_VIDEO.poster, imageAlt: "A sample AI bridal film" };
  }

  if (route.page === "clipper") {
    return { ...CLIPPER_SEO, path: CLIPPER_PATH, image: DEFAULT_SOCIAL_IMAGE, imageAlt: "Dalaillama Clipper: long video to Shorts" };
  }

  if (route.page === "wedding" && route.focus === "free") {
    return {
      title: FREE_MAKER_SEO.title,
      description: FREE_MAKER_SEO.description,
      path: "/free-wedding-invitation-maker",
      image: DEFAULT_SOCIAL_IMAGE,
      imageAlt: "Free wedding invitation maker",
    };
  }

  if (route.page === "wedding" && route.focus === "rsvp") {
    return {
      title: WEDDING_RSVP_TITLE,
      description: WEDDING_RSVP_DESCRIPTION,
      path: "/wedding-invitation-with-rsvp",
      image: DEFAULT_SOCIAL_IMAGE,
      imageAlt: "Wedding invitation website with RSVP",
    };
  }

  if (route.page === "wedding") {
    return {
      title: WEDDING_TITLE,
      description: WEDDING_DESCRIPTION,
      path: "/wedding-invitation-video",
      image: DEFAULT_SOCIAL_IMAGE,
      imageAlt: "Digital wedding invitation for WhatsApp",
    };
  }

  if (route.page === "agency") {
    return {
      title: AGENCY_TITLE,
      description: AGENCY_DESCRIPTION,
      path: "/ai-video-ad-agency",
      image: DEFAULT_SOCIAL_IMAGE,
      imageAlt: "Dalaillama, the AI video ad agency alternative",
    };
  }

  if (route.page === "shortVideoEditor") {
    return {
      title: SHORT_VIDEO_EDITOR_TITLE,
      description: SHORT_VIDEO_EDITOR_DESCRIPTION,
      path: "/short-video-editor",
      image: DEFAULT_SOCIAL_IMAGE,
      imageAlt: "Dalaillama short video editor service",
      structuredData: shortVideoEditorStructuredData(),
    };
  }

  if (route.page === "videoRepurposing") {
    return {
      title: VIDEO_REPURPOSING_TITLE,
      description: VIDEO_REPURPOSING_DESCRIPTION,
      path: "/video-repurposing",
      image: DEFAULT_SOCIAL_IMAGE,
      imageAlt: "Dalaillama video repurposing service",
      structuredData: videoRepurposingStructuredData(),
    };
  }

  if (route.page === "videoRepurposingChild" && videoRepurposingPage) {
    return {
      title: videoRepurposingPage.seoTitle,
      description: videoRepurposingPage.description,
      path: videoRepurposingPage.path,
      image: DEFAULT_SOCIAL_IMAGE,
      imageAlt: `${videoRepurposingPage.title} service by Dalaillama`,
      structuredData: videoRepurposingStructuredData(videoRepurposingPage),
    };
  }

  if (route.page === "blog") {
    return {
      title: BLOG_TITLE,
      description: BLOG_DESCRIPTION,
      path: "/blog",
      image: DEFAULT_SOCIAL_IMAGE,
      imageAlt: "Dalaillama short video editing guides",
    };
  }

  if (route.page === "post" && post) {
    const path = `/blog/${post.slug}`;
    const image = post.heroImage || DEFAULT_SOCIAL_IMAGE;
    return {
      title: `${post.title} | Dalaillama`,
      description: post.description || post.body.replace(/[#*_`>-]/g, "").replace(/\s+/g, " ").slice(0, 155),
      keywords: post.keywords || [],
      path,
      image,
      imageAlt: post.heroImageAlt || post.title,
      type: "article",
      articlePublishedTime: isoDate(post.date),
      structuredData: articleStructuredData(post, path, image),
    };
  }

  return {
    title: HOME_TITLE,
    description: DEFAULT_DESCRIPTION,
    path: "/",
    image: DEFAULT_SOCIAL_IMAGE,
    imageAlt: "Dalaillama video ad production workflow",
  };
}

function videoRepurposingStructuredData(page = null) {
  const path = page?.path || "/video-repurposing";
  const title = page?.title || "Video Repurposing";
  const description = page?.description || VIDEO_REPURPOSING_DESCRIPTION;
  const serviceType = page ? page.title : "Video repurposing service";
  const breadcrumbItems = page
    ? [
        ["Home", "/"],
        ["Video Repurposing", "/video-repurposing"],
        [page.title, page.path],
      ]
    : [
        ["Home", "/"],
        ["Video Repurposing", "/video-repurposing"],
      ];

  return [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: `Dalaillama ${title}`,
      serviceType,
      url: `${SITE_URL}${path}`,
      description,
      areaServed: "Worldwide",
      provider: {
        "@type": "Organization",
        name: "Dalaillama",
        url: SITE_URL,
      },
    },
    breadcrumbStructuredData(breadcrumbItems),
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: (page
        ? [
            {
              question: `What do I get when I ${page.title.toLowerCase()}?`,
              answer: page.outcome,
            },
            {
              question: `What should I send for ${page.source.toLowerCase()} repurposing?`,
              answer: page.intake.join(", "),
            },
          ]
        : videoRepurposingHub.faq
      ).map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
  ];
}

function shortVideoEditorStructuredData() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: "Dalaillama Short Video Editor",
      serviceType: "Short-form video editing",
      url: `${SITE_URL}/short-video-editor`,
      description: SHORT_VIDEO_EDITOR_DESCRIPTION,
      areaServed: "Worldwide",
      provider: {
        "@type": "Organization",
        name: "Dalaillama",
        url: SITE_URL,
      },
    },
    breadcrumbStructuredData([
      ["Home", "/"],
      ["Short Video Editor", "/short-video-editor"],
    ]),
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "What can I send to Dalaillama?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "You can send a long video, podcast clip, webinar, interview, demo, founder video, raw phone footage, Drive link, YouTube link, or downloadable file.",
          },
        },
        {
          "@type": "Question",
          name: "Is this an automatic AI clipping tool?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No. Dalaillama is a done-for-you editing service. A real editor chooses the moment, shapes the hook, trims the timeline, adds captions, polishes sound, and prepares the vertical export.",
          },
        },
        {
          "@type": "Question",
          name: "What do I get back?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "You get one ready-to-post vertical short-form video with a tighter hook, mobile crop, readable captions, sound polish, and export suitable for YouTube Shorts, Instagram Reels, TikTok, LinkedIn, or a similar short-form platform.",
          },
        },
      ],
    },
  ];
}

function breadcrumbStructuredData(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, item], index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: `${SITE_URL}${item}`,
    })),
  };
}

function applySeo({ title, description, path, image = DEFAULT_SOCIAL_IMAGE, imageAlt = "", type = "website", articlePublishedTime = "" }) {
  const absoluteImage = absoluteUrl(image);
  document.title = title;
  setMeta("description", description);
  removeMeta("keywords");
  setMeta("robots", "index,follow");
  setMeta("og:type", type, "property");
  setMeta("og:site_name", "dalaillama.in", "property");
  setMeta("og:title", title, "property");
  setMeta("og:description", description, "property");
  setMeta("og:url", `${SITE_URL}${path}`, "property");
  setMeta("og:image", absoluteImage, "property");
  setMeta("og:image:alt", imageAlt || title, "property");
  setMeta("twitter:card", "summary_large_image");
  setMeta("twitter:title", title);
  setMeta("twitter:description", description);
  setMeta("twitter:image", absoluteImage);
  setMeta("twitter:image:alt", imageAlt || title);
  if (type === "article" && articlePublishedTime) {
    setMeta("article:published_time", articlePublishedTime, "property");
    setMeta("article:modified_time", articlePublishedTime, "property");
  } else {
    removeMeta("article:published_time", "property");
    removeMeta("article:modified_time", "property");
  }
  setCanonical(`${SITE_URL}${path}`);
}

function setMeta(name, content, attribute = "name") {
  let element = document.head.querySelector(`meta[${attribute}="${name}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, name);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function removeMeta(name, attribute = "name") {
  document.head.querySelector(`meta[${attribute}="${name}"]`)?.remove();
}

function setCanonical(href) {
  let element = document.head.querySelector('link[rel="canonical"]');
  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", "canonical");
    document.head.appendChild(element);
  }
  element.setAttribute("href", href);
}

function applyStructuredData(data) {
  const id = "dalaillama-article-jsonld";
  const existing = document.getElementById(id);

  if (!data) {
    existing?.remove();
    return;
  }

  const element = existing || document.createElement("script");
  element.id = id;
  element.type = "application/ld+json";
  element.textContent = JSON.stringify(data);
  if (!existing) document.head.appendChild(element);
}

function articleStructuredData(post, path, image) {
  const published = isoDate(post.date);
  return [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.description || "",
      image: [absoluteUrl(image)],
      datePublished: published,
      dateModified: isoDate(post.updated) || published,
      author: {
        "@type": "Organization",
        name: "Dalaillama",
        url: SITE_URL,
      },
      publisher: {
        "@type": "Organization",
        name: "Dalaillama",
      },
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": `${SITE_URL}${path}`,
      },
    },
    breadcrumbStructuredData([
      ["Home", "/"],
      ["Editing Guides", "/blog"],
      [post.title, path],
    ]),
  ];
}

function absoluteUrl(path) {
  if (!path) return `${SITE_URL}${DEFAULT_SOCIAL_IMAGE}`;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

function isoDate(displayDate) {
  const months = {
    january: "01",
    february: "02",
    march: "03",
    april: "04",
    may: "05",
    june: "06",
    july: "07",
    august: "08",
    september: "09",
    october: "10",
    november: "11",
    december: "12",
  };
  const match = String(displayDate || "").trim().match(/^([A-Za-z]+)\s+(\d{1,2}),\s+(\d{4})$/);
  if (!match) return "";
  const month = months[match[1].toLowerCase()];
  if (!month) return "";
  return `${match[3]}-${month}-${match[2].padStart(2, "0")}`;
}

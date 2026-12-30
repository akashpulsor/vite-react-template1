import { getPostBySlug } from "../posts/index.js";
import { renderMarkdown } from "../posts/renderMarkdown.jsx";
import { CLIPPER_BANNER, CLIPPER_PATH, NETWORK_POSTS, isClipperGuide } from "../clipper.js";
import { NetworkPoll } from "./WaitlistForm.jsx";

export default function BlogPost({ slug }) {
  const post = getPostBySlug(slug);

  if (!post) {
    return (
      <article className="page essay-page">
        <p className="kicker">404</p>
        <h1>Post not found.</h1>
        <p><a href="/blog" data-ga-event="nav_click" data-ga-label="404 back to blogs and case studies">Back to blogs & case studies</a></p>
      </article>
    );
  }

  return (
    <article className="page essay-page">
      <p className="back-link"><a href="/" data-ga-event="nav_click" data-ga-label="Post back to home">Back to home</a></p>
      <p className="kicker">{post.updated ? `Updated ${post.updated}` : post.date}</p>
      <h1>{post.title}</h1>
      <div className="post-body">{renderMarkdown(post.body)}</div>
      {NETWORK_POSTS.has(post.slug) ? <NetworkPoll slug={post.slug} /> : isClipperGuide(post.slug) && <ClipperBanner />}
      <p className="back-link"><a href="/blog" data-ga-event="nav_click" data-ga-label="Post back to blogs and case studies">Back to blogs & case studies</a></p>
    </article>
  );
}

/** Readers of the repurposing guides are who Clipper is for: send them to its waitlist. */
function ClipperBanner() {
  return (
    <aside className="clipper-banner" aria-label="Dalaillama Clipper waitlist">
      <h3>{CLIPPER_BANNER.title}</h3>
      <p>{CLIPPER_BANNER.body}</p>
      <a className="creator-primary hero-button" href={CLIPPER_PATH} data-ga-event="cta_click" data-ga-cta-location="blog_clipper_banner" data-ga-cta-text={CLIPPER_BANNER.cta}>{CLIPPER_BANNER.cta}</a>
    </aside>
  );
}

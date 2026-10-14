import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";
import { NOINDEX } from "@/lib/build-mode";
import { BROCHURE_PATH } from "@/lib/site";

// Static export needs this stated explicitly: the route is generated at build
// time, never per request.
export const dynamic = "force-static";

/**
 * robots.txt
 *
 * `/search` and `/api` are disallowed to keep parameterised and non-content URLs out
 * of the index. Filtered listings additionally carry a `noindex` header from the page
 * itself — disallowing alone would stop Google seeing that directive.
 */
export default function robots(): MetadataRoute.Robots {
  // The GitHub Pages preview is a public copy of the site. Letting it be crawled
  // would put a second, weaker version of every page in the index, competing with
  // the real domain for the queries this whole project is built to win.
  if (NOINDEX) {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }

  const disallow = ["/admin", "/admin/", "/api/", "/search", BROCHURE_PATH];

  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      // Answer engines, named explicitly.
      //
      // A wildcard already permits them, but several of these crawlers are
      // blocked by default in templates and hosting presets, and a site that is
      // not crawled cannot be cited. Being named here is a deliberate decision:
      // this catalogue is technical reference material we want quoted, with
      // attribution, when someone asks an assistant which alloy to use.
      //
      // Google-Extended governs Gemini and AI Overviews specifically; it is
      // separate from Googlebot and does not affect ordinary search ranking.
      ...[
        "GPTBot",
        "OAI-SearchBot",
        "ChatGPT-User",
        "ClaudeBot",
        "Claude-User",
        "PerplexityBot",
        "Perplexity-User",
        "Google-Extended",
        "Applebot-Extended",
        "Bingbot",
        "CCBot",
      ].map((userAgent) => ({ userAgent, allow: "/", disallow })),
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: absoluteUrl("/"),
  };
}

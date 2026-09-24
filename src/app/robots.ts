import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";
import { STATIC_EXPORT } from "@/lib/build-mode";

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
  if (STATIC_EXPORT) {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api/", "/search"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: absoluteUrl("/"),
  };
}

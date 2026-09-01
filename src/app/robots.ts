import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

/**
 * robots.txt
 *
 * `/search` and `/api` are disallowed to keep parameterised and non-content URLs out
 * of the index. Filtered listings additionally carry a `noindex` header from the page
 * itself — disallowing alone would stop Google seeing that directive.
 */
export default function robots(): MetadataRoute.Robots {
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

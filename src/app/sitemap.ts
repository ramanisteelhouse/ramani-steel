import type { MetadataRoute } from "next";
import { getCategories, getIndustries, getProducts, productPath } from "@/lib/data";
import { absoluteUrl } from "@/lib/seo";

// Static export needs this stated explicitly: the route is generated at build
// time, never per request.
export const dynamic = "force-static";

/**
 * Sitemap.
 *
 * Generated from the same data the pages render from, so it cannot list a URL that
 * does not exist or miss one that does. Noindex routes (search, filtered listings,
 * admin) are never included.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products, industries] = await Promise.all([
    getCategories(),
    getProducts(),
    getIndustries(),
  ]);

  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = (
    [
      { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
      { url: absoluteUrl("/products"), changeFrequency: "weekly", priority: 0.9 },
      { url: absoluteUrl("/industries"), changeFrequency: "monthly", priority: 0.8 },
      { url: absoluteUrl("/about"), changeFrequency: "yearly", priority: 0.6 },
      { url: absoluteUrl("/quality"), changeFrequency: "yearly", priority: 0.7 },
      { url: absoluteUrl("/infrastructure"), changeFrequency: "yearly", priority: 0.7 },
      { url: absoluteUrl("/contact"), changeFrequency: "yearly", priority: 0.7 },
      { url: absoluteUrl("/glossary"), changeFrequency: "monthly", priority: 0.6 },
      { url: absoluteUrl("/request-quote"), changeFrequency: "yearly", priority: 0.9 },
      { url: absoluteUrl("/privacy"), changeFrequency: "yearly", priority: 0.2 },
      { url: absoluteUrl("/terms"), changeFrequency: "yearly", priority: 0.2 },
      { url: absoluteUrl("/cookies"), changeFrequency: "yearly", priority: 0.2 },
    ] satisfies MetadataRoute.Sitemap
  ).map((entry) => ({ ...entry, lastModified: now }));

  return [
    ...staticRoutes,
    ...categories.map((c) => ({
      url: absoluteUrl(`/products/${c.slug}`),
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...products.map((p) => ({
      url: absoluteUrl(productPath(p)),
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...industries.map((i) => ({
      url: absoluteUrl(`/industries/${i.slug}`),
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}

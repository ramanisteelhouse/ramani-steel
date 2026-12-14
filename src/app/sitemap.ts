import type { MetadataRoute } from "next";
import {
  getCategories, getIndustries, getProducts, productPath,
} from "@/lib/data";
import { categoryPhotos, productPhotos, STRIP_PATTERN_PHOTOS, titaniumFormPhotos } from "@/lib/images";
import { TITANIUM_FORM_SLUGS, titaniumFormPath } from "@/lib/titanium-forms";
import { absoluteUrl } from "@/lib/seo";
import { updatedOn } from "@/lib/site";

// Static export needs this stated explicitly: the route is generated at build
// time, never per request.
export const dynamic = "force-static";

/**
 * Sitemap.
 *
 * Generated from the same data the pages render from, so it cannot list a URL that
 * does not exist or miss one that does. Noindex routes (search, filtered listings,
 * admin) are never included.
 *
 * `lastModified` is the later of CONTENT_UPDATED and the row's real `updated_at`,
 * which is also the date the page shows. It is never the build time: that would
 * tell a crawler content changed on every deploy whether it had or not.
 *
 * `images` uses the same photographs the page itself renders — see
 * productPhotos()/categoryPhotos() in images.ts — so Image Search can index the
 * company's own stock photography rather than only the generic HTML crawl.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products, industries] = await Promise.all([
    getCategories(),
    getProducts(),
    getIndustries(),
  ]);

  // The same date each page prints and sends as dateModified (the later of the content
  // edit and the row's own edit), never the build time: stamping every fixed page with
  // the moment of the deploy told crawlers it had all changed on every publish.
  const dateOf = (updatedAt?: string | null) => new Date(updatedOn(updatedAt).iso);
  const now = dateOf();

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
      { url: absoluteUrl("/brochure"), changeFrequency: "yearly", priority: 0.5 },
      { url: absoluteUrl("/privacy"), changeFrequency: "yearly", priority: 0.2 },
      { url: absoluteUrl("/terms"), changeFrequency: "yearly", priority: 0.2 },
      { url: absoluteUrl("/cookies"), changeFrequency: "yearly", priority: 0.2 },
    ] satisfies MetadataRoute.Sitemap
  ).map((entry) => ({ ...entry, lastModified: now }));

  return [
    ...staticRoutes,
    ...categories.map((c) => ({
      url: absoluteUrl(`/products/${c.slug}`),
      lastModified: dateOf(c.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.8,
      images: categoryPhotos(c.slug).images.map((img) => absoluteUrl(img.src)),
    })),
    ...products.map((p) => {
      const photos = productPhotos(p.slug, p.categorySlug);
      return {
        url: absoluteUrl(productPath(p)),
        lastModified: dateOf(p.updatedAt),
        changeFrequency: "monthly" as const,
        priority: 0.7,
        ...(photos ? { images: photos.images.map((img) => absoluteUrl(img.src)) } : {}),
      };
    }),
    {
      url: absoluteUrl("/products/nickel-strip-patterns"),
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
      images: Object.values(STRIP_PATTERN_PHOTOS).map((img) => absoluteUrl(img.src)),
    },
    // Fixed pages, so no database timestamp — they take the content date.
    ...TITANIUM_FORM_SLUGS.map((slug) => ({
      url: absoluteUrl(titaniumFormPath(slug)),
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
      images: (titaniumFormPhotos(slug)?.images ?? []).map((img) => absoluteUrl(img.src)),
    })),
    ...industries.map((i) => ({
      url: absoluteUrl(`/industries/${i.slug}`),
      lastModified: dateOf(i.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}

import type { Metadata } from "next";
import { STATIC_EXPORT } from "@/lib/build-mode";
import { SITE } from "@/lib/site";

/**
 * Metadata and structured data builders.
 *
 * Every indexable page goes through `buildMetadata` so a page cannot ship with an
 * empty or duplicated title. Titles are assembled here rather than hand-written per
 * page, which is what keeps them unique as the catalogue grows.
 */

const TITLE_SUFFIX = ` | ${SITE.name}`;

/**
 * Budget for the page title BEFORE the brand suffix is appended.
 *
 * Deliberately not "60 minus the suffix". Reserving room for the brand left only
 * ~39 characters and truncated real titles mid-phrase — "Titanium Grade 5
 * (Ti-6Al-4V) Sheet…" lost the "Supplier in India" that the title existed to
 * carry. Google truncates from the end, so the brand is the right thing to lose:
 * it is the least informative part and the reader already knows whose result it
 * is from the URL.
 */
const MAX_TITLE = 60;
const MAX_DESCRIPTION = 160;

export function absoluteUrl(path: string): string {
  return new URL(path, SITE.url).toString();
}

/** Trim to a word boundary rather than mid-word, and only when actually over. */
function clamp(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

type BuildMetadataInput = {
  /** Page title without the brand suffix. */
  title: string;
  description: string;
  /** Site-root-relative path, e.g. "/products/titanium". */
  path: string;
  /** Set for filtered, paginated or otherwise non-canonical listings. */
  noindex?: boolean;
  ogImage?: string | null;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
};

export function buildMetadata({
  title,
  description,
  path,
  noindex = false,
  ogImage = null,
  type = "website",
  publishedTime,
  modifiedTime,
}: BuildMetadataInput): Metadata {
  const url = absoluteUrl(path);
  const pageTitle = clamp(title, MAX_TITLE);
  const fullTitle = `${pageTitle}${TITLE_SUFFIX}`;
  const desc = clamp(description, MAX_DESCRIPTION);
  const images = ogImage ? [{ url: absoluteUrl(ogImage) }] : undefined;

  return {
    title: fullTitle,
    description: desc,
    alternates: { canonical: url },
    // The static preview is a public copy of every page. Whatever the page asks
    // for, it must never be indexable, or it competes with the real domain.
    robots: STATIC_EXPORT
      ? { index: false, follow: false }
      : noindex
        ? { index: false, follow: true }
        : { index: true, follow: true },
    openGraph: {
      title: fullTitle,
      description: desc,
      url,
      siteName: SITE.name,
      locale: "en_IN",
      type,
      images,
      ...(publishedTime && { publishedTime }),
      ...(modifiedTime && { modifiedTime }),
    },
    twitter: {
      card: images ? "summary_large_image" : "summary",
      title: fullTitle,
      description: desc,
      images: images?.map((i) => i.url),
    },
  };
}

// --- Structured data -------------------------------------------------------

type JsonLd = Record<string, unknown>;

const ORGANIZATION_ID = `${SITE.url}#organization`;

/**
 * Organization.
 *
 * `sameAs` is omitted entirely when no social profiles are known — an empty array is
 * a weaker signal than absence, and inventing profile URLs is not an option.
 */
export function organizationSchema(): JsonLd {
  return {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: SITE.name,
    url: SITE.url,
    description: SITE.tagline,
    foundingDate: String(SITE.foundedYear),
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE.address.line,
      addressLocality: SITE.address.city,
      addressRegion: SITE.address.state,
      postalCode: SITE.address.postalCode,
      addressCountry: SITE.address.countryCode,
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "sales",
      telephone: SITE.phones[0],
      email: SITE.email,
      areaServed: "Worldwide",
      availableLanguage: ["en"],
    },
    ...(SITE.socialLinks.length > 0 && { sameAs: SITE.socialLinks }),
  };
}

export function websiteSchema(): JsonLd {
  return {
    "@type": "WebSite",
    "@id": `${SITE.url}#website`,
    url: SITE.url,
    name: SITE.name,
    publisher: { "@id": ORGANIZATION_ID },
    inLanguage: "en-IN",
  };
}

export function breadcrumbSchema(
  trail: { name: string; path: string }[],
): JsonLd {
  return {
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

/**
 * Product.
 *
 * Deliberately carries no `offers`, `aggregateRating` or `review`. There is no
 * verified price and there are no collected reviews, and emitting either would be
 * fabricated markup. See SEO_STRATEGY.md §6.
 */
export function productSchema(input: {
  name: string;
  description: string;
  path: string;
  category?: string | null;
  uns?: string | null;
  standards?: string[] | null;
  image?: string | null;
  /** Further designations, e.g. the DIN Werkstoff number. */
  extraIdentifiers?: { name: string; value: string }[] | null;
}): JsonLd {
  const identifiers = [
    ...(input.uns ? [{ "@type": "PropertyValue", name: "UNS", value: input.uns }] : []),
    ...(input.extraIdentifiers ?? []).map((i) => ({
      "@type": "PropertyValue",
      name: i.name,
      value: i.value,
    })),
    ...(input.standards ?? []).map((s) => ({
      "@type": "PropertyValue",
      name: "Standard",
      value: s,
    })),
  ];

  return {
    "@type": "Product",
    name: input.name,
    description: input.description,
    url: absoluteUrl(input.path),
    ...(input.category && { category: input.category }),
    ...(input.image && { image: absoluteUrl(input.image) }),
    ...(identifiers.length > 0 && { additionalProperty: identifiers }),
    brand: { "@id": ORGANIZATION_ID },
    manufacturer: { "@id": ORGANIZATION_ID },
  };
}

/** Only call this with FAQs that are genuinely on the page. */
export function faqSchema(items: { question: string; answer: string }[]): JsonLd {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function articleSchema(input: {
  headline: string;
  description: string;
  path: string;
  authorName: string;
  publishedAt: string;
  updatedAt?: string | null;
  image?: string | null;
}): JsonLd {
  return {
    "@type": "Article",
    headline: input.headline,
    description: input.description,
    url: absoluteUrl(input.path),
    mainEntityOfPage: absoluteUrl(input.path),
    author: { "@type": "Person", name: input.authorName },
    publisher: { "@id": ORGANIZATION_ID },
    datePublished: input.publishedAt,
    ...(input.updatedAt && { dateModified: input.updatedAt }),
    ...(input.image && { image: absoluteUrl(input.image) }),
  };
}

/** Wraps nodes into a single @graph so each page emits exactly one script tag. */
export function jsonLdGraph(...nodes: JsonLd[]): string {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": nodes });
}

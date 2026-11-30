import type { Metadata } from "next";
import { assetPath, NOINDEX, STATIC_EXPORT } from "@/lib/build-mode";
import { CERTIFICATIONS, SITE } from "@/lib/site";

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
  const url = new URL(path, SITE.url);

  // The static export is served with trailing slashes: GitHub Pages answers
  // /about with a 301 to /about/. A canonical, sitemap entry or schema URL
  // without the slash would therefore point at a redirect, which Search Console
  // reports as "Page with redirect" and which makes the indexed URL ambiguous.
  // Files (anything with an extension) are left alone.
  if (STATIC_EXPORT && !url.pathname.endsWith("/") && !/\.[a-z0-9]+$/i.test(url.pathname)) {
    url.pathname += "/";
  }

  return url.toString();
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
  // Search results cut a title at about 60 characters, and the brand is the end of it,
  // so it is added only when the whole title still fits. Otherwise the keywords are
  // kept and the brand is left to the site name Google shows above the result. A title
  // that already names the company ("About Ramani Steel House | …") never gets it twice.
  const withBrand = `${pageTitle}${TITLE_SUFFIX}`;
  const fullTitle =
    pageTitle.includes(SITE.name) || withBrand.length > MAX_TITLE ? pageTitle : withBrand;
  const desc = clamp(description, MAX_DESCRIPTION);
  // Every page gets a share image: the page's own where one was passed, the
  // generated brand card otherwise — see app/og-default.png/route.tsx for why that
  // is a plain route rather than an opengraph-image.tsx file.
  //
  // assetPath() only on the fallback: an explicit ogImage already comes from
  // images.ts, which applies it once at the source (based()). Applying it again
  // here would double the deployment base path on the static preview build.
  const images = [{ url: absoluteUrl(ogImage ?? assetPath("/og-default.png")) }];

  return {
    title: fullTitle,
    description: desc,
    alternates: { canonical: url },
    // The static preview is a public copy of every page. Whatever the page asks
    // for, it must never be indexable, or it competes with the real domain.
    robots: NOINDEX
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
    // The square mark Google can show beside a result; it must be a crawlable image of
    // at least 112 px. See scripts/make-favicons.mjs.
    logo: { "@type": "ImageObject", url: `${SITE.url}/icon.png`, width: 512, height: 512 },
    image: `${SITE.url}/icon.png`,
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

    /*
      Entity signals for answer engines.

      An assistant asked "who supplies Inconel 625 in Mumbai" has to decide which
      real-world company a page belongs to. A name and an address are weak
      identifiers — dozens of Mumbai metal traders share both patterns. A
      government tax number is unique, the certificate numbers are verifiable
      against the issuing bodies, and knowsAbout states the subject matter
      explicitly rather than leaving it to be inferred from page text.

      Every value traces to a document: GST and IEC to their certificates, the
      certifications to the PDFs served from /documents.
    */
    legalName: SITE.name,
    ...(SITE.gstNumber ? { taxID: SITE.gstNumber } : {}),
    ...(SITE.iecCode
      ? {
          identifier: {
            "@type": "PropertyValue",
            propertyID: "Importer-Exporter Code (DGFT, India)",
            value: SITE.iecCode,
          },
        }
      : {}),
    areaServed: [
      { "@type": "Country", name: "India" },
      { "@type": "Place", name: "Worldwide (export)" },
    ],
    knowsAbout: KNOWS_ABOUT,
    hasCertification: CERTIFICATIONS.filter((c) => c.certificateNumber).map((c) => ({
      "@type": "Certification",
      name: c.name,
      certificationIdentification: c.certificateNumber,
      ...(c.issuedBy ? { issuedBy: { "@type": "Organization", name: c.issuedBy } } : {}),
      ...(c.issuedOn ? { datePublished: c.issuedOn } : {}),
      about: c.scope,
      url: absoluteUrl(c.documentPath),
    })),
  };
}

/**
 * What this company is authoritative about.
 *
 * Materials and specifications it actually stocks and publishes data for, not a
 * keyword list. Each entry appears as a real page or a real table on the site.
 */
const KNOWS_ABOUT = [
  "Nickel alloys",
  "Inconel",
  "Incoloy",
  "Monel",
  "Hastelloy",
  "Commercially pure nickel",
  "Nickel busbars and battery strip",
  "Titanium and titanium alloys",
  "Stainless steel",
  "Duplex and super duplex stainless steel",
  "Precipitation-hardening stainless steel",
  "Metal powder for additive manufacturing",
  "ASTM and ASME material specifications",
  "UNS and Werkstoff grade designations",
  "Mill test certificates and material traceability",
  "Corrosion-resistant alloy selection",
];

export function websiteSchema(): JsonLd {
  return {
    "@type": "WebSite",
    "@id": `${SITE.url}#website`,
    url: SITE.url,
    name: SITE.name,
    publisher: { "@id": ORGANIZATION_ID },
    inLanguage: "en-IN",
    // Lets a search engine offer a search box for the site beside the result.
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE.url}/search/?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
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
  /**
   * True only for products the company makes itself (nickel strips, busbars).
   * Mill products are stocked, not manufactured, and naming the company as the
   * manufacturer of an Inconel plate would be a false statement in the markup.
   */
  manufactured?: boolean;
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
    ...(input.manufactured && { manufacturer: { "@id": ORGANIZATION_ID } }),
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

/**
 * The page itself, with the passage worth reading aloud.
 *
 * `speakable` tells a voice assistant which part of the page answers the
 * question, rather than leaving it to read the navigation. `abstract` states the
 * same answer in the graph, for engines that read structured data instead of
 * parsing prose.
 */
export function speakableSchema(
  path: string,
  abstract: string,
  cssSelector: string[],
  dateModified?: string,
): JsonLd {
  return {
    "@type": "WebPage",
    "@id": `${absoluteUrl(path)}#webpage`,
    url: absoluteUrl(path),
    abstract,
    ...(dateModified && { dateModified }),
    isPartOf: { "@id": `${SITE.url}#website` },
    publisher: { "@id": ORGANIZATION_ID },
    speakable: { "@type": "SpeakableSpecification", cssSelector },
  };
}

/**
 * A set of defined terms — the glossary.
 *
 * DefinedTerm states a definition as data rather than leaving an engine to guess
 * which sentence on the page is the definition. Each term carries its own URL, so
 * an answer engine can cite the exact entry rather than the whole page.
 */
export function definedTermSetSchema(input: {
  name: string;
  description: string;
  path: string;
  terms: { term: string; definition: string; id: string; alsoKnownAs?: string[] }[];
}): JsonLd {
  const setId = `${absoluteUrl(input.path)}#glossary`;
  return {
    "@type": "DefinedTermSet",
    "@id": setId,
    name: input.name,
    description: input.description,
    url: absoluteUrl(input.path),
    publisher: { "@id": ORGANIZATION_ID },
    hasDefinedTerm: input.terms.map((t) => ({
      "@type": "DefinedTerm",
      "@id": `${absoluteUrl(input.path)}#${t.id}`,
      name: t.term,
      description: t.definition,
      url: `${absoluteUrl(input.path)}#${t.id}`,
      ...(t.alsoKnownAs?.length ? { alternateName: t.alsoKnownAs } : {}),
      inDefinedTermSet: { "@id": setId },
    })),
  };
}

/**
 * An ordered list of pages — the grades a form page lists.
 *
 * Tells a search engine that this page is a hub for these specific URLs, which is
 * what a form page is: "titanium sheets" pointing at the grade pages that carry
 * the detail.
 */
export function itemListSchema(input: {
  name: string;
  path: string;
  items: { name: string; path: string }[];
}): JsonLd {
  return {
    "@type": "ItemList",
    "@id": `${absoluteUrl(input.path)}#list`,
    name: input.name,
    numberOfItems: input.items.length,
    itemListElement: input.items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: absoluteUrl(item.path),
    })),
  };
}

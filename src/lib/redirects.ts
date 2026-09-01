/**
 * Legacy URL map.
 *
 * The outgoing ramanisteel.com is static HTML, and these URLs carry whatever
 * authority the domain has. Every one of them must 301 rather than 404 at cutover,
 * or the migration throws away existing rankings.
 *
 * Mirrors the `redirects` table in migration 0003. Once Supabase is provisioned this
 * should be read from the database at build time so the sales team can add rules
 * without a deploy.
 *
 * INCOMPLETE BY DESIGN: this covers only what the live site's navigation exposes.
 * Crawl the full live site before launch and add every remaining URL — see
 * SEO_STRATEGY.md §4.
 */

export type LegacyRedirect = {
  source: string;
  destination: string;
  permanent: boolean;
};

export const LEGACY_REDIRECTS: LegacyRedirect[] = [
  { source: "/index.html", destination: "/", permanent: true },
  { source: "/about.html", destination: "/about", permanent: true },
  { source: "/contact.html", destination: "/contact", permanent: true },
  { source: "/enquiry.html", destination: "/request-quote", permanent: true },
  { source: "/quality.html", destination: "/quality", permanent: true },

  // Upstream this page now 404s; folding it into /quality keeps the intent.
  { source: "/certificates.html", destination: "/quality", permanent: true },

  { source: "/stainless.html", destination: "/products/stainless-steel", permanent: true },
  { source: "/duplex.html", destination: "/products/duplex-super-duplex", permanent: true },
  { source: "/Nickel_Alloys.html", destination: "/products/nickel-alloys", permanent: true },
  { source: "/titanium.html", destination: "/products/titanium", permanent: true },
  { source: "/strips-busbars.html", destination: "/products/busbars", permanent: true },

  // Form-based landing pages. These currently point at the catalogue index; if any of
  // them rank, build a dedicated /products?form= landing page and retarget them.
  { source: "/coil.html", destination: "/products", permanent: true },
  { source: "/sheets-plates.html", destination: "/products", permanent: true },
  { source: "/round-bars.html", destination: "/products", permanent: true },
  { source: "/pipes-tubes.html", destination: "/products", permanent: true },

  // '/scrap.html' is deliberately absent pending a decision on whether scrap is
  // still a live product line. Until then it should 404 rather than mislead.
];

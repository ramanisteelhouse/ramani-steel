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
  // The strip pattern guide was withdrawn; strip topics are on nickelbusbar.com.
  { source: "/products/nickel-strip-patterns/index.html", destination: "/products/busbars", permanent: true },
  { source: "/strips-busbars.html", destination: "/products/busbars", permanent: true },

  // The old form pages, sent to the page that now covers what each one was about (read
  // from the live titles on 2026-11-13). Sending them all to /products, as before, threw
  // away the topical match a redirect is meant to carry over.
  { source: "/coil.html", destination: "/products/duplex-super-duplex", permanent: true }, // "Duplex 2205 Plate, Coils"
  { source: "/sheets-plates.html", destination: "/products/stainless-steel", permanent: true }, // "Stainless Steel Plate importer"
  { source: "/round-bars.html", destination: "/products/nickel-alloys", permanent: true }, // Hastelloy, 904L, Monel sheet, plate, bar
  { source: "/pipes-tubes.html", destination: "/products/nickel-alloys", permanent: true }, // "Nickel Alloy Pipes, Fittings, Flanges"

  // The old technical-data pages. They were in the live sitemap and the nav, so they
  // are indexed and may carry links; none was covered before.
  { source: "/certificate.html", destination: "/quality", permanent: true },
  { source: "/pipe_chem.html", destination: "/products/stainless-steel", permanent: true },
  { source: "/pipe_data.html", destination: "/products/stainless-steel", permanent: true },
  { source: "/pipe_mech.html", destination: "/products/stainless-steel", permanent: true },
  { source: "/stn_equ.html", destination: "/products/stainless-steel", permanent: true }, // stainless grade equivalents
  { source: "/nickel_chemical.html", destination: "/products/nickel-alloys", permanent: true },
  { source: "/nickel_alloy_cross.html", destination: "/products/nickel-alloys", permanent: true },
  { source: "/nickel_bars.html", destination: "/products/nickel-alloys", permanent: true },

  // '/scrap.html' is deliberately absent pending a decision on whether scrap is
  // still a live product line. Until then it should 404 rather than mislead.
  //
  // Not redirectable on static hosting: /images/*.pdf (certificates, one of them the
  // 2022 ISO certificate that must not stay public) and /form/web-contact-form.php.
];

/**
 * Search copy for the pages that carry the site's buying-intent keywords.
 *
 * One page, one intent. Each entry below targets a single primary search and a
 * few close variants, and no two pages share a primary — so the home page does
 * not compete with the titanium pages, a family page does not compete with its
 * grades, and the industry pages answer "what do I use for X" rather than "who
 * sells Y". The full keyword list, with the intent and the page each belongs to,
 * is in SEO_KEYWORD_MAP.md at the repository root.
 *
 * Rules for editing this file:
 *  - Titles are candidates, richest first; fitTitle() takes the first that fits
 *    the 60-character budget, so a longer variant can sit ahead of a short one.
 *  - Say only what the catalogue supports: grades that are listed, forms that are
 *    confirmed, standards that are published, certificates that are held.
 *  - "Stockist" and "Mumbai" are the words buyers search; "manufacturer" is used
 *    only for nickel strip and busbars, the one thing made in-house.
 *  - No prices. The page can say a quote is available; it cannot say what it is.
 */

export type PageSeo = {
  /** Title candidates, before the " | Ramani Steel House" suffix. */
  titles: string[];
  /** Meta description, aiming for 140-160 characters. */
  description: string;
  /** The on-page H1, where it should differ from the page's plain name. */
  h1?: string;
};

export const HOME_SEO: PageSeo = {
  titles: [
    "Nickel Alloy, Titanium & Stainless Steel Stockist in Mumbai",
    "Nickel Alloy, Titanium & Stainless Stockist in Mumbai",
    "Nickel, Titanium & Stainless Steel Stockist, Mumbai",
  ],
  description:
    "Stockist and supplier of Inconel, Hastelloy, titanium, duplex and stainless steel since 1974, and manufacturer of nickel strip and busbars in Mumbai.",
};

/**
 * Grade pages whose wording follows what buyers were found to type (Google's
 * search suggestions, December 2026) instead of the generated title.
 */
export const PRODUCT_SEO: Record<string, PageSeo> = {
  "nickel-200": {
    titles: ["Nickel 200 Sheet, Strip & Round Bar Supplier in Mumbai", "Nickel 200 Supplier in Mumbai, India"],
    description:
      "Nickel 200 (UNS N02200, ASTM B162) sheet, plate, strip and round bar from Ramani Steel House, Mumbai. Composition and Nickel 201 comparison. Request an offer.",
  },
  "nickel-n6": {
    titles: ["Nickel N6 Strip & Sheet Supplier in Mumbai | Ni 99.5", "Nickel N6 Supplier in Mumbai, India"],
    description:
      "Nickel N6 (GB/T 5235, 99.5% nickel min) pure nickel strip, sheet and bar from Ramani Steel House, Mumbai. Composition and Nickel 200 comparison.",
  },
};

/** Category pages, by category slug. */
export const CATEGORY_SEO: Record<string, PageSeo> = {
  titanium: {
    titles: [
      "Titanium Gr 2, 5 & 7 Stockist in Mumbai | Sheet, Plate, Bar",
      "Titanium Stockist in Mumbai: Sheet, Plate & Round Bar",
      "Titanium Stockist in Mumbai, India",
    ],
    description:
      "Titanium Grade 1 to 23 as sheet, plate and round bar (ASTM B265, B348), plus Ti-6Al-4V and CP Grade 2 powder. Mumbai stock, mill test certificates. Request an offer.",
    h1: "Titanium Stockist in Mumbai: Sheet, Plate, Round Bar & Powder",
  },
  "nickel-alloys": {
    titles: [
      "Nickel Alloys Stockist in Mumbai: Inconel, Monel, Hastelloy",
      "Nickel Alloys Stockist in Mumbai, India",
    ],
    description:
      "Inconel, Incoloy, Monel, Hastelloy and Nimonic for high-temperature and corrosive service, from Mumbai stock with mill test certificates. Request an offer.",
    h1: "Nickel Alloys Stockist in Mumbai: Inconel, Monel, Hastelloy & More",
  },
  inconel: {
    titles: [
      "Inconel 625, 718, 600 Stockist in Mumbai | Plate, Sheet, Bar",
      "Inconel 625, 718 & 600 Stockist in Mumbai, India",
      "Inconel Stockist in Mumbai, India",
    ],
    description:
      "Inconel 600, 601, 625, 718, X-750 and other grades from Mumbai stock, with mill test certificates and cut-to-size service. Send grade and size for an offer.",
    h1: "Inconel Stockist in Mumbai: 625, 718, 600, 601 & More",
  },
  incoloy: {
    titles: [
      "Incoloy 800H, 825, 800HT Stockist in Mumbai, India",
      "Incoloy 800H & 825 Stockist in Mumbai, India",
      "Incoloy Stockist in Mumbai, India",
    ],
    description:
      "Incoloy 330, 800, 800H, 800HT, 825, 909 and 925 for high-temperature and sour-service duty, from Mumbai stock with mill test certificates. Request an offer.",
    h1: "Incoloy Stockist in Mumbai: 800H, 825 & Other Grades",
  },
  monel: {
    titles: [
      "Monel 400 & K-500 Stockist in Mumbai | Seawater, Brine Duty",
      "Monel 400 & K-500 Stockist in Mumbai, India",
      "Monel Stockist in Mumbai, India",
    ],
    description:
      "Monel 400, R-405 and K-500 nickel-copper alloys for seawater, brine and reducing-acid service. Supplied from Mumbai with mill test certificates.",
    h1: "Monel Stockist in Mumbai: 400, R-405 & K-500",
  },
  hastelloy: {
    titles: [
      "Hastelloy C276 & C22 Stockist in Mumbai | Sheet, Plate, Bar",
      "Hastelloy C276 & C22 Stockist in Mumbai, India",
      "Hastelloy Stockist in Mumbai, India",
    ],
    description:
      "Hastelloy C276, C22, C4, C2000, X, B3 and G for the most aggressive acids, from Mumbai stock with mill test certificates. Send grade and size for an offer.",
    h1: "Hastelloy Stockist in Mumbai: C276, C22 & Other Grades",
  },
  nimonic: {
    titles: [
      "Nimonic 75, 80A & 90 Stockist in Mumbai, India",
      "Nimonic Stockist in Mumbai, India",
    ],
    description:
      "Nimonic 75, 80A and 90 nickel-chromium alloys for creep-resistant service at temperature. Supplied from Mumbai with mill test certificates. Request an offer.",
    h1: "Nimonic Stockist in Mumbai: 75, 80A & 90",
  },
  "pure-nickel": {
    titles: [
      "Nickel 200 & 201 Stockist in Mumbai | Pure Nickel",
      "Pure Nickel 200 & 201 Stockist in Mumbai, India",
      "Pure Nickel Stockist in Mumbai, India",
    ],
    description:
      "Nickel 200, 201, N6 and 270 for chemical, chlor-alkali, electrical and battery use, held in Mumbai stock. Mill test certificates supplied. Request an offer.",
    h1: "Pure Nickel 200 & 201 Stockist in Mumbai",
  },
  "stainless-steel": {
    titles: [
      "Stainless Steel 304, 316L Stockist in Mumbai | Plate, Sheet",
      "Stainless Steel 304 & 316L Stockist in Mumbai, India",
      "Stainless Steel Stockist in Mumbai, India",
    ],
    description:
      "Stainless steel 304, 304L, 316, 316L, 317L, 321H and 347H from Mumbai stock, with mill test certificates and cut-to-size service. Send grade, size and quantity.",
    h1: "Stainless Steel Stockist in Mumbai: 304, 316L & More",
  },
  "duplex-super-duplex": {
    titles: [
      "Duplex 2205 & Super Duplex 2507 Stockist in Mumbai | Plate",
      "Duplex 2205 & Super Duplex 2507 Stockist in Mumbai",
      "Duplex & Super Duplex Stockist in Mumbai, India",
    ],
    description:
      "Duplex 2205, super duplex 2507 and S32760, plus 17-4PH, 15-5PH and XM-19, from Mumbai stock with mill test certificates. Send grade and size for an offer.",
    h1: "Duplex & Super Duplex Stockist in Mumbai: 2205, 2507, S32760",
  },
  "6mo-stainless": {
    titles: [
      "254 SMO, AL-6XN & 904L Stockist in Mumbai | 6Mo Stainless",
      "254 SMO & 904L Stockist in Mumbai | 6Mo Stainless",
      "6Mo Stainless Steel Stockist in Mumbai, India",
    ],
    description:
      "6Mo super-austenitic stainless (254 SMO, SMO 654, AL-6XN, 904L, Alloy 926) for seawater and high-chloride duty where 316L is not enough. From Mumbai.",
    h1: "6Mo Stainless Steel Stockist in Mumbai: 254 SMO, AL-6XN, 904L",
  },
  "special-stainless": {
    titles: [
      "Alloy 20, 253MA & 330 Stockist in Mumbai | Special Stainless",
      "Alloy 20 & 253MA Stockist in Mumbai, India",
      "Special Stainless Steel Stockist in Mumbai, India",
    ],
    description:
      "Alloy 20, 28, 31, 59, 253MA and 330: heat and corrosion resistant stainless for furnace, kiln and aggressive chemical service. Supplied from Mumbai.",
    h1: "Special Stainless Steel Stockist: Alloy 20, 253MA, 330 & More",
  },
  busbars: {
    titles: [
      "Copper & Aluminium Busbar Manufacturer in Mumbai",
      "Copper Busbar Manufacturer in Mumbai",
    ],
    description:
      "Copper, aluminium, nickel-plated and clad busbars made to your drawing for EV, solar and storage battery packs. Cut, punched and finished in Mumbai.",
    h1: "Copper, Aluminium & Clad Busbar Manufacturer in Mumbai",
  },
  "metal-powder": {
    titles: [
      "Metal Powders for Additive Manufacturing, Mumbai",
      "Metal Powder for Additive Manufacturing, Mumbai",
      "Metal Powders for Additive Manufacturing",
    ],
    description:
      "Gas and plasma atomised spherical powder for 3D printing: Ti-6Al-4V, CP titanium, Inconel 625 and 718, SS316L, CoCrMo, H13, MS1, AlSi10Mg.",
    h1: "Metal Powders for Additive Manufacturing",
  },
};

/** Titanium form pages, by form slug. */
export const FORM_SEO: Record<string, PageSeo> = {
  "titanium-round-bars": {
    titles: [
      "Titanium Round Bar Stockist Mumbai | Gr 2, 5, 7 | ASTM B348",
      "Titanium Round Bar Stockist in Mumbai | ASTM B348",
      "Titanium Round Bar Stockist in Mumbai, India",
    ],
    description:
      "Titanium round bar (rod) in pure and alloy grades to ASTM B348 / ASME SB-348. Diameter weight chart, finishes and mill test certificates. Stockist in Mumbai.",
    h1: "Titanium Round Bar (Rod) Stockist & Supplier in Mumbai, India",
  },
  "titanium-sheets": {
    titles: [
      "Titanium Sheet Stockist in Mumbai | Grade 2, 5 | ASTM B265",
      "Titanium Sheet Stockist in Mumbai | ASTM B265",
      "Titanium Sheet Stockist in Mumbai, India",
    ],
    description:
      "Titanium sheet in pure and alloy grades to ASTM B265 / ASME SB-265. Sizes, weight chart, finishes and mill test certificates. Stockist in Mumbai.",
    h1: "Titanium Sheet Stockist & Supplier in Mumbai, India",
  },
  "titanium-plates": {
    titles: [
      "Titanium Plate Stockist in Mumbai | Grade 2, 5 | ASTM B265",
      "Titanium Plate Stockist in Mumbai | ASTM B265",
      "Titanium Plate Stockist in Mumbai, India",
    ],
    description:
      "Titanium plate in commercially pure and alloy grades to ASTM B265 / ASME SB-265. Thickness ranges, weight chart and mill test certificates. Stockist in Mumbai.",
    h1: "Titanium Plate Stockist & Supplier in Mumbai, India",
  },
};

/** Industry pages, by industry slug. */
export const INDUSTRY_SEO: Record<string, PageSeo> = {
  aerospace: {
    titles: [
      "Aerospace Titanium & Nickel Alloys Stockist | AS9120, Mumbai",
      "Aerospace Titanium & Nickel Alloys Stockist, Mumbai",
    ],
    description:
      "Titanium, Inconel and precipitation-hardening stainless for airframe, engine and fastener work. AS9120:2018-certified stockist in Mumbai.",
    h1: "Aerospace Titanium & Nickel Alloys Stockist in India",
  },
  "oil-and-gas": {
    titles: [
      "Duplex, Super Duplex & Nickel Alloys for Oil & Gas | Mumbai",
      "Oil & Gas Duplex & Nickel Alloys Stockist, Mumbai",
    ],
    description:
      "Duplex, super duplex, 6Mo and nickel alloys for downhole, offshore and sour-service conditions, supplied from Mumbai with mill test certificates.",
    h1: "Duplex, Super Duplex & Nickel Alloys for Oil & Gas",
  },
  chemical: {
    titles: [
      "Hastelloy, Inconel & Nickel for Chemical Plant | Mumbai",
      "Chemical Process Alloys Stockist in Mumbai, India",
    ],
    description:
      "Hastelloy, Inconel, Monel and duplex for reactors, heat exchangers and piping in acid and chloride service. Stockist in Mumbai with mill test certificates.",
    h1: "Corrosion-Resistant Alloys for Chemical Processing",
  },
  pharmaceutical: {
    titles: [
      "316L & Hygienic Stainless for Pharma Plant | Stockist Mumbai",
      "Pharmaceutical Stainless & Alloys Stockist in Mumbai",
    ],
    description:
      "Hygienic-grade stainless steel and nickel alloys for process vessels, piping and clean-in-place systems, supplied from Mumbai with mill test certificates.",
    h1: "Stainless Steel and Alloys for Pharmaceutical Process Plant",
  },
  automobile: {
    titles: [
      "Automotive Stainless, Nickel Strip & Busbars | Mumbai",
      "Automotive Alloys & Busbars Stockist in Mumbai, India",
    ],
    description:
      "Stainless steel, nickel strip and precision components for vehicle and battery assemblies. Nickel strip and busbars made in-house; stainless from stock.",
    h1: "Materials for Automotive and EV Manufacturing",
  },
  "ev-battery": {
    titles: [
      "Lithium-Ion Battery Busbar Maker | Mumbai",
      "Lithium-Ion & EV Battery Busbars, Mumbai",
    ],
    description:
      "Copper, aluminium, plated and clad busbars for lithium-ion battery packs in EV, solar and energy storage, made to your drawing in Mumbai.",
    h1: "Busbars for Lithium-Ion Battery Manufacturers",
  },
  medical: {
    titles: [
      "Medical Implant Titanium & Cobalt-Chrome | Mumbai",
      "Titanium Grade 23 ELI & CoCrMo for Implants, Mumbai",
    ],
    description:
      "Ti-6Al-4V ELI, commercially pure titanium and cobalt-chrome for medical implants, as bar, sheet and plate or as spherical powder for 3D printing. Supplied from Mumbai.",
    h1: "Titanium and Cobalt-Chrome for Medical Implants",
  },
  construction: {
    titles: [
      "Construction Stainless Steel Stockist in Mumbai, India",
      "Stainless Steel for Construction | Stockist Mumbai",
    ],
    description:
      "Structural and architectural stainless steel for building, infrastructure and cladding, supplied from Mumbai with mill test certificates.",
    h1: "Stainless Steel for Construction and Architecture",
  },
  electrical: {
    titles: [
      "Pure Nickel, Copper & Plated Conductors | Stockist Mumbai",
      "Electrical Nickel & Copper Conductors Stockist, India",
    ],
    description:
      "Pure nickel, copper and nickel-plated conductors for electrical connection, contact and current-carrying parts. Strip and busbars made in-house in Mumbai.",
    h1: "Nickel and Copper for Electrical Applications",
  },
};

/** Company and utility pages. */
export const PAGE_SEO = {
  products: {
    titles: ["Product Range: Nickel Alloys, Titanium, Duplex, Stainless", "Nickel Alloy, Titanium & Stainless Steel Products"],
    description:
      "Pure nickel, Inconel, Incoloy, Monel, Hastelloy, Nimonic, titanium, stainless steel, duplex, super duplex, 6Mo, metal powder and busbars, from Mumbai stock.",
    h1: "Nickel Alloys, Stainless Steel, Titanium & Busbars Product Range",
  },
  about: {
    titles: ["About Ramani Steel House | Metal Stockist in Mumbai Since 1974", "About Ramani Steel House | Metal Stockists Since 1974"],
    description:
      "Family-owned Mumbai firm importing and stockholding nickel alloys, stainless steel and titanium since 1974, working with Nippon Steel Stainless Steel Corporation.",
  },
  quality: {
    titles: ["AS9120 & ISO 9001 Certified Metal Stockist | Mumbai", "AS9120, ISO 9001 Certified Stockist, Mumbai"],
    description:
      "Certified to AS9120:2018 for aerospace stockist distributors, ISO 9001:2015 and ISO 14001. Download the certificates and see our documentation policy.",
    h1: "AS9120 and ISO 9001 certified metal stockist",
  },
} satisfies Record<string, PageSeo>;

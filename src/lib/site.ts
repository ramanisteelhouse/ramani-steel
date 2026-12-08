/**
 * Verified company facts.
 *
 * Every value here traces to BUSINESS_REQUIREMENTS.md §1 — the brochure and company
 * documents. Nothing in this file may be invented. Values the business has not yet
 * supplied are `null` and the UI must handle that by omitting the element, never by
 * substituting a plausible-looking placeholder.
 *
 * At runtime `site_settings` overrides the contact block, so the sales team can change
 * a phone number without a deploy. This file is the build-time default and the
 * single source of truth for facts that are not editable content.
 */

/**
 * Profiles the company controls on third-party platforms.
 *
 * Each was checked against identity we already hold before being listed here,
 * because a wrong profile in `sameAs` tells search engines the company is an
 * entity it is not:
 *  - IndiaMART storefront carries the Habib Building, C.P. Tank Road address and
 *    the GST number on the company's own registration certificate.
 *  - TradeIndia profile carries the same GST number, the same address and 1974.
 *  - LinkedIn page carries the same address and founding year.
 *
 * These feed `sameAs` in the Organization schema, which is how a search engine
 * joins the listings, the website and the company into one entity. Consistency is
 * the whole point: the same name, address and trade role in every one.
 */
export const VERIFIED_LISTINGS = [
  {
    platform: "IndiaMART",
    url: "https://www.indiamart.com/ramanisteelhouse/",
    matched: "GST number and C.P. Tank Road address",
  },
  {
    platform: "TradeIndia",
    url: "https://www.tradeindia.com/ramani-steel-house-316328/",
    matched: "GST number, address and year established",
  },
  {
    platform: "LinkedIn",
    url: "https://in.linkedin.com/company/ramani-steel-house",
    matched: "Address and year established",
  },
] as const;

/**
 * The trade roles the company may describe itself by.
 *
 * Not marketing vocabulary — every term here is inside the scope of an audited
 * certificate: AS9120:2018 certifies "importer, stockholder, exporter and
 * distributor", and ISO 9001:2015 adds "supplier" and, narrowly,
 * "manufacturer of pure nickel strips and busbars".
 *
 * That last one is the reason this list exists. "Manufacturer" is true of the
 * busbar and sheet-metal work and false of the mill products we stock, so it is
 * held separately and must never be applied to a grade page.
 */
export const SUPPLY_ROLES = [
  "Supplier", "Stockist", "Stockholder", "Distributor", "Importer", "Exporter",
] as const;

/**
 * The only scope in which the company manufactures: the ISO 9001:2015 certificate
 * QMS/6E0F/1026 names pure nickel strips and busbars. Sheet metal components are
 * not on that certificate, so they are not part of this certified scope.
 */
export const MANUFACTURING_SCOPE = "pure nickel strips and busbars";

export const SITE = {
  name: "Ramani Steel House",
  shortName: "RSH",
  legalForm: "Partnership firm",
  foundedYear: 1974,
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.ramanisteel.com",

  /** Brochure positioning line, reworded to "supplier and stockist" at the owner's direction. */
  tagline:
    "India's leading supplier and stockist of Nickel & Nickel-based Alloys, Stainless Steel, Titanium & Titanium Alloys, Duplex, Super Duplex and High-Performance Stainless Steel materials, and manufacturer of nickel strips and busbars.",

  address: {
    line: "65/73, C.P. Tank Road",
    city: "Mumbai",
    state: "Maharashtra",
    postalCode: "400004",
    country: "India",
    countryCode: "IN",
  },

  /**
   * The company's own Google Business profile (knowledge graph id /g/1tvq2lf_),
   * shared by the business. Used for "Get directions" and schema `hasMap`.
   */
  mapUrl: "https://share.google/UM6rwsbngMvR9PNux",

  /**
   * Keyless Google Maps embed. Searches name plus address, so the pin lands on
   * the business listing rather than on an invented coordinate.
   */
  mapEmbedUrl:
    "https://www.google.com/maps?q=Ramani+Steel+House,+65%2F73+C.P.+Tank+Road,+Mumbai+400004&output=embed",

  phones: ["+91 22 6636 2224", "+91 22 2242 1388"],
  /** Sales mobiles, listed after the landlines. */
  mobiles: ["+91 80976 53930", "+91 81691 82418"],
  email: "mac@ramanisteel.com",
  /** Every address that takes enquiries; the first is the main one. */
  emails: ["mac@ramanisteel.com", "mayank@ramanisteel.com", "ramanioffice@gmail.com"],

  /** The WhatsApp number behind the floating button and the Contact page link. */
  whatsapp: "+91 80976 53930" as string | null,

  /**
   * [CONTENT REQUIRED] — the Google review link (Business Profile → "Ask for reviews",
   * a g.page/r/…/review address). The "Review us on Google" link on the Contact page
   * stays hidden until this is supplied. Not the same as mapUrl, which opens the
   * profile rather than the review box.
   */
  reviewUrl: null as string | null,

  /**
   * Statutory registrations.
   *
   * Read from the government certificates on the company share, not from a
   * third-party listing:
   *  - GST from the Form GST REG-06 Registration Certificate (registered
   *    01/07/2017). The number also matches the company's IndiaMART storefront.
   *  - IEC from the DGFT Importer-Exporter Code certificate, issued 01/04/1993 —
   *    which is itself evidence of more than three decades of import activity.
   *
   * No CIN: a partnership firm is not registered under the Companies Act and
   * does not have one. That gap is closed, not outstanding.
   */
  gstNumber: "27AAAFR8488B1Z1" as string | null,
  panNumber: "AAAFR8488B" as string | null,
  iecCode: "0393066606" as string | null,

  /**
   * Organization `sameAs`: the verified third-party profiles above.
   *
   * Only profiles whose identity details match the company's own documents are
   * listed — see VERIFIED_LISTINGS. Directory pages the company does not control
   * are deliberately excluded: they are citations, not the entity speaking.
   */
  socialLinks: VERIFIED_LISTINGS.map((l) => l.url) as readonly string[],
} as const;

/**
 * When the content of the grade and form pages was last edited. Shown to readers
 * and sent as `dateModified`, so bump it only when the page content really
 * changes. It says the page was updated, not that the figures were re-checked
 * against the current standard editions — see the sourcing note in
 * material-standards.ts.
 */
export const CONTENT_UPDATED = "2026-11-05";

/** The date to show and publish: the later of the content edit and a row's own edit. */
export function updatedOn(updatedAt?: string | null): { iso: string; label: string } {
  const row = updatedAt ? updatedAt.slice(0, 10) : "";
  const iso = row > CONTENT_UPDATED ? row : CONTENT_UPDATED;
  const label = new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  });
  return { iso, label };
}

/**
 * Years in business, computed so it never goes stale in copy.
 *
 * Counted inclusively, with 1974 as year one — the company states 53 years in
 * September 2026, where plain subtraction gives 52 completed years.
 *
 * The count turns over in September, not January: the business states it becomes
 * 54 in September 2027, which puts the anniversary in September 1974. A January
 * rollover would have claimed 54 from 1 January 2027, eight months early, and an
 * overstated age is the kind of small false claim a buyer can check.
 */
const ANNIVERSARY_MONTH = 8; // September, zero-indexed as Date reports months.

export function yearsInBusiness(now: Date = new Date()): number {
  const elapsed = now.getFullYear() - SITE.foundedYear;
  return now.getMonth() >= ANNIVERSARY_MONTH ? elapsed + 1 : elapsed;
}

/**
 * The Nippon Steel partnership.
 *
 * Scope is deliberately narrow and must stay that way: hot-rolled plates only.
 * See BUSINESS_REQUIREMENTS.md §3.2 — it must never be attached to busbars,
 * metal powder, or the catalogue generally.
 */
export const NIPPON_PARTNERSHIP = {
  /**
   * The letter of intent from NSSC to Ramani Steel House, 8 June 2023. It is a
   * statement of intent to collaborate, not an appointment or an agency, and the
   * site's wording must not say more than that.
   */
  letter: {
    from: "Nippon Steel Stainless Steel Corporation (NSSC)",
    date: "8 June 2023",
    subject: "Letter of Intention",
    /** The company's own transcription. Quoted as written; do not polish it. */
    body: "We, NIPPON STEEL Stainless Steel Corporation, hereby express our firm intention to collaborate with RAMANI STEEL HOUSE to Stockholding & Distribution, Sales, jointly promote and expand the business of Stainless Steel Plates and Nickel Alloys Plates produced by us in India establishing mutual and tight relationship between the both companies.",
  },
  partners: [
    "Nippon Steel Stainless Steel Corporation (NSSC)",
    "Nippon Steel Trading Corporation (NST)",
  ],
  country: "Japan",
  scope: "Stainless Steel and Nickel Alloy Series Hot Rolled Plates",
  activities: ["stockholding", "distribution", "sales"],
  /** "stockholding, distribution and sales" */
  activitiesText: "stockholding, distribution and sales",
} as const;

/** Sourcing network, from the brochure. */
export const SOURCING_COUNTRIES = [
  "Japan", "Germany", "South Korea", "China", "Taiwan", "Thailand",
  "Netherlands", "Belgium", "France", "United Kingdom", "Finland", "Italy",
] as const;

/**
 * The forms a family is supplied in, where the business has said so.
 *
 * Titanium is supplied as sheet, plate and round bar — confirmed by the owner —
 * and not as pipe or tube, which the catalogue-wide list below might otherwise
 * suggest. Where a family appears here these override the forms read from the
 * product file, because that file is a record of sizes once listed, not a
 * statement of what is sold. Families not listed keep using the product file.
 */
export const FAMILY_SALE_FORMS: Record<string, readonly string[]> = {
  titanium: ["Sheet", "Plate", "Round Bar"],
};

/**
 * The company brochure. A public file by nature of a static site — see
 * brochure-gate.tsx — so it is kept out of robots.txt and not linked directly.
 */
export const BROCHURE_PATH = "/documents/ramani-steel-company-brochure.pdf";

/** Product forms, from the brochure. */
export const PRODUCT_FORMS = [
  "Sheets", "Plates", "Coil", "Round Bars", "Flat Bars",
  "Pipes", "Tubes", "Wires", "Precision Strip Coils",
] as const;

/** Processing capability, from the brochure. */
export const PROCESSING = [
  "Stamping", "Punching", "Laser Cutting", "Waterjet Cutting",
  "Slitting", "Shearing", "Band Saw Cutting",
] as const;

/** Core values, verbatim. */
export const CORE_VALUES = [
  "Integrity", "Collaboration", "Innovation", "Trust", "Constant Evolution",
  "Quality", "Sustainability", "Diversity", "Research Oriented",
] as const;

export const VISION =
  "To support industries develop world class technology with high quality, functional metals and metal products at most competitive prices with on-time delivery.";

export const MISSION =
  "To continually stay updated with the trends in the industry and to deliver practical, applicable, competent finest class products according to customer demands.";

/**
 * Production and tool-room equipment, from RSH - Busbar Division.pdf.
 *
 * Real machines with real makes and years. This is the strongest capability proof
 * the company has, and it beats any generic "state of the art facility" claim.
 *
 * NOTE: the source PDF's list continued past the extraction cutoff. Re-verify and
 * complete before treating this as the full inventory.
 */
export const EQUIPMENT = [
  { machine: "20 Ton Power Press", make: "V Parmar (India)", year: 2023, capacity: "57,600 pcs/day" },
  { machine: "30 Ton Power Press", make: "Wakefield Rhodes", year: 2008, capacity: "52,800 pcs/day" },
  { machine: "40 Ton Power Press", make: "Hordern Mason & Edwards Ltd", year: 2010, capacity: "67,200 pcs/day" },
  { machine: "40 Ton Power Press", make: "Godrej", year: 2002, capacity: "52,800 pcs/day" },
  { machine: "20 Ton Power Press", make: "Remiremont (France)", year: 2006, capacity: "86,400 pcs/day" },
  { machine: "Hand Press", make: "SK", year: 2008, capacity: "5,000 pcs/day" },
  { machine: "Surface Grinding Machine", make: "John Shipman", year: 2002, capacity: 'Bed 6" x 18"' },
  { machine: "Drilling Machine", make: "SK", year: 2018, capacity: null },
] as const;

/**
 * Certifications.
 *
 * Every field below was read out of the actual certificate PDFs on the company
 * share — numbers, dates and scopes are transcribed, not summarised. The PDFs
 * themselves are served from /documents so a buyer's QA department can download
 * the original rather than trust a claim on a web page.
 *
 * `certificateNumber: null` means the field genuinely could not be read. Both
 * ISO 14001 PDFs are image-only scans with no text layer, and this machine has no
 * OCR, so those fields are unknown rather than guessed.
 */
export type Certification = {
  name: string;
  standard: string;
  certificateNumber: string | null;
  issuedBy: string | null;
  issuedOn: string | null;
  /**
   * Shown on the Quality page as "Valid until", and omitted when null. Update it
   * with every renewal: a static page keeps printing whatever date it was given.
   */
  expiresOn: string | null;
  scope: string;
  documentPath: string;
  /** Why a buyer should care. Kept factual, not promotional. */
  relevance: string;
};

export const CERTIFICATIONS: Certification[] = [
  {
    name: "AS9120:2018",
    standard: "Quality Management Systems: Aerospace Requirements for Stockist Distributors",
    certificateNumber: "UQ-2024102430",
    issuedBy: "UK Certifications",
    issuedOn: "2024-10-24",
    expiresOn: "2027-10-23",
    scope:
      "Importer, stockholder, exporter and distributor of ferrous and non-ferrous metals including stainless steel, nickel and nickel alloys, titanium and alloys, cobalt alloys, tantalum and alloys, aluminium and alloys, copper and alloys, and alloy steels, in sheets, plates, round bars, profiles, pipes, tubes, fittings, strips, shims, coils, foils and wires.",
    documentPath: "/documents/as9120-2018.pdf",
    relevance:
      "The aerospace standard written specifically for stockist distributors. It covers traceability, counterfeit-part prevention and records retention. These are the controls an aerospace buyer audits before approving a supplier.",
  },
  {
    name: "ISO 9001:2015",
    standard: "Quality Management Systems",
    certificateNumber: "QMS/6E0F/1026",
    issuedBy: "Quality Control Certification",
    issuedOn: "2026-10-07",
    expiresOn: "2029-10-06",
    scope:
      "Distributor, import and export, stockholder and supplier of stainless steel, titanium and alloys, duplex, super duplex, nickel alloys, exotic alloys, super alloys and copper, and manufacturer of pure nickel strips and busbars.",
    documentPath: "/documents/iso-9001-2015.pdf",
    relevance:
      "The general quality management standard, covering how orders, inspection and non-conformances are controlled.",
  },
  {
    name: "ISO 14001",
    standard: "Environmental Management Systems",
    certificateNumber: null,
    issuedBy: null,
    issuedOn: null,
    expiresOn: null,
    scope: "Environmental management system covering the company's operations.",
    documentPath: "/documents/iso-14001.pdf",
    relevance:
      "Environmental management, increasingly requested in supplier qualification questionnaires.",
  },
];

/**
 * Registered addresses.
 *
 * The ISO 9001:2015 certificate QMS/6E0F/1026 names the CP Tank Road head office
 * only. The Vasai East works is not named on it, so no copy may say both addresses
 * are certified.
 */
export const LOCATIONS = [
  {
    label: "Head office",
    lines: [
      "Ground Floor, 65/73, Habib Building",
      "C.P. Tank Road",
      "Mumbai 400 004, Maharashtra, India",
    ],
  },
  {
    label: "Works",
    lines: [
      "Gala No. 22, Dewan and Shah Industrial Estate No. 4",
      "Navghar, Vasai East",
      "Palghar 401 202, Maharashtra, India",
    ],
  },
] as const;

/**
 * Third-party trademarks appearing in the catalogue.
 *
 * Standing rule since 2026-07-27: mark on first use and carry a disclaimer.
 * See BUSINESS_REQUIREMENTS.md §3.6.
 */
/**
 * The registered marks a product page uses, by trademark owner and product name.
 *
 * Haynes International owns both HASTELLOY® and HAYNES®, so a Hastelloy page names
 * both. Other owners' pages name the one mark in the product's own name; the few
 * names that do not start with the mark (254 SMO, 253 MA) are matched explicitly,
 * because the first word of "254 SMO" is a number, not the mark.
 */
export function trademarkMarks(owner: string, productName: string): string[] {
  if (/haynes/i.test(owner)) return ["HASTELLOY®", "HAYNES®"];
  const name = productName.toUpperCase();
  const known = ["254 SMO", "253 MA", "AL-6XN", "INCONEL", "INCOLOY", "MONEL", "NIMONIC"];
  const hit = known.find((mark) => name.startsWith(mark));
  if (hit) return [`${hit}®`];
  if (/^ALLOY 253\s?MA/.test(name)) return ["253 MA®"];
  return [`${name.split(" ")[0]}®`];
}

/** Families whose category page carries the attribution, with the marks it names. */
export const FAMILY_TRADEMARKS: Record<string, { marks: string[]; owner: string }> = {
  hastelloy: { marks: ["HASTELLOY®", "HAYNES®"], owner: "Haynes International, Inc." },
  inconel: { marks: ["INCONEL®"], owner: "Special Metals Corporation" },
  incoloy: { marks: ["INCOLOY®"], owner: "Special Metals Corporation" },
  monel: { marks: ["MONEL®"], owner: "Special Metals Corporation" },
  nimonic: { marks: ["NIMONIC®"], owner: "Special Metals Corporation" },
};

export const TRADEMARK_DISCLAIMER =
  "INCONEL®, INCOLOY®, MONEL® and NIMONIC® are registered trademarks of Special Metals Corporation. HASTELLOY® and HAYNES® are registered trademarks of Haynes International, Inc. AL-6XN® is a registered trademark of ATI Properties, Inc. 254 SMO® and 253 MA® are registered trademarks of Outokumpu. Ramani Steel House is an independent stockholder and is not affiliated with, endorsed by, or sponsored by these trademark owners. Grade names are used solely to identify the material specification supplied.";

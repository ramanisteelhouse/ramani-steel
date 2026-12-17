/**
 * UNS and ASTM designations for every powder, and the facts read off our own pack
 * labels. One table so the product page, the category table and the search index
 * cannot disagree.
 *
 * SOURCES
 *  - UNS and ASTM alloy specifications: the company datasheets (powder-datasheets.ts)
 *    first. Where a datasheet is silent, only a published designation is added:
 *    MS1 = 18Ni300, UNS K93120, AMS 6514 (Osprey/Sandvik, EOS); H13 = ASTM A681;
 *    15-5PH = ASTM A564 type XM-12; Al 99.5 = ASTM B491 (wrought alloy 1050).
 *  - Where no number exists, the page SAYS SO. A near-match is never printed:
 *    UNS A03600 is a different aluminium casting alloy from AlSi10Mg, UNS R07005
 *    needs 99.95 % tungsten (ours is 99.0 % minimum), and UNS does not cover
 *    ceramics such as alumina.
 *  - Test methods are those the datasheet quotes.
 *  - Pack facts are transcribed from photographs of the labels. A lot number
 *    belongs to one batch, and every page using it says so.
 */
import { powderSheet } from "@/lib/powder-datasheets";

export type PowderDesignation = {
  /** The UNS number, or null where none is assigned. */
  uns: string | null;
  /** Why there is no number. Shown in place of one. */
  unsNote?: string;
  /** The short form for a grade card, where there is no number to show. */
  badge?: string;
  /** ASTM alloy or product specifications for this material. */
  astm: string[];
  /** Other standards worth showing where ASTM has none, or alongside. */
  other?: string[];
  /** Powder shape. */
  shape: string;
};

const SPHERICAL = "Spherical";
const NO_UNS = "Not assigned";

export const POWDER_DESIGNATIONS: Record<string, PowderDesignation> = {
  "powder-ss316l": { uns: "S31603", astm: ["ASTM F3184"], shape: SPHERICAL },
  "powder-17-4ph": { uns: "S17400", astm: ["ASTM F899"], shape: SPHERICAL },
  "powder-15-5ph": { uns: "S15500", astm: ["ASTM A564 (XM-12)"], shape: SPHERICAL },
  "powder-h13": { uns: "T20813", astm: ["ASTM A681"], shape: SPHERICAL },
  "powder-ms1": { uns: "K93120", astm: [], other: ["AMS 6514 (18Ni300)", "EN 1.2709"], shape: SPHERICAL },
  "powder-inconel-718": { uns: "N07718", astm: ["ASTM F3055"], other: ["AMS 5662", "AMS 5664"], shape: SPHERICAL },
  "powder-inconel-625": { uns: "N06625", astm: ["ASTM F3056"], other: ["AMS 5666", "AMS 5837"], shape: SPHERICAL },
  "powder-inconel-939": { uns: null, badge: "No UNS assigned", unsNote: NO_UNS, astm: [], shape: SPHERICAL },
  "powder-ti64": { uns: "R56400", astm: ["ASTM F2924", "ASTM F1472", "ASTM B348 Grade 5"], shape: SPHERICAL },
  "powder-ti64-eli": { uns: "R56401, R56407", astm: ["ASTM F3001", "ASTM F136", "ASTM B348 Grade 23"], shape: SPHERICAL },
  "powder-cpti-gr2": { uns: "R50250 / R50400", astm: ["ASTM F67", "ASTM B348"], other: ["ISO 5832-2"], shape: SPHERICAL },
  "powder-cocrmo": { uns: "R30075", astm: ["ASTM F75", "ASTM F3213"], shape: SPHERICAL },
  "powder-cocrwmo": { uns: null, badge: "No UNS · ISO 22674", unsNote: NO_UNS, astm: [], other: ["ISO 22674 Type 5"], shape: SPHERICAL },
  "powder-cocrw": { uns: null, badge: "No UNS · ISO 22674", unsNote: NO_UNS, astm: [], other: ["ISO 22674 Type 5"], shape: SPHERICAL },
  "powder-alsi10mg": { uns: null, badge: "No UNS · EN AC-43000", unsNote: "Not assigned (EN AC-43000)", astm: ["ASTM F3318"], other: ["AMS 7018"], shape: SPHERICAL },
  "powder-al-7075": { uns: "A97075", astm: ["ASTM B209", "ASTM B211"], shape: SPHERICAL },
  "powder-al-995": { uns: "A91050", astm: ["ASTM B491"], other: ["EN AW-1050A"], shape: SPHERICAL },
  "powder-tungsten": { uns: null, badge: "No UNS assigned", unsNote: "Not assigned (99.0 % W)", astm: [], shape: SPHERICAL },
  "powder-al2o3-nano": { uns: null, badge: "No UNS · ceramic", unsNote: "Not applicable (ceramic)", astm: [], other: ["CAS 1344-28-1"], shape: "Ceramic nanopowder; shape not stated" },
};

export const powderDesignation = (slug: string): PowderDesignation | null => POWDER_DESIGNATIONS[slug] ?? null;

/** The tag on a grade card: the UNS number, or a short statement that there is none. */
export const unsBadge = (slug: string, uns: string | null): string | null => uns ?? POWDER_DESIGNATIONS[slug]?.badge ?? null;

/** What to print in a UNS cell: the number, or why there is none. */
export const unsText = (d: PowderDesignation): string => d.uns ?? d.unsNote ?? NO_UNS;

/** The ASTM test methods the datasheet quotes for this powder, e.g. B822, B213. */
export function astmTestMethods(slug: string): string[] {
  const sheet = powderSheet(slug);
  if (!sheet) return [];
  const text = [sheet.psd.note, ...sheet.properties.rows.map((row) => row[2])].join(" ");
  return [...new Set(text.match(/ASTM B\d+/g) ?? [])];
}

/**
 * What to print in an ASTM cell. An alloy specification where there is one;
 * otherwise it says there is none and gives the ASTM methods the powder is tested by.
 */
export function astmText(slug: string, d: PowderDesignation): string {
  if (d.astm.length > 0) return d.astm.join(", ");
  const tests = astmTestMethods(slug);
  return tests.length > 0 ? `No alloy specification; tested to ${tests.join(", ")}` : "No alloy specification";
}

export type PowderPack = {
  productNo: string;
  cut: string;
  lot?: string;
  quantity: string;
  composition: string;
};

/** Read from the labels in our own pack photographs. */
export const POWDER_PACKS: Record<string, PowderPack> = {
  "powder-ti64": { productNo: "Ti64-15-53", cut: "15 – 53 µm", lot: "Ti64-15-53-062026", quantity: "5 kg", composition: "Ti-6Al-4V" },
  "powder-cocrmo": { productNo: "CoCrMo-15-53", cut: "15 – 53 µm", lot: "CoCrMo-15-53-072026", quantity: "5 kg", composition: "Co-Cr-Mo" },
  "powder-ss316l": { productNo: "SS316L-15-53", cut: "15 – 53 µm", quantity: "25 kg", composition: "Fe-Cr-Ni-Mo" },
  "powder-inconel-718": { productNo: "In718-15-53", cut: "15 – 53 µm", lot: "In718-15-53-042026", quantity: "10 kg", composition: "Ni-Cr-Fe-Nb-Mo" },
};

/**
 * Corrections applied over the database rows (see supabase/migrations/0009), so the
 * site is right even before that migration is run.
 */
export const PRODUCT_NAME_OVERRIDES: Record<string, string> = {
  "powder-cocrwmo": "CoCrWMo Alloy Powder",
  "powder-cocrw": "CoCrW Alloy Powder",
};
export const CATEGORY_SUMMARY_OVERRIDES: Record<string, string> = {
  busbars: "Copper, aluminium, nickel-plated and clad busbars made to your drawing for lithium-ion packs in EV, solar and energy storage, with pure nickel strip for the cell connections.",
  "metal-powder": "Gas-atomised and plasma-atomised spherical metal powder for additive manufacturing, in stainless and tool steel, nickel, titanium, cobalt, aluminium and tungsten grades. Seventeen come with technical datasheets, and we also supply an alumina nanopowder for composites and coatings.",
};
export const CATEGORY_NAME_OVERRIDES: Record<string, string> = {
  "metal-powder": "Metal Powders for Additive Manufacturing",
};

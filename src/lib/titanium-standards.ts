/**
 * Titanium specification data, per grade.
 *
 * WHAT THIS IS: the limits and minimums published in ASTM B265 (strip, sheet and
 * plate) and ASTM B348 (bar and billet), plus the matching UNS and DIN Werkstoff
 * designations. For these grades the two standards agree on chemistry and on
 * annealed minimum tensile properties.
 *
 * WHAT THIS IS NOT: the chemistry or strength of any heat Ramani Steel House has
 * supplied. A buyer receives those on the mill test certificate. Every table built
 * from this module says so, and it must keep saying so — presenting a standard's
 * maximum as a measured value would be a false claim about the material.
 *
 * Cross-check: the company's own product file records Grade 5 against
 * "ASTM B 265, 3.7165", matching the Werkstoff number below.
 *
 * Grade 6 is deliberately absent. Its B348 values were not confirmed to the same
 * standard as the others, so its page renders without these tables rather than
 * with numbers that might be wrong.
 */

export type ChemistryLimit = {
  element: string;
  /** Weight %, maximum unless given as a range. */
  limit: string;
};

export type TitaniumStandard = {
  uns: string;
  werkstoff: string;
  type: "Commercially pure" | "Commercially pure + Pd" | "Alpha-beta alloy" | "Near-alpha alloy";
  densityGcm3: number;
  chemistry: ChemistryLimit[];
  /** Annealed minimums, ASTM B265 / B348. */
  tensileMpa: number;
  yieldMpa: number;
  elongationPct: number;
};

/** Interstitials common to every grade, in the order the standards list them. */
const base = (n: string, c: string, h: string, fe: string, o: string): ChemistryLimit[] => [
  { element: "Nitrogen (N)", limit: n },
  { element: "Carbon (C)", limit: c },
  { element: "Hydrogen (H)", limit: h },
  { element: "Iron (Fe)", limit: fe },
  { element: "Oxygen (O)", limit: o },
];

export const TITANIUM_STANDARDS: Record<string, TitaniumStandard> = {
  "titanium-grade-1": {
    uns: "R50250", werkstoff: "3.7025", type: "Commercially pure", densityGcm3: 4.51,
    chemistry: base("0.03", "0.08", "0.015", "0.20", "0.18"),
    tensileMpa: 240, yieldMpa: 138, elongationPct: 24,
  },
  "titanium-grade-2": {
    uns: "R50400", werkstoff: "3.7035", type: "Commercially pure", densityGcm3: 4.51,
    chemistry: base("0.03", "0.08", "0.015", "0.30", "0.25"),
    tensileMpa: 345, yieldMpa: 275, elongationPct: 20,
  },
  "titanium-grade-3": {
    uns: "R50550", werkstoff: "3.7055", type: "Commercially pure", densityGcm3: 4.51,
    chemistry: base("0.05", "0.08", "0.015", "0.30", "0.35"),
    tensileMpa: 450, yieldMpa: 380, elongationPct: 18,
  },
  "titanium-grade-4": {
    uns: "R50700", werkstoff: "3.7065", type: "Commercially pure", densityGcm3: 4.51,
    chemistry: base("0.05", "0.08", "0.015", "0.50", "0.40"),
    tensileMpa: 550, yieldMpa: 483, elongationPct: 15,
  },
  "titanium-grade-5": {
    uns: "R56400", werkstoff: "3.7165", type: "Alpha-beta alloy", densityGcm3: 4.43,
    chemistry: [
      ...base("0.05", "0.08", "0.015", "0.40", "0.20"),
      { element: "Aluminium (Al)", limit: "5.50 – 6.75" },
      { element: "Vanadium (V)", limit: "3.50 – 4.50" },
    ],
    tensileMpa: 895, yieldMpa: 828, elongationPct: 10,
  },
  "titanium-grade-7": {
    uns: "R52400", werkstoff: "3.7235", type: "Commercially pure + Pd", densityGcm3: 4.51,
    chemistry: [
      ...base("0.03", "0.08", "0.015", "0.30", "0.25"),
      { element: "Palladium (Pd)", limit: "0.12 – 0.25" },
    ],
    tensileMpa: 345, yieldMpa: 275, elongationPct: 20,
  },
  "titanium-grade-9": {
    uns: "R56320", werkstoff: "3.7195", type: "Near-alpha alloy", densityGcm3: 4.48,
    chemistry: [
      ...base("0.03", "0.08", "0.015", "0.25", "0.15"),
      { element: "Aluminium (Al)", limit: "2.5 – 3.5" },
      { element: "Vanadium (V)", limit: "2.0 – 3.0" },
    ],
    tensileMpa: 620, yieldMpa: 483, elongationPct: 15,
  },
  "titanium-grade-12": {
    uns: "R53400", werkstoff: "3.7105", type: "Near-alpha alloy", densityGcm3: 4.51,
    chemistry: [
      ...base("0.03", "0.08", "0.015", "0.30", "0.25"),
      { element: "Molybdenum (Mo)", limit: "0.2 – 0.4" },
      { element: "Nickel (Ni)", limit: "0.6 – 0.9" },
    ],
    tensileMpa: 483, yieldMpa: 345, elongationPct: 18,
  },
  "titanium-grade-23": {
    uns: "R56407", werkstoff: "3.7165 ELI", type: "Alpha-beta alloy", densityGcm3: 4.43,
    chemistry: [
      ...base("0.03", "0.08", "0.0125", "0.25", "0.13"),
      { element: "Aluminium (Al)", limit: "5.5 – 6.5" },
      { element: "Vanadium (V)", limit: "3.5 – 4.5" },
    ],
    tensileMpa: 828, yieldMpa: 759, elongationPct: 10,
  },
};

export function titaniumStandard(slug: string): TitaniumStandard | null {
  return TITANIUM_STANDARDS[slug] ?? null;
}

/** Residual limits stated by both standards, shown as a table footnote. */
export const RESIDUALS_NOTE =
  "Residual elements: each 0.10 max, total 0.40 max. Titanium is the balance.";

// ---------------------------------------------------------------------------
// Theoretical weight
//
// Pure arithmetic from density — no stock claim is made. The sheet size used for
// "per sheet" is 1250 × 2500 mm because that is the most frequent format in the
// company's own titanium product file.
// ---------------------------------------------------------------------------

export const SHEET_FORMAT_MM = { width: 1250, length: 2500 } as const;

const PLATE_THICKNESSES_MM = [0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 25];
const BAR_DIAMETERS_MM = [6, 8, 10, 12, 16, 20, 25, 30, 40, 50, 60, 80, 100];

const round = (n: number, dp: number) => Number(n.toFixed(dp));

export function plateWeights(densityGcm3: number) {
  const sheetAreaM2 = (SHEET_FORMAT_MM.width / 1000) * (SHEET_FORMAT_MM.length / 1000);
  return PLATE_THICKNESSES_MM.map((t) => {
    // kg/m² = density (g/cm³) × thickness (mm)
    const perM2 = densityGcm3 * t;
    return { thicknessMm: t, kgPerM2: round(perM2, 2), kgPerSheet: round(perM2 * sheetAreaM2, 1) };
  });
}

export function barWeights(densityGcm3: number) {
  return BAR_DIAMETERS_MM.map((d) => {
    // kg/m = density (g/cm³) × π/4 × d² (mm²) ÷ 1000
    const perM = (densityGcm3 * Math.PI * d * d) / 4 / 1000;
    return { diameterMm: d, kgPerM: round(perM, perM < 1 ? 3 : 2) };
  });
}

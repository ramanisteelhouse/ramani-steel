/**
 * Specification data, per grade — titanium, nickel alloys, stainless and duplex.
 *
 * WHAT THIS IS: the chemical limits and minimum mechanical properties published
 * in the ASTM product standard for each grade, with its UNS and DIN Werkstoff
 * designations and nominal density.
 *
 * WHAT THIS IS NOT: the chemistry or strength of any heat Ramani Steel House has
 * supplied. Those are reported on the mill test certificate, and every table built
 * from this module says so. Presenting a standard's maximum as a measured value
 * would be a false claim about the material.
 *
 * SOURCING CAVEAT: these values were transcribed from knowledge of the published
 * standards, not read from a copy of each standard on the company share. They are
 * long-established figures, but should be checked against the current edition
 * before anyone quotes them to a customer. Cross-checks available so far: titanium
 * Grade 5 is recorded as "3.7165" in the company product file, Nickel 201 as
 * "DIN 2.4068" in the busbar product database, and the company's own research
 * notes agree on the 304/316, duplex, 321H/347H and 17-4PH/15-5PH chemistry.
 *
 * DELIBERATELY ABSENT, because their values were not confirmed to the same
 * standard: titanium Grade 6, Nickel 270, Monel 400 and R-405, Inconel
 * 602CA, 617, 626, 725 and 751, Incoloy 330, 909 and 925, Hastelloy C4, C2000, B3
 * and G, the Nimonic family, and stainless 310 (S31000, which ASTM A240 does not
 * cover). Their pages render without these tables rather than with numbers that
 * might be wrong.
 *
 * PARTIAL, deliberately:
 *  - No mechanical table where minimums depend on the heat-treated condition
 *    ordered: Monel K-500, Inconel X-750, 17-4PH, 15-5PH — and 303, whose bar
 *    standard sets hardness rather than tensile minimums.
 *  - No Werkstoff number where no single DIN equivalent could be confirmed: 321H,
 *    347H and XM-19. The row is omitted rather than filled with a near-match.
 */

export type ChemistryLimit = {
  element: string;
  /** Weight %, maximum unless given as a range, "min", or "Balance". */
  limit: string;
};

export type MechanicalMinimums = {
  tensileMpa: number;
  yieldMpa: number;
  elongationPct: number;
  /** The condition the minimums apply to, as the standard states it. */
  condition: string;
  /**
   * The standard's own ksi figures, where they differ from a rounded MPa
   * conversion. ASTM A240 gives S32750 as 795 MPa and 116 ksi; converting 795
   * MPa gives 115, which would misquote the standard.
   */
  tensileKsi?: number;
  yieldKsi?: number;
};

export type MaterialStandard = {
  /** Null for a grade with no UNS number of its own, such as the Chinese grade N6. */
  uns: string | null;
  /** Null where no single DIN equivalent is confirmed. */
  werkstoff: string | null;
  type: string;
  densityGcm3: number;
  /** The standards the limits are taken from, e.g. "ASTM B443 / B446". */
  specBasis: string;
  chemistry: ChemistryLimit[];
  chemistryNote?: string;
  mechanical: MechanicalMinimums | null;
  /**
   * Why there is no mechanical table, where the reason is not the default one —
   * minimums that depend on the heat-treated condition ordered.
   */
  noMechanicalReason?: string;
  /**
   * Sheet format for the "kg per sheet" weight column. Only set where the format
   * is grounded in the company's own stock data; omitted otherwise, and the column
   * is dropped rather than using an invented standard size.
   */
  sheetFormatMm?: { width: number; length: number };
};

const el = (element: string, limit: string): ChemistryLimit => ({ element, limit });

// ---------------------------------------------------------------------------
// Titanium — ASTM B265 (strip, sheet, plate) and B348 (bar, billet)
// ---------------------------------------------------------------------------

const TI_BASIS = "ASTM B265 / B348";
const TI_NOTE = "Residual elements: each 0.10 max, total 0.40 max.";
/** Most frequent titanium format in the company's product file. */
const TI_SHEET = { width: 1250, length: 2500 };

const tiBase = (n: string, c: string, h: string, fe: string, o: string): ChemistryLimit[] => [
  el("Nitrogen (N)", n),
  el("Carbon (C)", c),
  el("Hydrogen (H)", h),
  el("Iron (Fe)", fe),
  el("Oxygen (O)", o),
];

const ti = (
  uns: string,
  werkstoff: string,
  type: string,
  densityGcm3: number,
  chemistry: ChemistryLimit[],
  [tensileMpa, yieldMpa, elongationPct]: [number, number, number],
): MaterialStandard => ({
  uns, werkstoff, type, densityGcm3,
  specBasis: TI_BASIS,
  chemistry: [...chemistry, el("Titanium (Ti)", "Balance")],
  chemistryNote: TI_NOTE,
  mechanical: { tensileMpa, yieldMpa, elongationPct, condition: "Annealed" },
  sheetFormatMm: TI_SHEET,
});

// ---------------------------------------------------------------------------
// Nickel alloys — ASTM B-series. Their minimums are specified in ksi, so they are
// held in ksi here and converted, which keeps the source figures recognisable.
// ---------------------------------------------------------------------------

const mpa = (ksiValue: number) => Math.round(ksiValue * 6.894757);

const mech = (
  tensileKsi: number,
  yieldKsi: number,
  elongationPct: number,
  condition: string,
): MechanicalMinimums => ({
  tensileMpa: mpa(tensileKsi),
  yieldMpa: mpa(yieldKsi),
  elongationPct,
  condition,
});

// ---------------------------------------------------------------------------
// Stainless and duplex — ASTM A240 (plate, sheet, strip) unless stated. Bar
// standards such as A276 carry slightly different limits for some grades, so
// these are labelled A240 rather than implying one table covers both.
// ---------------------------------------------------------------------------

const ssBase = (c: string, mn: string, p: string, s: string, si: string): ChemistryLimit[] => [
  el("Carbon (C)", c),
  el("Manganese (Mn)", mn),
  el("Phosphorus (P)", p),
  el("Sulphur (S)", s),
  el("Silicon (Si)", si),
];

const FE_BALANCE = el("Iron (Fe)", "Balance");

const ssMech = (
  tensileMpa: number,
  yieldMpa: number,
  elongationPct: number,
  condition = "Annealed",
): MechanicalMinimums => ({ tensileMpa, yieldMpa, elongationPct, condition });

export const MATERIAL_STANDARDS: Record<string, MaterialStandard> = {
  // --- Titanium ------------------------------------------------------------
  "titanium-grade-1": ti("R50250", "3.7025", "Commercially pure", 4.51,
    tiBase("0.03", "0.08", "0.015", "0.20", "0.18"), [240, 138, 24]),
  "titanium-grade-2": ti("R50400", "3.7035", "Commercially pure", 4.51,
    tiBase("0.03", "0.08", "0.015", "0.30", "0.25"), [345, 275, 20]),
  "titanium-grade-3": ti("R50550", "3.7055", "Commercially pure", 4.51,
    tiBase("0.05", "0.08", "0.015", "0.30", "0.35"), [450, 380, 18]),
  "titanium-grade-4": ti("R50700", "3.7065", "Commercially pure", 4.51,
    tiBase("0.05", "0.08", "0.015", "0.50", "0.40"), [550, 483, 15]),
  "titanium-grade-5": ti("R56400", "3.7165", "Alpha-beta alloy", 4.43,
    [...tiBase("0.05", "0.08", "0.015", "0.40", "0.20"), el("Aluminium (Al)", "5.50 – 6.75"), el("Vanadium (V)", "3.50 – 4.50")],
    [895, 828, 10]),
  "titanium-grade-7": ti("R52400", "3.7235", "Commercially pure + Pd", 4.51,
    [...tiBase("0.03", "0.08", "0.015", "0.30", "0.25"), el("Palladium (Pd)", "0.12 – 0.25")],
    [345, 275, 20]),
  "titanium-grade-9": ti("R56320", "3.7195", "Near-alpha alloy", 4.48,
    [...tiBase("0.03", "0.08", "0.015", "0.25", "0.15"), el("Aluminium (Al)", "2.5 – 3.5"), el("Vanadium (V)", "2.0 – 3.0")],
    [620, 483, 15]),
  "titanium-grade-12": ti("R53400", "3.7105", "Near-alpha alloy", 4.51,
    [...tiBase("0.03", "0.08", "0.015", "0.30", "0.25"), el("Molybdenum (Mo)", "0.2 – 0.4"), el("Nickel (Ni)", "0.6 – 0.9")],
    [483, 345, 18]),
  "titanium-grade-23": ti("R56407", "3.7165 ELI", "Alpha-beta alloy", 4.43,
    [...tiBase("0.03", "0.08", "0.0125", "0.25", "0.13"), el("Aluminium (Al)", "5.5 – 6.5"), el("Vanadium (V)", "3.5 – 4.5")],
    [828, 759, 10]),

  // --- Pure nickel ---------------------------------------------------------
  "nickel-200": {
    uns: "N02200", werkstoff: "2.4066", type: "Commercially pure nickel", densityGcm3: 8.89,
    specBasis: "ASTM B162 / B160",
    chemistry: [
      el("Nickel (incl. cobalt)", "99.0 min"), el("Copper (Cu)", "0.25"), el("Iron (Fe)", "0.40"),
      el("Manganese (Mn)", "0.35"), el("Carbon (C)", "0.15"), el("Silicon (Si)", "0.35"), el("Sulphur (S)", "0.01"),
    ],
    mechanical: mech(55, 15, 40, "Annealed"),
  },
  // GB/T 5235 limits, matched across several published copies of the table.
  // Mechanical minimums differ by product form and temper, so none are quoted.
  // Phosphorus and the trace elements are left to the note: the copies disagree.
  "nickel-n6": {
    uns: null, werkstoff: null, type: "Commercially pure nickel", densityGcm3: 8.89,
    specBasis: "GB/T 5235",
    chemistry: [
      el("Nickel (incl. cobalt)", "99.5 min"), el("Copper (Cu)", "0.10"), el("Iron (Fe)", "0.10"),
      el("Manganese (Mn)", "0.05"), el("Carbon (C)", "0.10"), el("Silicon (Si)", "0.10"),
      el("Magnesium (Mg)", "0.10"), el("Sulphur (S)", "0.005"),
    ],
    chemistryNote: "GB/T 5235 also limits phosphorus and trace elements.",
    mechanical: null,
    noMechanicalReason: "Depends on form and temper",
  },
  "nickel-201": {
    uns: "N02201", werkstoff: "2.4068", type: "Commercially pure nickel, low carbon", densityGcm3: 8.89,
    specBasis: "ASTM B162 / B160",
    chemistry: [
      el("Nickel (incl. cobalt)", "99.0 min"), el("Copper (Cu)", "0.25"), el("Iron (Fe)", "0.40"),
      el("Manganese (Mn)", "0.35"), el("Carbon (C)", "0.02"), el("Silicon (Si)", "0.35"), el("Sulphur (S)", "0.01"),
    ],
    mechanical: mech(50, 12, 40, "Annealed"),
  },

  // --- Monel ---------------------------------------------------------------
  "monel-k500": {
    uns: "N05500", werkstoff: "2.4375", type: "Precipitation-hardening nickel-copper alloy", densityGcm3: 8.44,
    specBasis: "ASTM B865",
    chemistry: [
      el("Nickel (incl. cobalt)", "63.0 min"), el("Copper (Cu)", "27.0 – 33.0"), el("Aluminium (Al)", "2.30 – 3.15"),
      el("Titanium (Ti)", "0.35 – 0.85"), el("Iron (Fe)", "2.0"), el("Manganese (Mn)", "1.5"),
      el("Carbon (C)", "0.25"), el("Silicon (Si)", "0.50"), el("Sulphur (S)", "0.01"),
    ],
    mechanical: null,
  },

  // --- Inconel -------------------------------------------------------------
  "inconel-600": {
    uns: "N06600", werkstoff: "2.4816", type: "Nickel-chromium-iron alloy", densityGcm3: 8.47,
    specBasis: "ASTM B168 / B166",
    chemistry: [
      el("Nickel (incl. cobalt)", "72.0 min"), el("Chromium (Cr)", "14.0 – 17.0"), el("Iron (Fe)", "6.0 – 10.0"),
      el("Carbon (C)", "0.15"), el("Manganese (Mn)", "1.0"), el("Silicon (Si)", "0.50"),
      el("Copper (Cu)", "0.50"), el("Sulphur (S)", "0.015"),
    ],
    mechanical: mech(80, 35, 30, "Annealed"),
  },
  "inconel-601": {
    uns: "N06601", werkstoff: "2.4851", type: "Nickel-chromium-iron alloy", densityGcm3: 8.11,
    specBasis: "ASTM B168 / B166",
    chemistry: [
      el("Nickel (Ni)", "58.0 – 63.0"), el("Chromium (Cr)", "21.0 – 25.0"), el("Aluminium (Al)", "1.0 – 1.7"),
      el("Carbon (C)", "0.10"), el("Manganese (Mn)", "1.0"), el("Silicon (Si)", "0.50"),
      el("Copper (Cu)", "1.0"), el("Sulphur (S)", "0.015"), FE_BALANCE,
    ],
    mechanical: mech(80, 30, 30, "Annealed"),
  },
  "inconel-625": {
    uns: "N06625", werkstoff: "2.4856", type: "Nickel-chromium-molybdenum alloy", densityGcm3: 8.44,
    specBasis: "ASTM B443 / B446",
    chemistry: [
      el("Nickel (Ni)", "58.0 min"), el("Chromium (Cr)", "20.0 – 23.0"), el("Molybdenum (Mo)", "8.0 – 10.0"),
      el("Niobium + tantalum", "3.15 – 4.15"), el("Iron (Fe)", "5.0"), el("Cobalt (Co)", "1.0"),
      el("Carbon (C)", "0.10"), el("Manganese (Mn)", "0.50"), el("Silicon (Si)", "0.50"),
      el("Aluminium (Al)", "0.40"), el("Titanium (Ti)", "0.40"), el("Phosphorus (P)", "0.015"), el("Sulphur (S)", "0.015"),
    ],
    mechanical: mech(120, 60, 30, "Annealed (Grade 1)"),
  },
  "inconel-718": {
    uns: "N07718", werkstoff: "2.4668", type: "Precipitation-hardening nickel-chromium alloy", densityGcm3: 8.19,
    specBasis: "ASTM B670 / B637",
    chemistry: [
      el("Nickel (incl. cobalt)", "50.0 – 55.0"), el("Chromium (Cr)", "17.0 – 21.0"), el("Niobium + tantalum", "4.75 – 5.50"),
      el("Molybdenum (Mo)", "2.80 – 3.30"), el("Titanium (Ti)", "0.65 – 1.15"), el("Aluminium (Al)", "0.20 – 0.80"),
      el("Cobalt (Co)", "1.0"), el("Carbon (C)", "0.08"), el("Manganese (Mn)", "0.35"), el("Silicon (Si)", "0.35"),
      el("Copper (Cu)", "0.30"), el("Boron (B)", "0.006"), el("Phosphorus (P)", "0.015"), el("Sulphur (S)", "0.015"),
      FE_BALANCE,
    ],
    mechanical: mech(185, 150, 12, "Solution treated and precipitation hardened (ASTM B637)"),
  },
  "inconel-x750": {
    uns: "N07750", werkstoff: "2.4669", type: "Precipitation-hardening nickel-chromium alloy", densityGcm3: 8.28,
    specBasis: "ASTM B637",
    chemistry: [
      el("Nickel (incl. cobalt)", "70.0 min"), el("Chromium (Cr)", "14.0 – 17.0"), el("Iron (Fe)", "5.0 – 9.0"),
      el("Titanium (Ti)", "2.25 – 2.75"), el("Aluminium (Al)", "0.40 – 1.00"), el("Niobium + tantalum", "0.70 – 1.20"),
      el("Cobalt (Co)", "1.0"), el("Carbon (C)", "0.08"), el("Manganese (Mn)", "1.0"), el("Silicon (Si)", "0.50"),
      el("Copper (Cu)", "0.50"), el("Sulphur (S)", "0.01"),
    ],
    mechanical: null,
  },

  // --- Incoloy -------------------------------------------------------------
  "incoloy-800": {
    uns: "N08800", werkstoff: "1.4876", type: "Iron-nickel-chromium alloy", densityGcm3: 7.94,
    specBasis: "ASTM B409 / B408",
    chemistry: [
      el("Nickel (Ni)", "30.0 – 35.0"), el("Chromium (Cr)", "19.0 – 23.0"), el("Iron (Fe)", "39.5 min"),
      el("Aluminium (Al)", "0.15 – 0.60"), el("Titanium (Ti)", "0.15 – 0.60"), el("Carbon (C)", "0.10"),
      el("Manganese (Mn)", "1.50"), el("Silicon (Si)", "1.00"), el("Copper (Cu)", "0.75"), el("Sulphur (S)", "0.015"),
    ],
    mechanical: mech(75, 30, 30, "Annealed"),
  },
  "incoloy-800h": {
    uns: "N08810", werkstoff: "1.4958", type: "Iron-nickel-chromium alloy, controlled carbon", densityGcm3: 7.94,
    specBasis: "ASTM B409 / B408",
    chemistry: [
      el("Nickel (Ni)", "30.0 – 35.0"), el("Chromium (Cr)", "19.0 – 23.0"), el("Iron (Fe)", "39.5 min"),
      el("Aluminium (Al)", "0.15 – 0.60"), el("Titanium (Ti)", "0.15 – 0.60"), el("Carbon (C)", "0.05 – 0.10"),
      el("Manganese (Mn)", "1.50"), el("Silicon (Si)", "1.00"), el("Copper (Cu)", "0.75"), el("Sulphur (S)", "0.015"),
    ],
    mechanical: mech(65, 25, 30, "Solution annealed"),
  },
  "incoloy-800ht": {
    uns: "N08811", werkstoff: "1.4959", type: "Iron-nickel-chromium alloy, controlled carbon and Al + Ti", densityGcm3: 7.94,
    specBasis: "ASTM B409 / B408",
    chemistry: [
      el("Nickel (Ni)", "30.0 – 35.0"), el("Chromium (Cr)", "19.0 – 23.0"), el("Iron (Fe)", "39.5 min"),
      el("Aluminium (Al)", "0.25 – 0.60"), el("Titanium (Ti)", "0.25 – 0.60"), el("Aluminium + titanium", "0.85 – 1.20"),
      el("Carbon (C)", "0.06 – 0.10"), el("Manganese (Mn)", "1.50"), el("Silicon (Si)", "1.00"),
      el("Copper (Cu)", "0.75"), el("Sulphur (S)", "0.015"),
    ],
    mechanical: mech(65, 25, 30, "Solution annealed"),
  },
  "incoloy-825": {
    uns: "N08825", werkstoff: "2.4858", type: "Nickel-iron-chromium alloy", densityGcm3: 8.14,
    specBasis: "ASTM B424 / B425",
    chemistry: [
      el("Nickel (Ni)", "38.0 – 46.0"), el("Chromium (Cr)", "19.5 – 23.5"), el("Iron (Fe)", "22.0 min"),
      el("Molybdenum (Mo)", "2.5 – 3.5"), el("Copper (Cu)", "1.5 – 3.0"), el("Titanium (Ti)", "0.6 – 1.2"),
      el("Carbon (C)", "0.05"), el("Manganese (Mn)", "1.0"), el("Silicon (Si)", "0.50"),
      el("Aluminium (Al)", "0.20"), el("Sulphur (S)", "0.03"),
    ],
    mechanical: mech(85, 35, 30, "Annealed"),
  },

  // --- Hastelloy -----------------------------------------------------------
  "hastelloy-c276": {
    uns: "N10276", werkstoff: "2.4819", type: "Nickel-molybdenum-chromium alloy", densityGcm3: 8.89,
    specBasis: "ASTM B575 / B574",
    chemistry: [
      el("Molybdenum (Mo)", "15.0 – 17.0"), el("Chromium (Cr)", "14.5 – 16.5"), el("Iron (Fe)", "4.0 – 7.0"),
      el("Tungsten (W)", "3.0 – 4.5"), el("Cobalt (Co)", "2.5"), el("Manganese (Mn)", "1.0"),
      el("Vanadium (V)", "0.35"), el("Silicon (Si)", "0.08"), el("Carbon (C)", "0.010"),
      el("Phosphorus (P)", "0.04"), el("Sulphur (S)", "0.03"), el("Nickel (Ni)", "Balance"),
    ],
    mechanical: mech(100, 41, 40, "Solution annealed"),
  },
  "hastelloy-c22": {
    uns: "N06022", werkstoff: "2.4602", type: "Nickel-chromium-molybdenum alloy", densityGcm3: 8.69,
    specBasis: "ASTM B575 / B574",
    chemistry: [
      el("Chromium (Cr)", "20.0 – 22.5"), el("Molybdenum (Mo)", "12.5 – 14.5"), el("Iron (Fe)", "2.0 – 6.0"),
      el("Tungsten (W)", "2.5 – 3.5"), el("Cobalt (Co)", "2.5"), el("Manganese (Mn)", "0.50"),
      el("Vanadium (V)", "0.35"), el("Silicon (Si)", "0.08"), el("Carbon (C)", "0.015"),
      el("Phosphorus (P)", "0.02"), el("Sulphur (S)", "0.02"), el("Nickel (Ni)", "Balance"),
    ],
    mechanical: mech(100, 45, 45, "Solution annealed"),
  },
  "hastelloy-x": {
    uns: "N06002", werkstoff: "2.4665", type: "Nickel-chromium-iron-molybdenum alloy", densityGcm3: 8.22,
    specBasis: "ASTM B435 / B572",
    chemistry: [
      el("Chromium (Cr)", "20.5 – 23.0"), el("Iron (Fe)", "17.0 – 20.0"), el("Molybdenum (Mo)", "8.0 – 10.0"),
      el("Cobalt (Co)", "0.50 – 2.50"), el("Tungsten (W)", "0.20 – 1.00"), el("Carbon (C)", "0.05 – 0.15"),
      el("Manganese (Mn)", "1.00"), el("Silicon (Si)", "1.00"), el("Boron (B)", "0.008"),
      el("Phosphorus (P)", "0.04"), el("Sulphur (S)", "0.03"), el("Nickel (Ni)", "Balance"),
    ],
    mechanical: mech(95, 35, 35, "Solution annealed"),
  },

  // --- Austenitic stainless ------------------------------------------------
  "stainless-steel-303": {
    uns: "S30300", werkstoff: "1.4305", type: "Free-machining austenitic stainless", densityGcm3: 8.00,
    specBasis: "ASTM A582",
    chemistry: [
      ...ssBase("0.15", "2.00", "0.20", "0.15 min", "1.00"),
      el("Chromium (Cr)", "17.0 – 19.0"), el("Nickel (Ni)", "8.0 – 10.0"), FE_BALANCE,
    ],
    chemistryNote: "Sulphur is a deliberate minimum, not a maximum. It is what makes the grade free-machining.",
    mechanical: null,
    noMechanicalReason: "Bar standard sets hardness, not tensile minimums",
  },
  "stainless-steel-304": {
    uns: "S30400", werkstoff: "1.4301", type: "Austenitic stainless", densityGcm3: 8.00,
    specBasis: "ASTM A240",
    chemistry: [
      ...ssBase("0.07", "2.00", "0.045", "0.030", "0.75"),
      el("Chromium (Cr)", "17.5 – 19.5"), el("Nickel (Ni)", "8.0 – 10.5"), el("Nitrogen (N)", "0.10"), FE_BALANCE,
    ],
    mechanical: ssMech(515, 205, 40),
  },
  "stainless-steel-304l": {
    uns: "S30403", werkstoff: "1.4307", type: "Austenitic stainless, low carbon", densityGcm3: 8.00,
    specBasis: "ASTM A240",
    chemistry: [
      ...ssBase("0.030", "2.00", "0.045", "0.030", "0.75"),
      el("Chromium (Cr)", "17.5 – 19.5"), el("Nickel (Ni)", "8.0 – 12.0"), el("Nitrogen (N)", "0.10"), FE_BALANCE,
    ],
    mechanical: ssMech(485, 170, 40),
  },
  "stainless-steel-304h": {
    uns: "S30409", werkstoff: "1.4948", type: "Austenitic stainless, controlled carbon", densityGcm3: 8.00,
    specBasis: "ASTM A240",
    chemistry: [
      ...ssBase("0.04 – 0.10", "2.00", "0.045", "0.030", "0.75"),
      el("Chromium (Cr)", "18.0 – 20.0"), el("Nickel (Ni)", "8.0 – 10.5"), FE_BALANCE,
    ],
    mechanical: ssMech(515, 205, 40),
  },
  "stainless-steel-309s": {
    uns: "S30908", werkstoff: "1.4833", type: "Heat-resistant austenitic stainless", densityGcm3: 8.00,
    specBasis: "ASTM A240",
    chemistry: [
      ...ssBase("0.08", "2.00", "0.045", "0.030", "0.75"),
      el("Chromium (Cr)", "22.0 – 24.0"), el("Nickel (Ni)", "12.0 – 15.0"), FE_BALANCE,
    ],
    mechanical: ssMech(515, 205, 40),
  },
  "stainless-steel-310s": {
    uns: "S31008", werkstoff: "1.4845", type: "Heat-resistant austenitic stainless", densityGcm3: 8.00,
    specBasis: "ASTM A240",
    chemistry: [
      ...ssBase("0.08", "2.00", "0.045", "0.030", "1.50"),
      el("Chromium (Cr)", "24.0 – 26.0"), el("Nickel (Ni)", "19.0 – 22.0"), FE_BALANCE,
    ],
    mechanical: ssMech(515, 205, 40),
  },
  "stainless-steel-316": {
    uns: "S31600", werkstoff: "1.4401", type: "Molybdenum-bearing austenitic stainless", densityGcm3: 8.00,
    specBasis: "ASTM A240",
    chemistry: [
      ...ssBase("0.08", "2.00", "0.045", "0.030", "0.75"),
      el("Chromium (Cr)", "16.0 – 18.0"), el("Nickel (Ni)", "10.0 – 14.0"), el("Molybdenum (Mo)", "2.00 – 3.00"),
      el("Nitrogen (N)", "0.10"), FE_BALANCE,
    ],
    mechanical: ssMech(515, 205, 40),
  },
  "stainless-steel-316l": {
    uns: "S31603", werkstoff: "1.4404", type: "Molybdenum-bearing austenitic stainless, low carbon", densityGcm3: 8.00,
    specBasis: "ASTM A240",
    chemistry: [
      ...ssBase("0.030", "2.00", "0.045", "0.030", "0.75"),
      el("Chromium (Cr)", "16.0 – 18.0"), el("Nickel (Ni)", "10.0 – 14.0"), el("Molybdenum (Mo)", "2.00 – 3.00"),
      el("Nitrogen (N)", "0.10"), FE_BALANCE,
    ],
    mechanical: ssMech(485, 170, 40),
  },
  "stainless-steel-317l": {
    uns: "S31703", werkstoff: "1.4438", type: "High-molybdenum austenitic stainless, low carbon", densityGcm3: 8.00,
    specBasis: "ASTM A240",
    chemistry: [
      ...ssBase("0.030", "2.00", "0.045", "0.030", "0.75"),
      el("Chromium (Cr)", "18.0 – 20.0"), el("Nickel (Ni)", "11.0 – 15.0"), el("Molybdenum (Mo)", "3.0 – 4.0"),
      el("Nitrogen (N)", "0.10"), FE_BALANCE,
    ],
    mechanical: ssMech(515, 205, 40),
  },
  "stainless-steel-321h": {
    uns: "S32109", werkstoff: null, type: "Titanium-stabilised austenitic stainless, controlled carbon", densityGcm3: 8.00,
    specBasis: "ASTM A240",
    chemistry: [
      ...ssBase("0.04 – 0.10", "2.00", "0.045", "0.030", "0.75"),
      el("Chromium (Cr)", "17.0 – 19.0"), el("Nickel (Ni)", "9.0 – 12.0"), el("Nitrogen (N)", "0.10"),
      el("Titanium (Ti)", "4 × (C + N) min, 0.70 max"), FE_BALANCE,
    ],
    mechanical: ssMech(515, 205, 40),
  },
  "stainless-steel-347h": {
    uns: "S34709", werkstoff: null, type: "Niobium-stabilised austenitic stainless, controlled carbon", densityGcm3: 8.00,
    specBasis: "ASTM A240",
    chemistry: [
      ...ssBase("0.04 – 0.10", "2.00", "0.045", "0.030", "0.75"),
      el("Chromium (Cr)", "17.0 – 19.0"), el("Nickel (Ni)", "9.0 – 13.0"),
      el("Niobium (Nb)", "8 × C min, 1.00 max"), FE_BALANCE,
    ],
    mechanical: ssMech(515, 205, 40),
  },

  // --- Duplex, super duplex, PH and nitrogen-strengthened -------------------
  "duplex-2205": {
    uns: "S31803", werkstoff: "1.4462", type: "Duplex stainless", densityGcm3: 7.80,
    specBasis: "ASTM A240",
    chemistry: [
      ...ssBase("0.030", "2.00", "0.030", "0.020", "1.00"),
      el("Chromium (Cr)", "21.0 – 23.0"), el("Nickel (Ni)", "4.5 – 6.5"), el("Molybdenum (Mo)", "2.5 – 3.5"),
      el("Nitrogen (N)", "0.08 – 0.20"), FE_BALANCE,
    ],
    mechanical: ssMech(620, 450, 25),
  },
  "super-duplex-32750": {
    uns: "S32750", werkstoff: "1.4410", type: "Super duplex stainless", densityGcm3: 7.80,
    specBasis: "ASTM A240",
    chemistry: [
      ...ssBase("0.030", "1.20", "0.035", "0.020", "0.80"),
      el("Chromium (Cr)", "24.0 – 26.0"), el("Nickel (Ni)", "6.0 – 8.0"), el("Molybdenum (Mo)", "3.0 – 5.0"),
      el("Nitrogen (N)", "0.24 – 0.32"), el("Copper (Cu)", "0.50"), FE_BALANCE,
    ],
    mechanical: { ...ssMech(795, 550, 15), tensileKsi: 116, yieldKsi: 80 },
  },
  "super-duplex-32760": {
    uns: "S32760", werkstoff: "1.4501", type: "Super duplex stainless", densityGcm3: 7.84,
    specBasis: "ASTM A240",
    chemistry: [
      ...ssBase("0.030", "1.00", "0.030", "0.010", "1.00"),
      el("Chromium (Cr)", "24.0 – 26.0"), el("Nickel (Ni)", "6.0 – 8.0"), el("Molybdenum (Mo)", "3.0 – 4.0"),
      el("Nitrogen (N)", "0.20 – 0.30"), el("Copper (Cu)", "0.50 – 1.00"), el("Tungsten (W)", "0.50 – 1.00"),
      FE_BALANCE,
    ],
    chemistryNote: "The standard also requires Cr + 3.3 Mo + 16 N of at least 40.",
    mechanical: { ...ssMech(750, 550, 25), tensileKsi: 109, yieldKsi: 80 },
  },
  "17-4ph": {
    uns: "S17400", werkstoff: "1.4542", type: "Precipitation-hardening martensitic stainless", densityGcm3: 7.80,
    specBasis: "ASTM A564 / A693",
    chemistry: [
      ...ssBase("0.07", "1.00", "0.040", "0.030", "1.00"),
      el("Chromium (Cr)", "15.0 – 17.5"), el("Nickel (Ni)", "3.0 – 5.0"), el("Copper (Cu)", "3.0 – 5.0"),
      el("Niobium + tantalum", "0.15 – 0.45"), FE_BALANCE,
    ],
    mechanical: null,
  },
  "15-5ph": {
    uns: "S15500", werkstoff: "1.4545", type: "Precipitation-hardening martensitic stainless", densityGcm3: 7.80,
    specBasis: "ASTM A564",
    chemistry: [
      ...ssBase("0.07", "1.00", "0.040", "0.030", "1.00"),
      el("Chromium (Cr)", "14.0 – 15.5"), el("Nickel (Ni)", "3.5 – 5.5"), el("Copper (Cu)", "2.5 – 4.5"),
      el("Niobium + tantalum", "0.15 – 0.45"), FE_BALANCE,
    ],
    mechanical: null,
  },
  "xm-19": {
    uns: "S20910", werkstoff: null, type: "Nitrogen-strengthened austenitic stainless", densityGcm3: 7.88,
    specBasis: "ASTM A240",
    chemistry: [
      ...ssBase("0.060", "4.0 – 6.0", "0.045", "0.030", "1.00"),
      el("Chromium (Cr)", "20.5 – 23.5"), el("Nickel (Ni)", "11.5 – 13.5"), el("Molybdenum (Mo)", "1.50 – 3.00"),
      el("Nitrogen (N)", "0.20 – 0.40"), el("Niobium (Nb)", "0.10 – 0.30"), el("Vanadium (V)", "0.10 – 0.30"),
      FE_BALANCE,
    ],
    mechanical: ssMech(690, 380, 35),
  },
};

export function materialStandard(slug: string): MaterialStandard | null {
  return MATERIAL_STANDARDS[slug] ?? null;
}

// ---------------------------------------------------------------------------
// Theoretical weight — arithmetic from nominal density, no stock claim.
// ---------------------------------------------------------------------------

const PLATE_THICKNESSES_MM = [0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 25];
const BAR_DIAMETERS_MM = [6, 8, 10, 12, 16, 20, 25, 30, 40, 50, 60, 80, 100];

const round = (n: number, dp: number) => Number(n.toFixed(dp));

export function plateWeights(
  densityGcm3: number,
  sheetFormatMm?: { width: number; length: number },
  /** Thicknesses to chart, in mm. Defaults to the general-purpose list. */
  thicknessesMm: readonly number[] = PLATE_THICKNESSES_MM,
) {
  const sheetAreaM2 = sheetFormatMm
    ? (sheetFormatMm.width / 1000) * (sheetFormatMm.length / 1000)
    : null;
  return thicknessesMm.map((t) => {
    // kg/m² = density (g/cm³) × thickness (mm)
    const perM2 = densityGcm3 * t;
    return {
      thicknessMm: t,
      kgPerM2: round(perM2, 2),
      kgPerSheet: sheetAreaM2 === null ? null : round(perM2 * sheetAreaM2, 1),
    };
  });
}

export function barWeights(densityGcm3: number) {
  return BAR_DIAMETERS_MM.map((d) => {
    // kg/m = density (g/cm³) × π/4 × d² (mm²) ÷ 1000
    const perM = (densityGcm3 * Math.PI * d * d) / 4 / 1000;
    return { diameterMm: d, kgPerM: round(perM, perM < 1 ? 3 : 2) };
  });
}

/** MPa → ksi, rounded, as ASTM tables quote both. */
export const ksi = (mpaValue: number) => Math.round(mpaValue / 6.894757);

/** The ksi figure to display: the standard's own where held, else converted. */
export function tensileKsi(m: MechanicalMinimums): number {
  return m.tensileKsi ?? ksi(m.tensileMpa);
}

export function yieldKsi(m: MechanicalMinimums): number {
  return m.yieldKsi ?? ksi(m.yieldMpa);
}

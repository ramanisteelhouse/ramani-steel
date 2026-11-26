/**
 * Technical datasheet data for the metal-powder line.
 *
 * SOURCE: the company's own datasheets, one per grade ("Ramani_<grade>_Datasheet.pdf",
 * document ids RSH-DS-…, all Rev 1), supplied on the company share under
 * Powder Data / Data Sheet / RSH. Every figure below is transcribed from them.
 *
 * WHAT THE FIGURES ARE: the datasheet's own limits and typical or maximum values
 * for the powder, as stated by the company. They are not a certificate: the
 * chemistry and size distribution of the lot supplied are reported on its
 * Certificate of Analysis, and every table built from this file says so.
 *
 * UNS NUMBERS follow the datasheet exactly. Where a datasheet states that no UNS
 * number is assigned (Inconel 939), or gives none (the two dental cobalt-chrome
 * alloys, tungsten, alumina), the field is null and the page shows no UNS rather
 * than a near-match. AlSi10Mg is specified by EN AC-43000; its datasheet names only
 * "the nearest UNS A03600 series", which is a different casting alloy, so it is not
 * recorded as the UNS of this powder.
 *
 * DELIBERATELY NOT COPIED from the datasheets:
 *  - The footer line "Since 1974". The powder line is recent and must not borrow
 *    the company's founding year (see specs.ts, POWDERS).
 *  - The contact block. The site's own numbers and addresses are the ones to use.
 *  - CoCrW's "nickel-free" wording, which sits beside a 0.10 % nickel limit.
 *  - Ti-6Al-4V ELI's "supplied for medical use (ISO 10993)" note: a biocompatibility
 *    claim is not one to publish from a datasheet footnote.
 *
 * H13 and MS1 have no datasheet yet, so they have no entry here and their pages
 * keep the general particle-size guidance.
 */

export type PowderCut = {
  /** The process the cut suits, e.g. "Laser PBF". Omitted for a single-cut powder. */
  application?: string;
  /** The nominal size range, e.g. "15 – 53 µm". */
  cut: string;
  d10: string;
  d50: string;
  d90: string;
};

export type PowderSheet = {
  /** Datasheet id, e.g. "RSH-DS-IN718". */
  docId: string;
  /** What the sheet is titled. */
  title: string;
  /** Every designation the datasheet gives, in its order. */
  identifiers: [label: string, value: string][];
  composition: {
    /** Column headings after "Element"; one column unless the sheet gives two grades. */
    columns: string[];
    rows: string[][];
    note?: string;
  };
  psd: {
    cuts: PowderCut[];
    /** How to read the D-values: the datasheet gives maximums for some grades, typicals for others. */
    basis: "Typical" | "Maximum";
    /** The method line, as the datasheet words it. */
    note: string;
    unit: "µm" | "nm";
  };
  properties: {
    /** Header for the value column: "Value" or "Typical". */
    valueHead: string;
    rows: [property: string, value: string, method: string][];
  };
};

const LASER_DIFF = "Laser diffraction, ASTM B822 / ISO 13320-1. D-values in µm.";
const LIGHT_SCATTER = "Light scattering, ASTM B822 / ISO 13320-1. D-values in µm.";
const IMAGE_ANALYSIS = "* Dynamic image analysis, ISO 13322-2.";

const MAX_CUTS_MIM_BJ_LPBF = (lpbf: PowderCut[] = []): PowderCut[] => [
  { application: "MIM", cut: "< 22 µm", d10: "5.0", d50: "12.0", d90: "22.0" },
  { application: "Binder jet", cut: "< 25 µm", d10: "5.5", d50: "13.5", d90: "25.0" },
  { application: "Laser PBF", cut: "15 – 53 µm", d10: "24.0", d50: "36.0", d90: "54.0" },
  ...lpbf,
];

export const POWDER_SHEETS: Record<string, PowderSheet> = {
  "powder-ss316l": {
    docId: "RSH-DS-316L",
    title: "Stainless Steel 316L Spherical Powder",
    identifiers: [
      ["UNS", "S31603"],
      ["AISI", "316L"],
      ["EN", "1.4404 (X2CrNiMo17-12-2)"],
      ["AM specification", "ASTM F3184"],
    ],
    composition: {
      columns: ["Limit (wt %)"],
      rows: [
        ["Iron (Fe)", "Balance"], ["Chromium (Cr)", "16.0 – 18.0"], ["Nickel (Ni)", "10.0 – 14.0"],
        ["Molybdenum (Mo)", "2.00 – 3.00"], ["Manganese (Mn)", "2.00 max"], ["Silicon (Si)", "1.00 max"],
        ["Carbon (C)", "0.030 max"], ["Phosphorus (P)", "0.045 max"], ["Sulphur (S)", "0.030 max"],
        ["Nitrogen (N)", "0.10 max"], ["Oxygen (O) *", "0.05 max"], ["Hydrogen (H)", "0.010 max"],
        ["Others, total", "0.20 max"],
      ],
      note: "Conforms to UNS S31603. * Oxygen 0.06 max for the 5 – 25 µm cut.",
    },
    psd: {
      basis: "Typical", unit: "µm", note: LASER_DIFF,
      cuts: [
        { application: "MIM / Binder jet", cut: "5 – 25 µm", d10: "8.0", d50: "16.0", d90: "28.0" },
        { application: "Laser PBF", cut: "15 – 53 µm", d10: "22.0", d50: "34.0", d90: "55.0" },
        { application: "DED / Electron beam PBF", cut: "45 – 106 µm", d10: "58.0", d50: "84.0", d90: "115.0" },
      ],
    },
    properties: {
      valueHead: "Value",
      rows: [
        ["Flow, Hall", "25 s / 50 g max", "ASTM B213"], ["Apparent density", "3.95 g/cm³ min", "ASTM B212"],
        ["Tapped density", "4.45 g/cm³ min", "ASTM B527"], ["True density", "7.75 g/cm³ min", "ASTM B923"],
      ],
    },
  },

  "powder-17-4ph": {
    docId: "RSH-DS-174PH",
    title: "17-4PH Stainless Steel Spherical Powder",
    identifiers: [
      ["UNS", "S17400"],
      ["Type", "630"],
      ["EN", "1.4548 (X5CrNiCuNb16-4)"],
      ["ASTM", "F899"],
    ],
    composition: {
      columns: ["Limit (wt %)"],
      rows: [
        ["Iron (Fe)", "Balance"], ["Chromium (Cr)", "15.00 – 17.50"], ["Nickel (Ni)", "3.00 – 5.00"],
        ["Copper (Cu)", "3.00 – 5.00"], ["Niobium (Nb)", "0.15 – 0.45"], ["Carbon (C)", "0.07 max"],
        ["Silicon (Si)", "1.00 max"], ["Manganese (Mn)", "1.00 max"], ["Molybdenum (Mo)", "0.30 max"],
        ["Phosphorus (P)", "0.040 max"], ["Sulphur (S)", "0.030 max"], ["Oxygen (O) *", "0.06 max"],
        ["Nitrogen (N) *", "0.12 max"],
      ],
      note: "Composition per UNS S17400. * Applicable to LPBF cuts.",
    },
    psd: {
      basis: "Maximum", unit: "µm", note: `Maximum values. ${LIGHT_SCATTER}`,
      cuts: MAX_CUTS_MIM_BJ_LPBF([{ application: "Laser PBF", cut: "15 – 45 µm", d10: "24.0", d50: "36.0", d90: "48.0" }]),
    },
    properties: {
      valueHead: "Value",
      rows: [["Tapped density", "4.65 g/cm³ min", "ASTM B527"], ["True density", "7.70 g/cm³ min", "ASTM B923"]],
    },
  },

  "powder-15-5ph": {
    docId: "RSH-DS-155PH",
    title: "15-5PH Stainless Steel Spherical Powder",
    identifiers: [
      ["UNS", "S15500"],
      ["EN", "1.4545"],
    ],
    composition: {
      columns: ["Limit (wt %)"],
      rows: [
        ["Iron (Fe)", "Balance"], ["Chromium (Cr)", "14.00 – 15.50"], ["Nickel (Ni)", "3.50 – 5.50"],
        ["Copper (Cu)", "2.50 – 4.50"], ["Niobium (Nb)", "0.15 – 0.45"], ["Carbon (C)", "0.07 max"],
        ["Silicon (Si)", "1.00 max"], ["Manganese (Mn)", "1.00 max"], ["Molybdenum (Mo)", "0.30 max"],
        ["Phosphorus (P)", "0.040 max"], ["Sulphur (S)", "0.030 max"], ["Oxygen (O) *", "0.06 max"],
        ["Nitrogen (N) *", "0.12 max"],
      ],
      note: "Composition per UNS S15500. * Applicable to LPBF cuts.",
    },
    psd: { basis: "Maximum", unit: "µm", note: `Maximum values. ${LIGHT_SCATTER}`, cuts: MAX_CUTS_MIM_BJ_LPBF() },
    properties: {
      valueHead: "Value",
      rows: [["Tapped density", "4.65 g/cm³ min", "ASTM B527"], ["True density", "7.70 g/cm³ min", "ASTM B923"]],
    },
  },

  "powder-inconel-718": {
    docId: "RSH-DS-IN718",
    title: "Inconel 718 Spherical Powder",
    identifiers: [
      ["UNS", "N07718"],
      ["EN", "2.4668 (NiCr19Fe19Nb5Mo3)"],
      ["AMS", "5662, 5664"],
      ["AM specification", "ASTM F3055"],
    ],
    composition: {
      columns: ["Limit (wt %)"],
      rows: [
        ["Nickel (Ni)", "50.0 – 55.0"], ["Chromium (Cr)", "17.0 – 21.0"], ["Iron (Fe)", "Balance"],
        ["Niobium + Tantalum", "4.75 – 5.50"], ["Molybdenum (Mo)", "2.80 – 3.30"], ["Titanium (Ti)", "0.65 – 1.15"],
        ["Aluminium (Al)", "0.20 – 0.80"], ["Cobalt (Co)", "1.00 max"], ["Manganese (Mn)", "0.35 max"],
        ["Silicon (Si)", "0.35 max"], ["Copper (Cu)", "0.30 max"], ["Carbon (C)", "0.08 max"],
        ["Phosphorus (P)", "0.015 max"], ["Sulphur (S)", "0.015 max"], ["Boron (B)", "0.006 max"],
      ],
      note: "Limits per UNS N07718 / AMS 5662.",
    },
    psd: {
      basis: "Typical", unit: "µm", note: LASER_DIFF,
      cuts: [
        { application: "Laser PBF", cut: "15 – 45 µm", d10: "21.0", d50: "37.0", d90: "50.0" },
        { application: "Laser PBF", cut: "15 – 53 µm", d10: "24.0", d50: "38.0", d90: "60.0" },
        { application: "Electron beam PBF / DED", cut: "45 – 106 µm", d10: "60.7", d50: "80.3", d90: "106.0" },
      ],
    },
    properties: {
      valueHead: "Value",
      rows: [
        ["Flow, Hall", "18 s / 50 g max", "ASTM B213"], ["Apparent density", "4.20 g/cm³ min", "ASTM B212"],
        ["Tapped density", "4.85 g/cm³ min", "ASTM B527"], ["True density", "8.10 g/cm³ min", "ASTM B923"],
      ],
    },
  },

  "powder-inconel-625": {
    docId: "RSH-DS-IN625-2053",
    title: "Inconel 625 Spherical Powder, 20 – 53 µm",
    identifiers: [
      ["UNS", "N06625"],
      ["EN", "2.4856 (NiCr22Mo9Nb)"],
      ["AMS", "5666, 5837"],
      ["AM specification", "ASTM F3056"],
    ],
    composition: {
      columns: ["Limit (wt %)"],
      rows: [
        ["Nickel (Ni)", "58.0 min"], ["Chromium (Cr)", "20.0 – 23.0"], ["Molybdenum (Mo)", "8.0 – 10.0"],
        ["Niobium + Tantalum", "3.15 – 4.15"], ["Iron (Fe)", "5.0 max"], ["Cobalt (Co)", "1.0 max"],
        ["Manganese (Mn)", "0.50 max"], ["Silicon (Si)", "0.50 max"], ["Aluminium (Al)", "0.40 max"],
        ["Titanium (Ti)", "0.40 max"], ["Carbon (C)", "0.10 max"], ["Phosphorus (P)", "0.015 max"],
        ["Sulphur (S)", "0.015 max"],
      ],
      note: "Limits per UNS N06625.",
    },
    psd: {
      basis: "Typical", unit: "µm", note: "Typical values. ASTM B822.",
      cuts: [{ cut: "20 – 53 µm", d10: "22.0", d50: "36.0", d90: "52.0" }],
    },
    properties: {
      valueHead: "Value",
      rows: [
        ["Flow, Hall", "16 s / 50 g max", "ASTM B213"], ["Apparent density", "4.70 g/cm³ min", "ASTM B212"],
        ["Tapped density", "4.95 g/cm³ min", "ASTM B527"], ["True density", "8.30 g/cm³ min", "ASTM B923"],
      ],
    },
  },

  "powder-inconel-939": {
    docId: "RSH-DS-IN939-1553",
    title: "Inconel 939 Spherical Powder, 15 – 53 µm",
    identifiers: [["UNS", "None assigned"], ["Type", "Gamma-prime strengthened nickel-base superalloy"]],
    composition: {
      columns: ["Limit (wt %)"],
      rows: [
        ["Nickel (Ni)", "Balance"], ["Chromium (Cr)", "22.0 – 22.9"], ["Cobalt (Co)", "18.5 – 19.5"],
        ["Titanium (Ti)", "3.6 – 3.8"], ["Tungsten (W)", "1.9 – 2.1"], ["Aluminium (Al)", "1.8 – 2.0"],
        ["Tantalum (Ta)", "1.3 – 1.5"], ["Niobium (Nb)", "0.9 – 1.1"], ["Carbon (C)", "0.15 max"],
        ["Zirconium (Zr)", "0.08 – 0.12"], ["Boron (B)", "0.006 max"], ["Others, total", "0.02 max"],
      ],
    },
    psd: {
      basis: "Typical", unit: "µm", note: "Typical values. ASTM B822.",
      cuts: [{ cut: "15 – 53 µm", d10: "24.0", d50: "38.0", d90: "58.0" }],
    },
    properties: {
      valueHead: "Value",
      rows: [["Flow, Hall", "18 s / 50 g max", "ASTM B213"], ["True density", "8.25 g/cm³ min", "ASTM B923"]],
    },
  },

  "powder-ti64": {
    docId: "RSH-DS-TI64-G5",
    title: "Ti-6Al-4V Grade 5 Spherical Powder",
    identifiers: [
      ["UNS", "R56400"],
      ["ASTM", "B348 Grade 5, F1472"],
      ["EN", "3.7165"],
      ["AM specification", "ASTM F2924"],
    ],
    composition: {
      columns: ["Limit (wt %)"],
      rows: [
        ["Titanium (Ti)", "Balance"], ["Aluminium (Al)", "5.50 – 6.75"], ["Vanadium (V)", "3.50 – 4.50"],
        ["Iron (Fe)", "0.30 max"], ["Oxygen (O)", "0.20 max"], ["Carbon (C)", "0.08 max"],
        ["Nitrogen (N)", "0.05 max"], ["Hydrogen (H)", "0.015 max"], ["Yttrium (Y)", "0.005 max"],
        ["Others, each", "0.10 max"], ["Others, total", "0.40 max"],
      ],
      note: "Composition per ASTM F2924 (UNS R56400).",
    },
    psd: {
      basis: "Typical", unit: "µm", note: `Typical values. Laser diffraction, ASTM B822 / ISO 13320-1; ${IMAGE_ANALYSIS} D-values in µm.`,
      cuts: [
        { application: "MIM / fine cut", cut: "5 – 25 µm", d10: "7.0", d50: "15.0", d90: "23.0" },
        { application: "Laser PBF", cut: "20 – 63 µm", d10: "25.4", d50: "42.9", d90: "69.5" },
        { application: "Electron beam PBF / DED", cut: "45 – 106 µm *", d10: "53.0", d50: "75.0", d90: "107.0" },
      ],
    },
    properties: {
      valueHead: "Value",
      rows: [
        ["Flow, Hall", "36 s / 50 g max", "ASTM B213"], ["Apparent density", "2.05 g/cm³ min", "ASTM B212"],
        ["Tapped density", "2.55 g/cm³ min", "ASTM B527"], ["True density", "4.43 g/cm³ min", "ASTM B923"],
      ],
    },
  },

  "powder-ti64-eli": {
    docId: "RSH-DS-TI64-G23",
    title: "Ti-6Al-4V Grade 23 ELI Spherical Powder",
    identifiers: [
      ["UNS", "R56401, R56407"],
      ["ASTM", "B348 Grade 23, F136"],
      ["EN", "3.7165"],
      ["AM specification", "ASTM F3001"],
    ],
    composition: {
      columns: ["Limit (wt %)"],
      rows: [
        ["Titanium (Ti)", "Balance"], ["Aluminium (Al)", "5.50 – 6.50"], ["Vanadium (V)", "3.50 – 4.50"],
        ["Iron (Fe)", "0.25 max"], ["Oxygen (O)", "0.13 max"], ["Carbon (C)", "0.08 max"],
        ["Nitrogen (N)", "0.05 max"], ["Hydrogen (H)", "0.012 max"], ["Yttrium (Y)", "0.005 max"],
        ["Others, each", "0.10 max"], ["Others, total", "0.40 max"],
      ],
      note: "Composition per ASTM F3001 (Extra Low Interstitial).",
    },
    psd: {
      basis: "Typical", unit: "µm", note: `Typical values. Laser diffraction, ASTM B822 / ISO 13320-1; ${IMAGE_ANALYSIS} D-values in µm.`,
      cuts: [
        { application: "MIM / fine cut", cut: "5 – 25 µm", d10: "7.0", d50: "15.0", d90: "23.0" },
        { application: "Laser PBF, medical", cut: "15 – 45 µm", d10: "20.8", d50: "30.4", d90: "44.1" },
        { application: "Laser PBF", cut: "20 – 63 µm", d10: "25.4", d50: "42.9", d90: "69.5" },
        { application: "Electron beam PBF / DED", cut: "45 – 106 µm *", d10: "53.0", d50: "75.0", d90: "107.0" },
      ],
    },
    properties: {
      valueHead: "Value",
      rows: [
        ["Flow, Hall", "36 s / 50 g max", "ASTM B213"], ["Apparent density", "2.05 g/cm³ min", "ASTM B212"],
        ["Tapped density", "2.55 g/cm³ min", "ASTM B527"], ["True density", "4.43 g/cm³ min", "ASTM B923"],
      ],
    },
  },

  "powder-cpti-gr2": {
    docId: "RSH-DS-CPTI-2063",
    title: "CP Titanium Grade 1 and Grade 2 Spherical Powder, 20 – 63 µm",
    identifiers: [
      ["UNS", "R50250 (Grade 1) / R50400 (Grade 2)"],
      ["EN", "3.7025 / 3.7035"],
      ["ASTM", "B348, F67"],
      ["ISO", "5832-2"],
    ],
    composition: {
      columns: ["Grade 1 (wt %)", "Grade 2 (wt %)"],
      rows: [
        ["Titanium (Ti)", "Balance", "Balance"], ["Iron (Fe)", "0.20 max", "0.30 max"],
        ["Oxygen (O)", "0.18 max", "0.25 max"], ["Carbon (C)", "0.08 max", "0.08 max"],
        ["Nitrogen (N)", "0.03 max", "0.03 max"], ["Hydrogen (H)", "0.015 max", "0.012 max"],
      ],
    },
    psd: {
      basis: "Typical", unit: "µm", note: "Typical values. ASTM B822.",
      cuts: [{ cut: "20 – 63 µm", d10: "23.0", d50: "38.0", d90: "64.0" }],
    },
    properties: {
      valueHead: "Value",
      rows: [
        ["Flow, Hall", "35 s / 50 g max", "ASTM B213"], ["Apparent density", "2.2 g/cm³ min", "ASTM B212"],
        ["Tapped density", "2.5 g/cm³ min", "ASTM B527"], ["True density", "4.51 g/cm³ min", "ASTM B923"],
      ],
    },
  },

  "powder-cocrmo": {
    docId: "RSH-DS-COCRMO",
    title: "CoCrMo (ASTM F75) Spherical Powder",
    identifiers: [
      ["UNS", "R30075"],
      ["ASTM", "F75"],
      ["AM specification", "ASTM F3213 (Co-28Cr-6Mo)"],
    ],
    composition: {
      columns: ["Limit (wt %)"],
      rows: [
        ["Cobalt (Co)", "Balance"], ["Chromium (Cr)", "27.00 – 30.00"], ["Molybdenum (Mo)", "5.00 – 7.00"],
        ["Carbon (C)", "0.35 max"], ["Silicon (Si)", "1.00 max"], ["Manganese (Mn)", "1.00 max"],
        ["Iron (Fe)", "0.75 max"], ["Nickel (Ni)", "0.50 max"], ["Tungsten (W)", "0.20 max"],
        ["Titanium (Ti)", "0.10 max"], ["Aluminium (Al)", "0.10 max"], ["Phosphorus (P)", "0.02 max"],
        ["Sulphur (S)", "0.01 max"], ["Boron (B)", "0.01 max"], ["Oxygen (O) *", "0.06 max"],
        ["Nitrogen (N) *", "0.25 max"],
      ],
      note: "Composition per UNS R30075 / ASTM F75. * Applicable to LPBF cuts.",
    },
    psd: { basis: "Maximum", unit: "µm", note: `Maximum values. ${LIGHT_SCATTER}`, cuts: MAX_CUTS_MIM_BJ_LPBF() },
    properties: {
      valueHead: "Value",
      rows: [["Tapped density", "5.10 g/cm³ min", "ASTM B527"], ["True density", "8.20 g/cm³ min", "ASTM B923"]],
    },
  },

  "powder-cocrwmo": {
    docId: "RSH-DS-COCRWMO-1553",
    title: "CoCrWMo Spherical Powder, Dental Alloy, 15 – 53 µm",
    identifiers: [
      ["Classification", "ISO 22674 Type 5"],
      ["Nickel", "0.10 wt % max"],
      ["Used for", "Crowns, bridges and partial denture frameworks"],
    ],
    composition: {
      columns: ["Limit (wt %)"],
      rows: [
        ["Cobalt (Co)", "Balance"], ["Chromium (Cr)", "24.50 – 28.50"], ["Molybdenum (Mo)", "4.00 – 6.00"],
        ["Tungsten (W)", "4.00 – 6.00"], ["Silicon (Si)", "1.00 max"], ["Iron (Fe)", "1.00 max"],
        ["Nickel (Ni)", "0.10 max"], ["Cadmium (Cd)", "0.02 max"], ["Beryllium (Be)", "0.0001 max"],
      ],
    },
    psd: {
      basis: "Typical", unit: "µm", note: "Typical values. ASTM B822.",
      cuts: [{ cut: "15 – 53 µm", d10: "20.0", d50: "36.0", d90: "56.0" }],
    },
    properties: {
      valueHead: "Value",
      rows: [
        ["Flow, Hall", "19 s / 50 g max", "ASTM B213"], ["Apparent density", "4.70 g/cm³ min", "ASTM B212"],
        ["Tapped density", "5.10 g/cm³ min", "ASTM B527"], ["True density", "8.20 g/cm³ min", "ASTM B923"],
      ],
    },
  },

  "powder-cocrw": {
    docId: "RSH-DS-COCRW",
    title: "CoCrW Spherical Powder, Dental Alloy",
    identifiers: [
      ["Classification", "ISO 22674 Type 5"],
      ["Nickel", "0.10 wt % max"],
      ["Beryllium", "0.0001 wt % max"],
      ["Used for", "Dental restorations"],
    ],
    composition: {
      columns: ["Limit (wt %)"],
      rows: [
        ["Cobalt (Co)", "Balance"], ["Chromium (Cr)", "27.0 – 30.0"], ["Tungsten (W)", "8.5 – 9.5"],
        ["Silicon (Si)", "0.8 – 1.2"], ["Iron (Fe)", "0.50 max"], ["Manganese (Mn)", "0.30 max"],
        ["Nickel (Ni)", "0.10 max"], ["Oxygen (O)", "0.05 max"], ["Cadmium (Cd)", "0.02 max"],
        ["Beryllium (Be)", "0.0001 max"],
      ],
    },
    psd: {
      basis: "Typical", unit: "µm", note: LASER_DIFF,
      cuts: [
        { application: "Laser PBF, fine", cut: "10 – 45 µm", d10: "14.0", d50: "26.0", d90: "40.0" },
        { application: "Laser PBF", cut: "15 – 45 µm", d10: "24.0", d50: "36.0", d90: "48.0" },
      ],
    },
    properties: {
      valueHead: "Value",
      rows: [
        ["Flow, Hall", "20 s / 50 g max", "ASTM B213"], ["Apparent density", "4.15 g/cm³ min", "ASTM B212"],
        ["Tapped density", "4.30 g/cm³ min", "ASTM B527"], ["True density", "8.50 g/cm³ min", "ASTM B923"],
      ],
    },
  },

  "powder-alsi10mg": {
    docId: "RSH-DS-ALSI10MG",
    title: "AlSi10Mg Spherical Powder",
    identifiers: [
      ["Designation", "EN AC-43000 (EN AC-AlSi10Mg)"],
      ["AM specification", "ASTM F3318, AMS 7018"],
    ],
    composition: {
      columns: ["Limit (wt %)"],
      rows: [
        ["Aluminium (Al)", "Balance"], ["Silicon (Si)", "9.0 – 11.0"], ["Magnesium (Mg)", "0.20 – 0.45"],
        ["Iron (Fe)", "0.55 max"], ["Manganese (Mn)", "0.45 max"], ["Titanium (Ti)", "0.15 max"],
        ["Zinc (Zn)", "0.10 max"], ["Copper (Cu)", "0.05 max"], ["Nickel (Ni)", "0.05 max"],
        ["Lead (Pb)", "0.05 max"], ["Tin (Sn)", "0.05 max"], ["Oxygen (O)", "0.08 max"],
        ["Nitrogen (N)", "0.05 max"],
      ],
      note: "Composition per EN AC-43000 / ASTM F3318.",
    },
    psd: {
      basis: "Typical", unit: "µm", note: LASER_DIFF,
      cuts: [
        { application: "Laser PBF, fine", cut: "15 – 45 µm", d10: "17.0", d50: "24.0", d90: "35.0" },
        { application: "Laser PBF", cut: "15 – 53 µm", d10: "24.0", d50: "40.0", d90: "56.0" },
        { application: "Laser PBF / DED", cut: "20 – 63 µm", d10: "23.0", d50: "39.0", d90: "65.0" },
        { application: "DED", cut: "32 – 80 µm", d10: "28.0", d50: "52.0", d90: "76.0" },
      ],
    },
    properties: {
      valueHead: "Value",
      rows: [
        ["Flow, Hall", "25.0 s / 50 g", "ASTM B213"], ["Apparent density", "1.35 g/cm³ min", "ASTM B212"],
        ["Tapped density", "1.50 g/cm³ min", "ASTM B527"], ["True density", "2.67 g/cm³ min", "ASTM B923"],
      ],
    },
  },

  "powder-al-7075": {
    docId: "RSH-DS-AL7075-45106",
    title: "Aluminium 7075 Spherical Powder, 45 – 106 µm",
    identifiers: [
      ["UNS", "A97075"],
      ["Designation", "EN AW-7075 (EN AW-AlZn5.5MgCu)"],
      ["ASTM", "B209, B211"],
      ["Powder specification", "ISO/ASTM 52907"],
    ],
    composition: {
      columns: ["Limit (wt %)"],
      rows: [
        ["Aluminium (Al)", "Balance"], ["Zinc (Zn)", "5.1 – 6.1"], ["Magnesium (Mg)", "2.1 – 2.9"],
        ["Copper (Cu)", "1.2 – 2.0"], ["Chromium (Cr)", "0.18 – 0.28"], ["Iron (Fe)", "0.50 max"],
        ["Silicon (Si)", "0.40 max"], ["Manganese (Mn)", "0.30 max"], ["Titanium (Ti)", "0.20 max"],
        ["Others, each", "0.05 max"], ["Others, total", "0.15 max"],
      ],
      note: "Composition per UNS A97075.",
    },
    psd: {
      basis: "Typical", unit: "µm", note: "Typical values. ASTM B822.",
      cuts: [{ cut: "45 – 106 µm", d10: "53.17", d50: "79.15", d90: "97.82" }],
    },
    properties: {
      valueHead: "Value",
      rows: [["Flow, Hall", "25.0 s / 50 g", "ASTM B213"], ["True density", "2.81 g/cm³ min", "ASTM B923"]],
    },
  },

  "powder-al-995": {
    docId: "RSH-DS-AL995-1553",
    title: "Aluminium 99.5 Spherical Powder, 15 – 53 µm",
    identifiers: [
      ["UNS", "A91050"],
      ["Designation", "EN AW-1050A (EN AW-Al 99.5)"],
      ["CAS", "7429-90-5"],
    ],
    composition: {
      columns: ["Limit (wt %)"],
      rows: [
        ["Aluminium (Al)", "99.50 min"], ["Iron (Fe)", "0.40 max"], ["Silicon (Si)", "0.25 max"],
        ["Zinc (Zn)", "0.07 max"], ["Copper (Cu)", "0.05 max"], ["Manganese (Mn)", "0.05 max"],
        ["Magnesium (Mg)", "0.05 max"], ["Titanium (Ti)", "0.05 max"], ["Calcium (Ca)", "0.042 max"],
        ["Nickel (Ni)", "0.023 max"], ["Others, total", "0.15 max"],
      ],
    },
    psd: {
      basis: "Typical", unit: "µm", note: "Typical values. ASTM B822.",
      cuts: [{ cut: "15 – 53 µm", d10: "19.0", d50: "35.0", d90: "55.0" }],
    },
    properties: {
      valueHead: "Value",
      rows: [
        ["Flow, Hall", "25.0 s / 50 g", "ASTM B213"], ["Apparent density", "1.41 g/cm³", "ASTM B212"],
        ["Tapped density", "1.53 g/cm³", "ASTM B527"], ["True density", "2.70 g/cm³ min", "ASTM B923"],
      ],
    },
  },

  "powder-tungsten": {
    docId: "RSH-DS-W-1545",
    title: "Tungsten (W) Spherical Powder, 15 – 45 µm",
    identifiers: [["Element", "Tungsten (W), 99.0 % min"]],
    composition: {
      columns: ["Limit (wt %)"],
      rows: [
        ["Tungsten (W)", "99.0 min"], ["Iron (Fe)", "0.04 max"], ["Nickel (Ni)", "0.02 max"],
        ["Molybdenum (Mo)", "0.04 max"], ["Chromium (Cr)", "0.02 max"], ["Titanium (Ti)", "0.02 max"],
        ["Silicon (Si)", "0.02 max"], ["Carbon (C)", "0.02 max"], ["Oxygen (O)", "0.10 max"],
        ["Nitrogen (N)", "0.02 max"], ["Others, total", "0.10 max"],
      ],
    },
    psd: {
      basis: "Typical", unit: "µm", note: "Typical values. ASTM B822.",
      cuts: [{ cut: "15 – 45 µm", d10: "17.4", d50: "29.8", d90: "42.7" }],
    },
    properties: {
      valueHead: "Typical",
      rows: [
        ["Flow, Hall", "12.85 s / 50 g", "ASTM B213"], ["Apparent density", "9.25 g/cm³", "ASTM B212"],
        ["Tapped density", "10.42 g/cm³", "ASTM B527"],
      ],
    },
  },

  "powder-al2o3-nano": {
    docId: "RSH-DS-AL2O3-NANO",
    title: "Aluminium Oxide (Al₂O₃) Nanopowder, below 100 nm",
    identifiers: [
      ["CAS", "1344-28-1"],
      ["Purity", "99 %"],
      ["Mohs hardness", "9"],
      ["Used for", "Ceramic composites and coatings"],
    ],
    composition: {
      columns: ["Limit (wt %)"],
      rows: [
        ["Aluminium oxide (Al₂O₃)", "99.0 min"], ["Titanium (Ti)", "0.61 max"], ["Nickel (Ni)", "0.08 max"],
        ["Iron (Fe)", "0.06 max"], ["Silicon (Si)", "0.05 max"], ["Others, total", "1.20 max"],
      ],
      note: "Purity declared as 99 %; individual impurity limits shown above.",
    },
    psd: {
      basis: "Typical", unit: "nm", note: "Typical values. ISO 13320. D-values in nm.",
      cuts: [{ cut: "< 100 nm", d10: "26", d50: "41", d90: "70" }],
    },
    properties: { valueHead: "Value", rows: [["True density", "3.95 g/cm³ min", "ASTM B923"]] },
  },
};

export function powderSheet(slug: string): PowderSheet | null {
  return POWDER_SHEETS[slug] ?? null;
}

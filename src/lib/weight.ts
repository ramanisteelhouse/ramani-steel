/**
 * Theoretical weight for the calculator: weight = volume × density.
 * Dimensions in mm and density in g/cm³, so dividing by 1,000,000 gives kg.
 */
export type ShapeKind = "flat" | "round" | "tube";

export const SHAPES = {
  sheet: { label: "Sheet", kind: "flat" },
  plate: { label: "Plate", kind: "flat" },
  coil: { label: "Coil or strip", kind: "flat" },
  "round-bar": { label: "Round bar", kind: "round" },
  "flat-bar": { label: "Flat bar", kind: "flat" },
  tube: { label: "Pipe or tube", kind: "tube" },
  wire: { label: "Wire", kind: "round" },
  busbar: { label: "Busbar", kind: "flat" },
} as const satisfies Record<string, { label: string; kind: ShapeKind }>;

export type Shape = keyof typeof SHAPES;

export const UNITS = {
  mm: { label: "Millimetres (mm)", mm: 1 },
  cm: { label: "Centimetres (cm)", mm: 10 },
  m: { label: "Metres (m)", mm: 1000 },
  in: { label: "Inches (in)", mm: 25.4 },
  ft: { label: "Feet (ft)", mm: 304.8 },
} as const;

export type Unit = keyof typeof UNITS;

export type Size = { thickness: number; width: number; diameter: number; length: number };

/** All sizes in mm. For pipe and tube, diameter is the outside one and thickness the wall. */
export function pieceWeightKg(kind: ShapeKind, density: number, size: Size): number | null {
  const { thickness, width, diameter, length } = size;
  if (kind === "tube" && !(thickness > 0 && thickness * 2 <= diameter)) return null;
  const area =
    kind === "flat"
      ? width * thickness
      : kind === "round"
        ? (Math.PI / 4) * diameter * diameter
        : Math.PI * (diameter - thickness) * thickness;
  const kg = (area * length * density) / 1_000_000;
  return Number.isFinite(kg) && kg > 0 ? kg : null;
}

/** "480.06", "9,021.3", "0.045": enough figures for the size of the number. */
export function formatKg(kg: number): string {
  return kg.toLocaleString("en-IN", { maximumFractionDigits: kg < 1 ? 3 : 2 });
}

/**
 * Nominal densities (g/cm³) for grades whose own page does not publish one. Most
 * are from producer datasheets: Special Metals, VDM Metals, Haynes, Outokumpu,
 * Carpenter and Alleima. Titanium Grade 6, Alloy 330, 253MA and Hastelloy G are
 * from distributor or reference listings, so check those against a mill
 * certificate. Stainless 310 follows the figure already used for 310S.
 * Inconel 626 is left out: no producer publishes a grade by that number.
 */
export const EXTRA_DENSITY: Record<string, number> = {
  "nickel-270": 8.91,
  "titanium-grade-6": 4.48,
  "stainless-steel-310": 8.0,
  "904l": 8.0,
  "254-smo": 8.0,
  "smo-654": 8.0,
  "al-6xn": 8.1,
  "alloy-926": 8.1,
  "alloy-330": 8.08,
  "alloy-20": 8.08,
  "alloy-28": 8.0,
  "alloy-31": 8.05,
  "alloy-59": 8.6,
  "alloy-253ma": 7.8,
  "inconel-602ca": 7.93,
  "inconel-617": 8.36,
  "inconel-725": 8.31,
  "inconel-751": 8.22,
  "incoloy-330": 8.08,
  "incoloy-909": 8.19,
  "incoloy-925": 8.08,
  "monel-k400": 8.8,
  "monel-k405": 8.8,
  "hastelloy-c4": 8.64,
  "hastelloy-c2000": 8.5,
  "hastelloy-b3": 9.22,
  "hastelloy-g": 8.31,
  "nimonic-75": 8.37,
  "nimonic-80a": 8.19,
  "nimonic-90": 8.18,
};

/**
 * Stock size ranges and applications, per grade.
 *
 * SOURCE OF THE SIZES: `Sample_Product_File (24) (1).csv` on the company share —
 * Ramani Steel House's own product file, 235 rows. The ranges below are the actual
 * minimum and maximum of the dimensions recorded there for each grade and form,
 * aggregated by `scripts/parse-stock.mjs`. Nothing is rounded up, extrapolated or
 * invented.
 *
 * ⚠️ These are sizes the company has held and listed — NOT a live stock position.
 * Every table is labelled that way on the page, and every product page tells the
 * buyer to confirm current availability. Do not relabel these as "in stock".
 *
 * SOURCE OF THE APPLICATIONS: standard, independently verifiable material
 * behaviour for each grade — the properties that determine where a grade is
 * specified. These describe the material, not any claim about Ramani Steel House's
 * own project history. No customer or project is named.
 *
 * STANDARDS: cited only where they appear in the source data (B265, F136) or are
 * the unambiguous standard for that product form (B348 for bar). Where a form's
 * standard is not established for this company, it is omitted rather than assumed.
 */

export type SizeRow = {
  form: string;
  thicknessMm: string | null;
  /** Diameter instead of thickness, for bar. */
  diameterMm?: string | null;
  widthMm: string | null;
  lengthMm: string | null;
};

export type GradeSpec = {
  /** Common name used in search, e.g. "Ti-6Al-4V". */
  alsoKnownAs?: string;
  /** Short factual description of what distinguishes the grade. */
  character: string;
  standards: string[];
  sizes: SizeRow[];
  applications: { sector: string; detail: string }[];
  /** Real questions buyers ask, answered from verifiable material facts. */
  faqs?: { question: string; answer: string }[];
};

export const GRADE_SPECS: Record<string, GradeSpec> = {
  "titanium-grade-1": {
    character:
      "The softest and most ductile of the commercially pure titanium grades. Lowest strength of the CP grades, but the best formability, which is why it is chosen where material has to be deep drawn or tightly bent rather than loaded hard.",
    standards: ["ASTM B265", "ASME SB265"],
    sizes: [
      { form: "Sheet", thicknessMm: "1.0 – 5.0", widthMm: "690 – 1500", lengthMm: "795 – 6000" },
      { form: "Plate", thicknessMm: "1.0 – 4.0", widthMm: "1250 – 2010", lengthMm: "2500 – 6005" },
      { form: "Cold rolled", thicknessMm: "0.5", widthMm: "255 – 1380", lengthMm: "740 – 2750" },
      { form: "Hot rolled", thicknessMm: "5.0", widthMm: "1220", lengthMm: "2440" },
    ],
    applications: [
      { sector: "Chemical processing", detail: "Tank linings, vessel cladding and ducting where corrosion resistance matters more than strength." },
      { sector: "Marine", detail: "Components in seawater service, where titanium is effectively immune to chloride pitting." },
      { sector: "Medical", detail: "Non-load-bearing surgical and dental components." },
      { sector: "Architecture", detail: "Cladding and roofing panels, chosen for formability and a stable finish." },
    ],
    faqs: [
      {
        question: "What is the difference between Titanium Grade 1 and Grade 2?",
        answer:
          "Both are commercially pure. Grade 1 has the lowest oxygen and iron content, giving it the lowest strength and the highest ductility of the CP grades. Grade 2 carries slightly more oxygen and iron, giving higher strength while remaining readily formable. Grade 2 is the more common choice for general chemical and marine service; Grade 1 is chosen when the part has to be severely formed.",
      },
    ],
  },

  "titanium-grade-2": {
    character:
      "The workhorse commercially pure grade, and the one most often specified for chemical and marine service. It balances useful strength with good weldability and formability, and it is the CP grade most widely available in plate.",
    standards: ["ASTM B265", "ASME SB265"],
    sizes: [
      { form: "Sheet", thicknessMm: "1.0 – 12.0", widthMm: "1000 – 2000", lengthMm: "2000 – 6000" },
      { form: "Plate", thicknessMm: "1.0 – 10.0", widthMm: "1250 – 1500", lengthMm: "2500 – 6000" },
      { form: "Sheet (2B finish)", thicknessMm: "0.5 – 2.0", widthMm: "340 – 1070", lengthMm: "600 – 2000" },
      { form: "Cold rolled", thicknessMm: "2.0", widthMm: "1220", lengthMm: "2438" },
      { form: "Coil", thicknessMm: "0.1 – 0.2", widthMm: "240", lengthMm: null },
    ],
    applications: [
      { sector: "Chemical processing", detail: "Heat exchangers, reactor vessels, columns and piping in chloride and oxidising acid service." },
      { sector: "Desalination", detail: "Plate and tubular heat exchangers, where seawater would rapidly attack stainless." },
      { sector: "Power generation", detail: "Surface condenser tubing and tube sheets on coastal and estuarine plant." },
      { sector: "Oil & gas", detail: "Heat exchangers and piping in offshore process duty." },
    ],
    faqs: [
      {
        question: "Which ASTM standard applies to Titanium Grade 2 plate and sheet?",
        answer:
          "ASTM B265 covers titanium and titanium alloy strip, sheet and plate, with ASME SB265 as the equivalent for pressure-vessel work. Bar and billet fall under ASTM B348 instead. Tell us which you are buying to and we will confirm what we can supply against it before you order.",
      },
      {
        question: "Can Titanium Grade 2 be welded?",
        answer:
          "Yes. Grade 2 is readily fusion welded, but titanium picks up oxygen, nitrogen and hydrogen rapidly at welding temperature, so the weld and the heat-affected zone must be shielded with inert gas on both sides. Contamination shows as a coloured oxide and embrittles the joint.",
      },
    ],
  },

  "titanium-grade-4": {
    character:
      "The highest-strength commercially pure grade, carrying the most oxygen of the CP series. It is specified where CP corrosion behaviour is wanted but Grade 2 is not strong enough, at the cost of reduced formability.",
    standards: ["ASTM B265"],
    sizes: [
      { form: "Sheet", thicknessMm: "1.2", widthMm: "915", lengthMm: "2440" },
      { form: "Coil", thicknessMm: "0.13", widthMm: "305", lengthMm: null },
    ],
    applications: [
      { sector: "Medical", detail: "Surgical implants and instruments where higher strength is needed without moving to an alloy." },
      { sector: "Aerospace", detail: "Airframe components and fittings in the commercially pure range." },
      { sector: "Chemical processing", detail: "Higher-pressure equipment in the same corrosive service as Grade 2." },
    ],
  },

  "titanium-grade-5": {
    alsoKnownAs: "Ti-6Al-4V",
    character:
      "The most widely used titanium alloy in the world, accounting for the majority of all titanium consumed. Aluminium and vanadium raise strength far above the commercially pure grades while keeping titanium's density advantage, and it responds to solution treatment and ageing.",
    standards: ["ASTM B265", "ASTM B348", "ASTM F136"],
    sizes: [
      { form: "Sheet", thicknessMm: "0.28 – 3.3", widthMm: "178 – 1560", lengthMm: "710 – 4000" },
      { form: "Plate", thicknessMm: "4.0 – 100.0", widthMm: "300 – 1683", lengthMm: "120 – 3171" },
    ],
    applications: [
      { sector: "Aerospace", detail: "Airframe structures, engine components, fasteners and landing-gear parts, where strength-to-weight decides the design." },
      { sector: "Medical", detail: "Orthopaedic implants and prostheses. Implant use is normally specified as Grade 23 (ELI) rather than standard Grade 5." },
      { sector: "Oil & gas", detail: "Downhole tooling, drill components and subsea hardware." },
      { sector: "Motorsport & performance", detail: "Connecting rods, valves, fasteners and exhaust components." },
    ],
    faqs: [
      {
        question: "What is the difference between Titanium Grade 5 and Grade 23?",
        answer:
          "They share the same Ti-6Al-4V composition, but Grade 23 is the Extra Low Interstitial version: oxygen, nitrogen, carbon and iron are held to tighter limits. That reduces strength slightly and improves fracture toughness and ductility, which is why Grade 23 is the grade specified for surgical implants under ASTM F136, and Grade 5 is the general engineering and aerospace choice.",
      },
      {
        question: "What thickness of Titanium Grade 5 plate is available?",
        answer:
          "Our product file records Grade 5 in sheet from 0.28 mm and in plate up to 100 mm thick. Availability changes constantly, so send the thickness, width and length you need and we will confirm what is actually in stock against your requirement.",
      },
      {
        question: "Is Titanium Grade 5 magnetic?",
        answer:
          "No. Ti-6Al-4V is not ferromagnetic, which is one reason it is used in medical imaging environments and in equipment where magnetic signature matters.",
      },
    ],
  },

  "titanium-grade-23": {
    alsoKnownAs: "Ti-6Al-4V ELI",
    character:
      "The Extra Low Interstitial version of Ti-6Al-4V. Tighter limits on oxygen, nitrogen, carbon and iron trade a little strength for markedly better fracture toughness and ductility, including at cryogenic temperature.",
    standards: ["ASTM B265", "ASTM F136"],
    sizes: [
      { form: "Plate", thicknessMm: "4.0 – 5.0", widthMm: "260 – 1250", lengthMm: "1475 – 3010" },
    ],
    applications: [
      { sector: "Medical", detail: "The implant grade. Specified under ASTM F136 for orthopaedic implants, bone screws and joint replacements." },
      { sector: "Aerospace", detail: "Damage-tolerant structures where fracture toughness governs rather than peak strength." },
      { sector: "Cryogenic", detail: "Components holding ductility at very low service temperatures." },
    ],
  },
};

export function gradeSpec(slug: string): GradeSpec | null {
  return GRADE_SPECS[slug] ?? null;
}

/** True when a grade has any published size data. */
export function hasSizes(slug: string): boolean {
  return (GRADE_SPECS[slug]?.sizes.length ?? 0) > 0;
}

import { materialStandard, MATERIAL_STANDARDS } from "@/lib/material-standards";
import { gradeSpec, type SizeRow } from "@/lib/specs";

/**
 * The three forms in which Ramani Steel House supplies titanium: sheet, plate and
 * round bar. Not pipe or tube — the business does not supply them, and no page
 * should read as though it does.
 *
 * WHY THESE PAGES EXIST. A buyer searches for the form, not the grade:
 * "titanium sheet supplier Mumbai", "titanium round bar stockist". The grade pages
 * answer "what is Grade 2"; these answer "who sells me titanium sheet, to what
 * standard, in what sizes, at what weight". Both competitor pages reviewed (Parag
 * Metals' titanium sheets, Virwadia Steels' titanium suppliers) are organised the
 * same way — one page per form — and the stronger of them backs it with a size
 * table, a weight chart, uses and FAQs. This does the same with data that is ours.
 *
 * WHAT IS DELIBERATELY NOT HERE:
 *  - A thickness-tolerance chart. ASTM B265 publishes tolerance tables that vary
 *    by thickness, width and finish, and no copy of the standard is on the
 *    company share to transcribe them from. A competitor page prints one under
 *    the wrong alloy's heading with the wrong units; a wrong tolerance is worse
 *    than none. The page says which standard governs and asks for the tolerance
 *    the buyer needs.
 *  - Export destinations. The importer-exporter code and the AS9120 scope
 *    establish that the company exports; which countries it has shipped to has
 *    not been confirmed.
 *  - Stock quantities. Sizes shown are ranges the company's product file records,
 *    labelled as listings, never as stock.
 */

export type TitaniumFormSlug = "titanium-sheets" | "titanium-plates" | "titanium-round-bars";

export type TitaniumForm = {
  slug: TitaniumFormSlug;
  /** "Titanium Sheets" — the heading and title subject. */
  plural: string;
  /** "Titanium Sheet" */
  singular: string;
  /** Lower-case word for running text: "sheet". */
  word: string;
  astm: string;
  asme: string;
  /** What the specification covers, in its own terms. */
  scope: string;
  /** One clause saying what the product is, for the opening answer. */
  answerLead: string;
  /** Row labels in GradeSpec.sizes that belong to this form. */
  sizeForms: string[];
  metaDescription: string;
  /** "What is …?" — the definitional section, written to be quoted. */
  whatIs: string[];
  types: { name: string; text: string }[];
  advantages: { title: string; text: string }[];
  uses: { sector: string; detail: string }[];
  /** What a buyer should put in an enquiry for this form. */
  orderChecklist: string[];
  faqs: { question: string; answer: string }[];
};

const ADVANTAGES = {
  strength: {
    title: "Strength for its weight",
    text: "Titanium's density is about 4.5 g/cm³ against roughly 8.0 for stainless steel — more than 40% lighter — and the alloy grades are as strong as many steels.",
  },
  corrosion: {
    title: "Corrosion resistance",
    text: "A thin oxide film forms on the surface and repairs itself wherever oxygen or moisture is present. It resists seawater, chlorides and oxidising acids that attack stainless steel.",
  },
  biocompatible: {
    title: "Biocompatible",
    text: "Titanium does not provoke the body's defences, which is why Grades 2, 5 and 23 are used for medical and dental components.",
  },
  nonMagnetic: {
    title: "Non-magnetic",
    text: "Titanium is not attracted to a magnet, which matters in electronics, instrumentation and medical imaging environments.",
  },
  expansion: {
    title: "Low thermal expansion",
    text: "Titanium expands about half as much as austenitic stainless steel when heated, which keeps joints and close-fitting parts stable through temperature swings.",
  },
  weldable: {
    title: "Weldable",
    text: "Commercially pure grades fusion-weld readily, provided the weld and the metal beside it are shielded with inert gas on both sides while hot.",
  },
};

const FOR_ENQUIRY_COMMON = [
  "Grade (for example Grade 2, Grade 5, Grade 7)",
  "The standard you buy to, if any — ASTM B265 / ASME SB-265 or another",
  "Quantity, and whether it is a one-off or a repeat requirement",
  "Delivery location, and whether it is for export",
  "The certificate you need: the mill test certificate is standard; say if you need third-party inspection",
];

export const TITANIUM_FORMS: Record<TitaniumFormSlug, TitaniumForm> = {
  "titanium-sheets": {
    slug: "titanium-sheets",
    plural: "Titanium Sheets",
    singular: "Titanium Sheet",
    word: "sheet",
    astm: "ASTM B265",
    asme: "ASME SB-265",
    scope: "titanium and titanium alloy strip, sheet and plate",
    answerLead: "flat-rolled titanium in thin gauge, supplied flat in cut lengths",
    sizeForms: ["Sheet", "Sheet (2B finish)", "Cold rolled"],
    metaDescription:
      "Titanium sheets in commercially pure and alloy grades to ASTM B265 / ASME SB-265 from Ramani Steel House, Mumbai. Sizes, weight chart, finishes and mill test certificates.",
    whatIs: [
      "Titanium sheet is flat-rolled titanium in thin gauge, supplied flat in cut lengths. It is made from commercially pure titanium — Grades 1, 2, 3, 4 and 7, which differ in oxygen and iron content and so in strength — or from alloys such as Grade 5 (Ti-6Al-4V) and Grade 12.",
      "Sheet is chosen where a part must survive seawater, chlorides or oxidising acids, or where weight decides the design. It is specified to ASTM B265, which covers titanium and titanium alloy strip, sheet and plate; ASME SB-265 is the same specification adopted into the boiler and pressure-vessel code, and is what pressure-equipment buyers quote.",
    ],
    types: [
      {
        name: "Cold rolled sheet",
        text: "Rolled at room temperature to thin gauge, then annealed and pickled. It gives the smoothest surface and the tightest control of thickness, and is the usual route for the thinnest gauges.",
      },
      {
        name: "Hot rolled sheet",
        text: "Rolled hot, annealed and descaled. Used for the heavier end of the sheet range; the surface is a uniform matt grey and the thickness tolerance is wider than on cold rolled.",
      },
      {
        name: "2B finish",
        text: "A smooth, matt-bright cold-rolled surface. Titanium sheet in 2B finish appears in our size listings below; confirm the finish alongside the grade and thickness when you enquire.",
      },
    ],
    advantages: [
      ADVANTAGES.strength, ADVANTAGES.corrosion, ADVANTAGES.biocompatible,
      ADVANTAGES.nonMagnetic, ADVANTAGES.expansion,
    ],
    uses: [
      { sector: "Plate heat exchangers", detail: "Thin sheet is pressed into the corrugated plates of seawater-cooled heat exchangers, where stainless steel would pit." },
      { sector: "Chemical processing", detail: "Linings, vessels, baskets and anode substrates exposed to chlorides and oxidising acids." },
      { sector: "Desalination and marine", detail: "Equipment in contact with seawater and brine, where titanium's resistance gives a service life stainless cannot." },
      { sector: "Aerospace", detail: "Skin panels, ducting and fire-wall sheet, in commercially pure grades and Grade 5." },
      { sector: "Medical", detail: "Device housings, instrument components and trays in Grades 2 and 23." },
      { sector: "Architecture", detail: "Cladding and roofing, for formability and a finish that does not weather." },
    ],
    orderChecklist: [
      "Thickness, width and length — in millimetres, or inches if you work in those",
      "Finish: cold rolled, hot rolled or 2B",
      ...FOR_ENQUIRY_COMMON,
    ],
    faqs: [
      {
        question: "Which standard applies to titanium sheet?",
        answer:
          "ASTM B265 covers titanium and titanium alloy strip, sheet and plate, and ASME SB-265 is its pressure-vessel equivalent. Titanium round bar falls under ASTM B348 instead. Tell us which you are buying to and we will confirm what we can supply against it before you order.",
      },
      {
        question: "What is the difference between titanium sheet and titanium plate?",
        answer:
          "Plate is the thicker flat product and sheet the thinner, and the standard draws the line by thickness. In everyday trade the two words overlap — our own listings include plate from 1 mm — so quote the thickness, width and length you need rather than relying on the word.",
      },
      {
        question: "How much does titanium sheet weigh?",
        answer:
          "Commercially pure titanium weighs about 4.5 kg per square metre for every millimetre of thickness, so a 1 mm sheet is about 4.5 kg/m² and a 1250 × 2500 mm sheet about 14 kg. Grade 5 is slightly lighter at 4.43 g/cm³. The weight chart on this page lists every common thickness.",
      },
      {
        question: "Can you cut titanium sheet to size?",
        answer:
          "Yes. Our processing covers shearing, laser cutting, waterjet cutting, slitting and band saw cutting, and we confirm which applies to titanium at the thickness you need. Tell us the part dimensions and quantity and we quote the cut sizes rather than a full sheet.",
      },
      {
        question: "Which test certificate comes with titanium sheet?",
        answer:
          "Material is supplied with the mill test certificate, which reports the chemistry and mechanical properties of the heat you receive. If you need third-party inspection or a specific certificate type, say so in the enquiry and we confirm what we can arrange before you order.",
      },
      {
        question: "What decides the price of titanium sheet?",
        answer:
          "The grade, the thickness and size, the quantity, whether it is cut to size, the standard and certificate you need, and the current titanium market. We quote against a specific requirement rather than publish a rate: send the grade, thickness, width, length and quantity, and we confirm availability and price.",
      },
      {
        question: "Do you supply titanium pipe or tube?",
        answer:
          "No. We supply titanium as sheet, plate and round bar, and as titanium powder for additive manufacturing. If your requirement is pipe or tube we would rather tell you now than waste your time.",
      },
    ],
  },

  "titanium-plates": {
    slug: "titanium-plates",
    plural: "Titanium Plates",
    singular: "Titanium Plate",
    word: "plate",
    astm: "ASTM B265",
    asme: "ASME SB-265",
    scope: "titanium and titanium alloy strip, sheet and plate",
    answerLead: "heavy flat-rolled titanium, hot rolled, annealed and descaled",
    sizeForms: ["Plate", "Hot rolled"],
    metaDescription:
      "Titanium plates in commercially pure and alloy grades to ASTM B265 / ASME SB-265 from Ramani Steel House, Mumbai. Thickness ranges, weight chart and mill test certificates.",
    whatIs: [
      "Titanium plate is the heavier flat-rolled product: hot rolled, annealed and descaled, supplied flat in cut sizes. It is used for pressure equipment, heat-exchanger tube sheets, structural parts and components machined from the solid.",
      "Plate is covered by the same specification as sheet — ASTM B265, which spans titanium and titanium alloy strip, sheet and plate — with ASME SB-265 as its pressure-vessel form. Grade 2 is the commercially pure grade most widely available in plate; Grade 5 is chosen where strength decides, and Grades 7 and 12 where hot or reducing chemistry rules out Grade 2.",
    ],
    types: [
      {
        name: "Hot rolled and annealed",
        text: "The standard condition for plate: rolled hot to thickness, then annealed so the metal is soft, uniform and formable. The properties tabled on this page are the minimums for the annealed condition.",
      },
      {
        name: "Descaled surface",
        text: "Hot rolling leaves an oxide scale. Pickling removes it and leaves a uniform matt grey surface; ask for it when the plate will be welded or fabricated and surface condition matters.",
      },
      {
        name: "Cut to size",
        text: "Plate can be cut to your part sizes by waterjet, laser or band saw rather than bought as a full sheet. Cutting parameters for titanium differ from steel's, so give us the thickness and the part.",
      },
    ],
    advantages: [
      ADVANTAGES.corrosion, ADVANTAGES.strength, ADVANTAGES.weldable,
      ADVANTAGES.expansion, ADVANTAGES.biocompatible,
    ],
    uses: [
      { sector: "Heat exchangers", detail: "Tube sheets and shells for seawater and chloride-bearing duty, in Grade 2, with Grades 7 and 12 where conditions are harsher." },
      { sector: "Chemical reactors and vessels", detail: "Pressure vessels and process columns where chlorides or oxidising acids would corrode stainless steel." },
      { sector: "Desalination and offshore", detail: "Plate for seawater systems on platforms and desalination plant." },
      { sector: "Aerospace structures", detail: "Machined structural parts in Grade 5, where strength per kilogram decides." },
      { sector: "Electrochemical", detail: "Substrates for anodes in chlor-alkali and plating plant." },
      { sector: "Power generation", detail: "Condenser tube sheets and water boxes on coastal and estuarine plant." },
    ],
    orderChecklist: [
      "Thickness, width and length — plate is quoted to size, not to a standard sheet",
      "Whether the plate will be welded, machined or formed, which affects the surface to ask for",
      ...FOR_ENQUIRY_COMMON,
    ],
    faqs: [
      {
        question: "Which standard applies to titanium plate?",
        answer:
          "ASTM B265, which covers titanium and titanium alloy strip, sheet and plate; ASME SB-265 is the same specification for pressure-vessel work. Round bar is covered by ASTM B348 instead. Tell us which you buy to and we confirm what we can supply against it.",
      },
      {
        question: "Which grade of titanium plate should I choose?",
        answer:
          "Grade 2 for general corrosion and seawater duty. Grade 5 (Ti-6Al-4V) where strength per weight decides. Grade 7 or Grade 12 for hot reducing acids or hot brines, where Grade 2 would corrode. Grade 23 where an ELI alloy is required. Send the service conditions and we will advise.",
      },
      {
        question: "How much does titanium plate weigh?",
        answer:
          "Commercially pure titanium weighs about 4.5 kg per square metre per millimetre of thickness — a 10 mm plate is about 45 kg/m². Grade 5 is slightly lighter at 4.43 g/cm³. The weight chart on this page lists common thicknesses; actual weight varies within the thickness tolerance.",
      },
      {
        question: "Can titanium plate be welded?",
        answer:
          "Yes. Commercially pure grades fusion-weld readily, but titanium absorbs oxygen, nitrogen and hydrogen quickly at welding temperature, so the weld and the heat-affected zone must be shielded with inert gas on both sides. Contamination shows as a coloured oxide and embrittles the joint.",
      },
      {
        question: "Do you cut titanium plate to size?",
        answer:
          "Yes — by waterjet, laser or band saw, subject to thickness. Tell us the part dimensions and quantity and we quote cut sizes rather than a full plate, which also cuts the cost of material you would otherwise pay for and discard.",
      },
      {
        question: "What decides the price of titanium plate?",
        answer:
          "The grade, the thickness and size, the quantity, whether it is cut to size, the standard and certificate you need, and the current titanium market. We quote against a specific requirement rather than publish a rate: send the grade, thickness, width, length and quantity, and we confirm availability and price.",
      },
      {
        question: "Do you supply titanium pipe or tube?",
        answer:
          "No. We supply titanium as sheet, plate and round bar, and as titanium powder for additive manufacturing. If your requirement is pipe or tube we would rather tell you now than waste your time.",
      },
    ],
  },

  "titanium-round-bars": {
    slug: "titanium-round-bars",
    plural: "Titanium Round Bars",
    singular: "Titanium Round Bar",
    word: "round bar",
    astm: "ASTM B348",
    asme: "ASME SB-348",
    scope: "titanium and titanium alloy bars and billets",
    answerLead: "solid cylindrical titanium, also called titanium rod, supplied in cut lengths",
    sizeForms: [],
    metaDescription:
      "Titanium round bars (rods) in commercially pure and alloy grades to ASTM B348 / ASME SB-348 from Ramani Steel House, Mumbai. Diameter weight chart, finishes and mill test certificates.",
    whatIs: [
      "Titanium round bar — also called titanium rod — is solid cylindrical titanium, hot finished, drawn or ground to diameter and cut to length. It is the starting material for machined parts: shafts, fasteners, valve components, fittings and medical components.",
      "Round bar is specified to ASTM B348, which covers titanium and titanium alloy bars and billets; ASME SB-348 is its pressure-vessel form. Grade 2 is the corrosion-resistant commercially pure choice, Grade 5 (Ti-6Al-4V) the strength grade for shafts and fasteners, and Grade 23 the ELI alloy for demanding medical and aerospace parts.",
    ],
    types: [
      {
        name: "Annealed condition",
        text: "The default condition for bar: softened so it machines cleanly and the minimum properties tabled on this page apply. A different condition, such as solution treated and aged for Grade 5, should be stated on the enquiry.",
      },
      {
        name: "Surface finish",
        text: "Bar is quoted by finish as well as diameter — hot finished, peeled, drawn, centreless ground or polished. The finish changes the surface and how closely the diameter is held; the finishes table below sets them out.",
      },
      {
        name: "Cut lengths and pieces",
        text: "Bar can be band-sawn to your lengths or blank sizes rather than bought as a full length, which cuts the cost of material you would otherwise pay for and discard.",
      },
    ],
    advantages: [
      ADVANTAGES.strength, ADVANTAGES.corrosion, ADVANTAGES.biocompatible,
      ADVANTAGES.nonMagnetic, ADVANTAGES.weldable,
    ],
    uses: [
      { sector: "Fasteners and fixings", detail: "Bolts, studs and nuts machined from Grade 5 and Grade 2 bar, where corrosion or weight rules out steel." },
      { sector: "Shafts and pump parts", detail: "Shafts, stems and impellers in seawater and chemical pumps." },
      { sector: "Valves and fittings", detail: "Valve bodies, balls, stems and fittings machined from bar for aggressive process fluids." },
      { sector: "Medical and dental", detail: "Implant and instrument components. Surgical implants are specified to ASTM F136 (Grade 23 ELI) rather than B348 — tell us which standard your part needs." },
      { sector: "Aerospace", detail: "Machined structural and engine parts in Grade 5." },
      { sector: "Motorsport", detail: "Connecting rods, valves and fasteners, where reducing weight in moving parts pays directly." },
    ],
    orderChecklist: [
      "Diameter, and the length — full length or cut pieces",
      "Finish: hot finished, peeled, drawn, centreless ground or polished",
      "Condition, if not annealed",
      ...FOR_ENQUIRY_COMMON,
    ],
    faqs: [
      {
        question: "Which standard applies to titanium round bar?",
        answer:
          "ASTM B348, which covers titanium and titanium alloy bars and billets; ASME SB-348 is the same specification for pressure-vessel work. Sheet and plate fall under ASTM B265 instead. Tell us which you buy to and we confirm what we can supply against it.",
      },
      {
        question: "What is the difference between titanium Grade 2 and Grade 5 round bar?",
        answer:
          "Grade 2 is commercially pure titanium: excellent corrosion resistance, easy to weld, minimum tensile strength 345 MPa. Grade 5 is the Ti-6Al-4V alloy: about two and a half times as strong, at 895 MPa minimum, but harder to machine and weld. Choose Grade 2 for corrosion, Grade 5 for strength.",
      },
      {
        question: "How much does titanium round bar weigh?",
        answer:
          "Weight per metre is density times cross-sectional area. In commercially pure titanium a 20 mm bar weighs about 1.42 kg per metre and a 50 mm bar about 8.86 kg per metre; Grade 5 is slightly lighter. The weight chart on this page lists common diameters.",
      },
      {
        question: "Is titanium round bar the same as titanium rod?",
        answer:
          "In practice, yes — the two names are used interchangeably, and both are covered by ASTM B348. Buyers tend to say 'rod' for smaller diameters and 'bar' for larger ones, but there is no fixed line, so quote the diameter and length you need.",
      },
      {
        question: "Can I buy titanium bar for medical implants?",
        answer:
          "Surgical implants are specified to ASTM F136 (Grade 23 ELI), which is a different standard from B348 with tighter limits and its own testing. Tell us the standard your part is made to and we confirm what we can supply against it before you order.",
      },
      {
        question: "What decides the price of titanium round bar?",
        answer:
          "The grade, the diameter and length, the quantity, whether it is cut to size, the standard and certificate you need, and the current titanium market. We quote against a specific requirement rather than publish a rate: send the grade, diameter and length and quantity, and we confirm availability and price.",
      },
      {
        question: "Do you supply titanium pipe or tube?",
        answer:
          "No. We supply titanium as sheet, plate and round bar, and as titanium powder for additive manufacturing. If your requirement is pipe or tube we would rather tell you now than waste your time.",
      },
    ],
  },
};

export const TITANIUM_FORM_SLUGS = Object.keys(TITANIUM_FORMS) as TitaniumFormSlug[];

export function titaniumForm(slug: string): TitaniumForm | null {
  return TITANIUM_FORMS[slug as TitaniumFormSlug] ?? null;
}

/** Path of a form page. */
export const titaniumFormPath = (slug: TitaniumFormSlug) => `/products/${slug}`;

// ---------------------------------------------------------------------------
// Data derived from the standards and the company's own size listings
// ---------------------------------------------------------------------------

const gradeNumber = (slug: string) => Number(slug.replace("titanium-grade-", ""));

/** Every titanium grade that has published specification data, in grade order. */
export function titaniumGradeSlugs(): string[] {
  return Object.keys(MATERIAL_STANDARDS)
    .filter((slug) => slug.startsWith("titanium-grade-"))
    .sort((a, b) => gradeNumber(a) - gradeNumber(b));
}

export type GradeRow = {
  slug: string;
  /** Size rows from the company's product file that belong to this form. */
  sizes: SizeRow[];
};

/** Grades with the size rows, if any, the product file records for this form. */
export function gradesForForm(form: TitaniumForm): GradeRow[] {
  return titaniumGradeSlugs().map((slug) => ({
    slug,
    sizes: (gradeSpec(slug)?.sizes ?? []).filter((row) => form.sizeForms.includes(row.form)),
  }));
}

/** The minimum tensile strength for one grade, or null where not tabled. */
export function minTensile(slug: string): number | null {
  return materialStandard(slug)?.mechanical?.tensileMpa ?? null;
}

/** Grade 2 and Grade 5 stand for "commercially pure" and "alloy" in the weight charts. */
export const WEIGHT_REFERENCE = {
  cp: { slug: "titanium-grade-2", label: "Grades 1–4, 7, 12" },
  alloy: { slug: "titanium-grade-5", label: "Grades 5, 23" },
} as const;

export const MM_PER_INCH = 25.4;

/**
 * The thicknesses each flat form is charted at. Sheet stops where plate starts,
 * and plate runs as far as the company's own listings do (Grade 5 plate is
 * recorded up to 100 mm) — a chart of 0.5 mm plate would be a chart of sheet.
 */
export const WEIGHT_THICKNESSES_MM: Record<string, readonly number[]> = {
  "titanium-sheets": [0.3, 0.5, 0.8, 1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6],
  "titanium-plates": [4, 5, 6, 8, 10, 12, 16, 20, 25, 30, 40, 50, 75, 100],
};

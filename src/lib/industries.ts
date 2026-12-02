/**
 * Industry profiles.
 *
 * Each profile names the grades commonly specified in that sector and says why,
 * in one line. The reasons are established material-selection practice, not
 * claims about Ramani Steel House's customers or projects — no customer, site or
 * project is named, and none should be added without written permission.
 *
 * `imageSets` point at the company's own product photography in src/lib/images.ts.
 * An industry page shows the material we supply to that sector; it never implies
 * a photograph was taken on a customer's plant.
 *
 * Grade slugs that are not in the published catalogue are skipped at render time,
 * so a grade can be withdrawn without breaking a page.
 */

export type IndustryProfile = {
  /** Subject used to build the page title, e.g. "Oil & Gas Alloys". */
  titleSubject: string;
  h1: string;
  intro: string;
  keyGrades: { slug: string; why: string }[];
  imageSets: string[];
  faqs?: { question: string; answer: string }[];
};

export const INDUSTRY_PROFILES: Record<string, IndustryProfile> = {
  "oil-and-gas": {
    titleSubject: "Oil & Gas Alloys",
    h1: "Alloys for oil & gas",
    intro:
      "Oil and gas service combines chlorides, H₂S, CO₂, pressure and temperature in ways that rule most stainless steels out. Material choice is usually governed by NACE MR0175 / ISO 15156 for sour service and by pitting resistance for seawater. These are the grades most often specified, and where each one earns its place.",
    keyGrades: [
      { slug: "duplex-2205", why: "Chloride-bearing process piping and vessels where 316L would pit, with roughly twice its yield strength." },
      { slug: "super-duplex-32750", why: "Seawater, offshore and subsea systems that need more pitting resistance than 2205." },
      { slug: "incoloy-825", why: "Sour gas production tubing and downhole components, within its NACE MR0175 / ISO 15156 limits." },
      { slug: "inconel-625", why: "Seawater and sour-service components, and corrosion-resistant weld overlay." },
      { slug: "inconel-718", why: "High-strength downhole tools, wellhead and valve components." },
      { slug: "monel-k500", why: "Pump shafts, valve stems and oil-well tools that need strength with seawater resistance." },
      { slug: "hastelloy-c276", why: "Severe sour, chloride and acid conditions beyond the limits of lower alloys." },
      { slug: "254-smo", why: "Seawater cooling and firewater systems where 316L is not enough." },
      { slug: "titanium-grade-2", why: "Offshore seawater heat exchangers and condensers." },
    ],
    imageSets: ["duplex-super-duplex", "inconel", "hastelloy"],
    faqs: [
      {
        question: "Which alloys are suitable for sour service?",
        answer:
          "Sour service is governed by NACE MR0175 / ISO 15156, which lists corrosion-resistant alloys together with the environmental limits each is qualified for — H₂S partial pressure, temperature, chloride content, pH and elemental sulphur. Duplex and super duplex stainless, Incoloy 825, Inconel 625 and Hastelloy C276 are all used, each within its own limits. Send us the service conditions and we will tell you which grades qualify.",
      },
      {
        question: "When should super duplex replace duplex 2205?",
        answer:
          "When the chloride level and temperature exceed what 2205 can resist without pitting — seawater service is the common case. Super duplex grades such as UNS S32750 have a pitting resistance equivalent number above 40, against roughly 35 for 2205.",
      },
    ],
  },

  aerospace: {
    titleSubject: "Aerospace Alloys",
    h1: "Aerospace titanium and nickel alloys",
    intro:
      "Aerospace material is bought on strength-to-weight, high-temperature performance and, above all, traceability. Ramani Steel House is certified to AS9120:2018, the quality management standard written specifically for aerospace stockist distributors.",
    keyGrades: [
      { slug: "titanium-grade-5", why: "Airframe structures, engine components and fasteners where strength-to-weight decides." },
      { slug: "titanium-grade-9", why: "Cold-formed aerospace components, where cold formability matters." },
      { slug: "inconel-718", why: "Gas turbine discs, shafts, casings and high-strength fasteners." },
      { slug: "inconel-625", why: "Exhaust systems and ducting exposed to heat and corrosion." },
      { slug: "hastelloy-x", why: "Combustors, transition ducts and afterburner components." },
      { slug: "inconel-x750", why: "Springs and bolting that must hold their load at temperature." },
      { slug: "15-5ph", why: "Fittings and precision shafts that need transverse toughness through larger sections." },
      { slug: "17-4ph", why: "High-strength brackets, shafts and fasteners where cost matters." },
    ],
    imageSets: ["titanium", "inconel"],
    faqs: [
      {
        question: "Do you supply material for aerospace work?",
        answer:
          "Yes. Ramani Steel House holds AS9120:2018 certification, the aerospace quality management standard for stockist distributors, which covers traceability, counterfeit-material prevention and records retention. Material is supplied with its mill test certificate. The certificate is downloadable from our Quality page.",
      },
    ],
  },

  chemical: {
    titleSubject: "Chemical Process Alloys",
    h1: "Corrosion-resistant alloys for chemical processing",
    intro:
      "In chemical plant the process medium decides the alloy. Whether the environment is oxidising or reducing, how much chloride it carries and how hot it runs separate a grade that lasts decades from one that fails in months.",
    keyGrades: [
      { slug: "hastelloy-c276", why: "Reactors and heat exchangers in reducing and mixed acids." },
      { slug: "hastelloy-c22", why: "Mixed oxidising and reducing streams, and oxidising chlorides." },
      { slug: "incoloy-825", why: "Sulphuric and phosphoric acid service at lower cost than the Hastelloy grades." },
      { slug: "titanium-grade-2", why: "Chloride and oxidising-acid service, heat exchangers and vessels." },
      { slug: "titanium-grade-7", why: "Hot dilute reducing acids where Grade 2 would corrode." },
      { slug: "nickel-201", why: "Hot caustic evaporators and concentrators above about 315 °C." },
      { slug: "alloy-20", why: "Sulphuric acid handling equipment." },
      { slug: "904l", why: "Sulphuric and phosphoric acid duty where 316L is not enough." },
    ],
    imageSets: ["hastelloy", "titanium", "nickel-alloys"],
    faqs: [
      {
        question: "How do I choose between Hastelloy C276, C22 and Incoloy 825?",
        answer:
          "Start with whether the process is oxidising or reducing. C276, with more molybdenum, is stronger in reducing acids; C22, with more chromium, is stronger in oxidising media and oxidising chlorides. Incoloy 825 handles sulphuric and phosphoric acids in moderate conditions at considerably lower cost. Send the full process chemistry, temperature and concentration.",
      },
    ],
  },

  pharmaceutical: {
    titleSubject: "Pharmaceutical Stainless & Alloys",
    h1: "Stainless steel and alloys for pharmaceutical process plant",
    intro:
      "Pharmaceutical process equipment has to survive aggressive cleaning and variable chemistries without contaminating product. Low-carbon austenitic stainless is the workhorse; higher alloys take over where chlorides or reactive chemistries exceed it.",
    keyGrades: [
      { slug: "stainless-steel-316l", why: "Hygienic vessels and piping; low carbon avoids sensitisation when welded." },
      { slug: "al-6xn", why: "High-chloride clean-in-place systems where 316L would pit." },
      { slug: "hastelloy-c22", why: "Reactors exposed to aggressive and changing chemistries." },
      { slug: "hastelloy-c276", why: "Process equipment handling reducing acids." },
      { slug: "titanium-grade-2", why: "Chloride-bearing process equipment." },
    ],
    imageSets: ["stainless-steel", "hastelloy"],
    faqs: [
      {
        question: "Why is 316L specified instead of 316 for pharmaceutical equipment?",
        answer:
          "Carbon. 316L holds carbon to a low level, which prevents chromium carbides forming at grain boundaries in the heat-affected zone when the equipment is welded. That keeps the weld zone as corrosion resistant as the parent metal.",
      },
    ],
  },

  medical: {
    titleSubject: "Medical Implant Titanium & Cobalt-Chrome",
    h1: "Titanium and cobalt-chrome for medical implants",
    intro:
      "Implants are made from a short list of metals: Ti-6Al-4V ELI, commercially pure titanium and cobalt-chrome-molybdenum, with stainless steel for instruments. Ramani Steel House supplies Grade 23 ELI and commercially pure titanium as bar, sheet and plate, and these alloys as spherical powder for additive manufacturing. Tell us the standard and the certificates you need, and we will confirm what we can supply before you order.",
    keyGrades: [
      { slug: "titanium-grade-23", why: "Ti-6Al-4V ELI, the extra-low-interstitial grade specified for orthopaedic and dental implants (ASTM F136)." },
      { slug: "powder-ti64-eli", why: "Spherical Grade 23 ELI powder to ASTM F3001 for printed implants, with a 15 – 45 µm laser powder bed fusion cut." },
      { slug: "titanium-grade-2", why: "Commercially pure titanium for dental and other lower-strength implant components." },
      { slug: "powder-cpti-gr2", why: "Grade 1 and Grade 2 commercially pure titanium powder (ASTM F67) where an unalloyed surface is wanted." },
      { slug: "powder-cocrmo", why: "Cobalt-chrome-molybdenum powder to ASTM F75, for joint-bearing surfaces and dental frameworks." },
      { slug: "powder-cocrwmo", why: "Cobalt-chrome-tungsten-molybdenum alloy powder, ISO 22674 Type 5, for crowns, bridges and partial denture frameworks." },
      { slug: "stainless-steel-316l", why: "Surgical instruments and non-implant devices." },
    ],
    imageSets: ["titanium", "stainless-steel"],
    faqs: [
      {
        question: "Which titanium grade is used for medical implants?",
        answer:
          "The usual implant alloy is Ti-6Al-4V ELI, Grade 23, specified for surgical implants in ASTM F136 and, as powder for additive manufacturing, in ASTM F3001. Commercially pure titanium (ASTM F67) is used where the strength demand is lower, and cobalt-chrome-molybdenum (ASTM F75) is the usual choice for wear surfaces.",
      },
      {
        question: "Can you supply implant material with a certificate?",
        answer:
          "Tell us the standard you are working to, for example ASTM F136, and the certificates you need when you send the enquiry. We will confirm what we can supply before you order.",
      },
    ],
  },

  automobile: {
    titleSubject: "Automotive Alloys & Busbars",
    h1: "Materials for automotive and EV manufacturing",
    intro:
      "Automotive buyers need consistent material at volume — stainless for exhaust and trim, high-strength alloys for performance components, and increasingly nickel and copper conductors for electric drivetrains.",
    keyGrades: [
      { slug: "stainless-steel-304", why: "Trim, fasteners and general components." },
      { slug: "copper-busbar", why: "Pack-level current paths in electric vehicles." },
      { slug: "nickel-strip-21700", why: "Cell interconnection in 21700-format battery packs." },
      { slug: "titanium-grade-5", why: "Connecting rods, valves and fasteners in performance engines." },
      { slug: "powder-alsi10mg", why: "Lightweight printed housings and cooling channels." },
    ],
    imageSets: ["busbars", "stainless-steel"],
  },

  "ev-battery": {
    titleSubject: "Lithium-Ion Battery Nickel Strip & Busbars",
    h1: "Nickel strip and busbars for lithium-ion battery manufacturers",
    intro:
      "Lithium-ion battery packs for EV, solar and energy storage need two kinds of conductor: nickel strip, spot welded cell to cell and punched to the pack's centre distance, and copper or aluminium busbar carrying the combined current at pack level. Ramani Steel House manufactures both.",
    keyGrades: [
      { slug: "nickel-strip-18650", why: "Interconnection for 18650 cells in 2P, 3P and 4P layouts." },
      { slug: "nickel-strip-21700", why: "Interconnection for 21700 cells in 2P, 3P and 4P layouts." },
      { slug: "nickel-strip-32650", why: "Interconnection for 32650 cells." },
      { slug: "copper-busbar", why: "Module-to-module and pack-level current paths." },
      { slug: "nickel-plated-copper-busbar", why: "Pack conductors needing copper's conductivity with a corrosion-resistant surface." },
      { slug: "aluminium-busbar", why: "Weight-sensitive conductors for prismatic cells." },
    ],
    imageSets: ["busbars", "pure-nickel"],
    faqs: [
      {
        question: "Which cell formats do you produce nickel strip for?",
        answer:
          "We have produced strip for 18650, 21700, 26650, 32650 and 32700 cells, in thicknesses of 0.15 mm and 0.20 mm, with H-type, zig-zag, honeycomb, fuse and no-fuse patterns. The full fitment table is on our busbars and nickel strip page.",
      },
    ],
  },

  construction: {
    titleSubject: "Construction Stainless Steel",
    h1: "Stainless steel for construction and architecture",
    intro:
      "In construction the environment sets the grade: an inland structure, a coastal façade and a road bridge exposed to de-icing salt need different levels of chloride resistance.",
    keyGrades: [
      { slug: "stainless-steel-304", why: "Interior and inland architectural and structural work." },
      { slug: "stainless-steel-316", why: "Coastal and de-icing-salt exposure, where molybdenum improves chloride resistance." },
      { slug: "stainless-steel-316l", why: "Welded structural components in chloride environments." },
      { slug: "duplex-2205", why: "Structural members and bridges needing strength with corrosion resistance." },
      { slug: "titanium-grade-1", why: "Architectural cladding and roofing, for formability and a stable finish." },
    ],
    imageSets: ["stainless-steel", "duplex-super-duplex"],
    faqs: [
      {
        question: "Should I use 304 or 316 stainless steel outdoors?",
        answer:
          "It depends on chlorides. 316 contains molybdenum, which substantially improves resistance to pitting by chlorides, so it is the usual choice for coastal locations and anywhere exposed to de-icing salts. 304 is generally adequate inland, away from those sources.",
      },
    ],
  },

  electrical: {
    titleSubject: "Electrical Nickel & Copper Conductors",
    h1: "Nickel and copper for electrical applications",
    intro:
      "Electrical components balance conductivity against corrosion resistance, weldability and temperature. Copper and aluminium carry current; pure nickel is chosen where it has to be welded, resist corrosion or run hot.",
    keyGrades: [
      { slug: "copper-busbar", why: "Switchgear, panel boards and distribution busbars." },
      { slug: "aluminium-busbar", why: "Weight-sensitive distribution conductors." },
      { slug: "nickel-plated-copper-busbar", why: "Conductors needing a corrosion-resistant contact surface." },
      { slug: "nickel-200", why: "Leads, contacts and components where corrosion resistance matters." },
      { slug: "inconel-600", why: "Heating-element and thermocouple sheaths." },
    ],
    imageSets: ["busbars", "pure-nickel"],
    faqs: [
      {
        question: "When is nickel used instead of copper for an electrical conductor?",
        answer:
          "Copper conducts far better, so it is the default for carrying current. Nickel is chosen where the conductor must be spot welded, resist corrosion at the joint or keep its properties at elevated temperature — cell interconnects in battery packs are the most common example.",
      },
    ],
  },
};

/**
 * The industries whose profile names this grade, with the reason already written
 * for that industry page.
 *
 * Reverse lookup rather than a second list on the grade: the reason a refinery
 * buys 321H is written once, on the industry page, and the grade page shows the
 * same sentence. Two lists would drift.
 */
export function industriesForGrade(
  gradeSlug: string,
): { slug: string; titleSubject: string; why: string }[] {
  const out: { slug: string; titleSubject: string; why: string }[] = [];
  for (const [slug, profile] of Object.entries(INDUSTRY_PROFILES)) {
    const match = profile.keyGrades.find((g) => g.slug === gradeSlug);
    if (match) out.push({ slug, titleSubject: profile.titleSubject, why: match.why });
  }
  return out;
}

export function industryProfile(slug: string): IndustryProfile | null {
  return INDUSTRY_PROFILES[slug] ?? null;
}
